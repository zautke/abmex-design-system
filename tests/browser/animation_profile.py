#!/usr/bin/env -S uv run --script
# /// script
# requires-python = ">=3.11"
# dependencies = ["websockets>=13"]
# ///
"""Profile a click-driven animation in Chrome over the DevTools Protocol (CDP).

Launches its own Chrome (own profile folder, own debugging port), loads a page, clicks a
control N times with real input events, records a trace around each click and prints one
JSON summary per click: frame outcomes, whether each animation ran on the compositor and
why not, main-thread work, layers and memory. The raw trace is saved and opens in the
DevTools Performance panel ("Load profile").

animation_profile.py -u <url> -s <css selector to click> [-n 6] [-w 1600] [-o out dir]
"""
import argparse
import asyncio
import json
import os
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from collections import Counter
from pathlib import Path

import websockets

CHROME_PATHS = {
    "darwin": "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "win32": r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    "linux": "/usr/bin/google-chrome",
}
CATEGORIES = ",".join([
    "devtools.timeline", "disabled-by-default-devtools.timeline", "disabled-by-default-devtools.timeline.frame",
    "blink.animations", "cc", "benchmark", "viz", "gpu", "latencyInfo", "loading", "v8.execute",
    "disabled-by-default-devtools.timeline.layers",
    # GPU-process detail: what a slow render pass is doing (shader and pipeline builds, uploads).
    "skia", "skia.gpu", "skia.shaders", "disabled-by-default-skia", "disabled-by-default-skia.gpu", "disabled-by-default-skia.shaders",
    "gpu.angle", "disabled-by-default-gpu.graphite.dawn", "gpu.dawn", "disabled-by-default-gpu.dawn", "disabled-by-default-gpu.service", "disabled-by-default-cc.debug",
])
# third_party/blink/renderer/core/animation/compositor_animations.h, enum FailureReason
FAILURE_BITS = {
    0: "accelerated animations disabled", 1: "suppressed by DevTools", 2: "invalid animation or effect",
    3: "unsupported timing parameters", 4: "non-replace composite mode", 5: "target has invalid compositing state",
    6: "target has incompatible animations", 7: "target has CSS offset", 8: "target has multiple transform properties",
    9: "affects non-CSS properties", 10: "transform cannot be accelerated on target", 11: "transform depends on box size",
    12: "filter may move pixels", 13: "unsupported CSS property", 14: "multiple transform animations on same target",
    15: "mixed keyframe value types", 16: "timeline source not composited", 17: "no visible change",
    18: "affects important property", 19: "SVG target has independent transform property",
}
MAIN_WORK = ("EventDispatch", "FunctionCall", "UpdateLayoutTree", "Layout", "PrePaint", "Paint", "Layerize", "Commit",
             "UpdateLayer", "CompositeLayers", "MinorGC", "MajorGC", "RunTask", "RasterTask", "ImageDecodeTask", "GPUTask")


class Cdp:
    def __init__(self, ws):
        self.ws, self.next_id, self.pending, self.events = ws, 0, {}, asyncio.Queue()

    async def pump(self):
        async for raw in self.ws:
            msg = json.loads(raw)
            if "id" in msg and msg["id"] in self.pending:
                self.pending.pop(msg["id"]).set_result(msg)
            else:
                self.events.put_nowait(msg)

    async def call(self, method, **params):
        self.next_id += 1
        future = asyncio.get_running_loop().create_future()
        self.pending[self.next_id] = future
        await self.ws.send(json.dumps({"id": self.next_id, "method": method, "params": params}))
        msg = await future
        if "error" in msg:
            raise RuntimeError(f"{method}: {msg['error']}")
        return msg.get("result", {})

    async def evaluate(self, expression):
        result = await self.call("Runtime.evaluate", expression=expression, returnByValue=True, awaitPromise=True)
        return result.get("result", {}).get("value")


def failure_names(mask):
    return [name for bit, name in FAILURE_BITS.items() if mask & (1 << bit)]


def summarise(events, click_ts, window_ms):
    """One click's trace events to numbers. Times in milliseconds.

    Only the window from the click to `window_ms` after it is measured: a page at rest draws
    no frames, so the idle time before a click would otherwise read as one huge frame gap.
    """
    out = {}
    lo, hi = (click_ts, click_ts + window_ms * 1000) if click_ts else (0, float("inf"))
    events = [e for e in events if e.get("ph") == "M" or lo <= e.get("ts", 0) <= hi]
    pids = Counter(e["pid"] for e in events if e.get("name") in ("UpdateLayoutTree", "EventDispatch", "Commit"))
    renderer = pids.most_common(1)[0][0] if pids else None
    main_tids = Counter(e["tid"] for e in events if e.get("pid") == renderer and e.get("name") in ("UpdateLayoutTree", "EventDispatch", "FunctionCall"))
    main = main_tids.most_common(1)[0][0] if main_tids else None

    # Frames: one PipelineReporter per frame the compositor tried to produce.
    states, reasons, flags = Counter(), Counter(), Counter()
    for e in events:
        if e.get("name") == "PipelineReporter" and e.get("ph") in ("b", "B") and e.get("pid") == renderer:
            args_ = e.get("args") or {}
            r = args_.get("frame_reporter") or args_.get("chrome_frame_reporter") or {}
            states[r.get("state", "?")] += 1
            if r.get("state") in ("STATE_DROPPED", "STATE_PRESENTED_PARTIAL"):
                reasons[r.get("reason", "?")] += 1
            for key in ("has_compositor_animation", "has_main_animation", "affects_smoothness", "has_missing_content"):
                if r.get(key):
                    flags[key] += 1
    out["frames"] = dict(states)
    out["frame_drop_reasons"] = dict(reasons)
    out["frame_flags"] = dict(flags)

    # Presented frames, from the display compositor's point of view.
    draws = sorted(e["ts"] for e in events if e.get("name") == "DrawFrame" and e.get("pid") == renderer)
    gaps = [(b - a) / 1000 for a, b in zip(draws, draws[1:])]
    if gaps:
        ordered = sorted(gaps)
        out["draw_frames"] = len(draws)
        out["frame_gap_ms"] = {"median": round(ordered[len(ordered) // 2], 2), "p95": round(ordered[int(len(ordered) * 0.95) - 1], 2), "max": round(ordered[-1], 2), "over_25ms": sum(g > 25 for g in gaps)}
        out["first_draw_after_click_ms"] = round((draws[0] - click_ts) / 1000, 2) if click_ts else None
        out["last_draw_after_click_ms"] = round((draws[-1] - click_ts) / 1000, 2) if click_ts else None
        out["worst_gaps_at_ms"] = [[round((a - click_ts) / 1000), round((b - a) / 1000, 1)] for a, b in sorted(zip(draws, draws[1:]), key=lambda p: p[0] - p[1])[:3]] if click_ts else None

    # Animations: composited or not, and why not.
    started, failed, props = 0, Counter(), Counter()
    for e in events:
        if e.get("name") != "Animation":
            continue
        data = (e.get("args") or {}).get("data") or {}
        if e.get("ph") == "b":
            started += 1
        mask = data.get("compositeFailed")
        if mask:
            for name in failure_names(mask):
                failed[name] += 1
            for prop in data.get("unsupportedProperties") or []:
                props[prop] += 1
    out["animations_started"] = started
    out["composite_failures"] = dict(failed)
    out["unsupported_properties"] = dict(props)

    # Main-thread and raster work, summed. Complete ('X') events only.
    work, longest = Counter(), 0.0
    counts = Counter()
    for e in events:
        if e.get("ph") != "X" or e.get("pid") != renderer:
            continue
        name, dur = e.get("name"), e.get("dur", 0) / 1000
        if name in MAIN_WORK:
            work[name] += dur
            counts[name] += 1
        if name == "RunTask" and e.get("tid") == main:
            longest = max(longest, dur)
    out["work_ms"] = {k: round(v, 2) for k, v in work.items() if v >= 0.05}
    out["work_counts"] = {k: counts[k] for k in ("UpdateLayoutTree", "Layout", "Paint", "Commit", "RasterTask", "ImageDecodeTask") if counts[k]}
    out["longest_main_task_ms"] = round(longest, 2)
    return out


async def run(args):
    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)
    profile = Path(tempfile.mkdtemp(prefix="anim-profile-chrome-"))
    flags = [args.chrome, f"--remote-debugging-port={args.port}", f"--user-data-dir={profile}", "--no-first-run", "--no-default-browser-check",
             f"--window-size={args.width},{args.height}", f"--window-position={args.left},{args.top}", "--remote-allow-origins=*"]
    if args.headless:
        flags.append("--headless=new")
    if args.devtools:
        flags.append("--auto-open-devtools-for-tabs")
    chrome = subprocess.Popen(flags + ["about:blank"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    load = os.getloadavg()[0] if hasattr(os, "getloadavg") else None
    summary = {"url": args.url, "platform": sys.platform, "headless": args.headless, "cpu_throttle": args.throttle, "load_average_start": load, "clicks": []}
    if load is not None and load > 8:
        print(f"WARNING load average {load:.0f}: timings from this run are not valid", file=sys.stderr)
    try:
        targets = None
        for _ in range(240):  # a busy machine can take a long time to start a second Chrome
            try:
                targets = json.load(urllib.request.urlopen(f"http://127.0.0.1:{args.port}/json", timeout=1))
                break
            except OSError:
                time.sleep(0.25)
        if targets is None:
            raise SystemExit(f"ERROR Chrome did not open its debugging port {args.port} within 60 s (exit code {chrome.poll()})")
        page = next(t for t in targets if t["type"] == "page")
        async with websockets.connect(page["webSocketDebuggerUrl"], max_size=None) as ws:
            cdp = Cdp(ws)
            pump = asyncio.create_task(cdp.pump())
            for domain in ("Page", "Runtime", "Performance", "DOM", "LayerTree"):
                await cdp.call(f"{domain}.enable")
            summary["browser"] = (await cdp.call("Browser.getVersion"))["product"]
            if args.throttle > 1:
                await cdp.call("Emulation.setCPUThrottlingRate", rate=args.throttle)
            if args.reduced:
                await cdp.call("Emulation.setEmulatedMedia", features=[{"name": "prefers-reduced-motion", "value": "reduce"}])
            await cdp.call("Page.navigate", url=args.url)
            find = f"((() => {{ const f = {json.dumps(args.frame)}; const doc = f ? document.querySelector(f)?.contentDocument : document; return doc?.querySelector({json.dumps(args.selector)}) ?? null; }})())"
            for _ in range(240):  # a dev server's first load can take many seconds
                if await cdp.evaluate(f"!!{find}"):
                    break
                await asyncio.sleep(0.25)
            else:
                raise SystemExit(f"ERROR {args.selector} never appeared at {args.url}")
            await asyncio.sleep(args.settle / 1000)
            # No requestAnimationFrame probe here: a rAF loop makes the main thread produce every frame,
            # which hides whether the animation needs the main thread at all. Frames come from the trace.
            await cdp.evaluate("""(() => { window.__frames = [];
              window.__loaf = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__loaf.push({ start: e.startTime, duration: e.duration, blocking: e.blockingDuration, render: e.renderStart ? e.startTime + e.duration - e.renderStart : 0, scripts: e.scripts.map((s) => [s.invoker, Math.round(s.duration)]) }); }).observe({ type: 'long-animation-frame', buffered: false }); } catch {}
              window.__shift = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__shift.push({ at: Math.round(e.startTime), value: e.value, input: e.hadRecentInput, sources: e.sources.map((s) => ({ node: s.node ? (s.node.dataset?.slot || s.node.className || s.node.nodeName).toString().slice(0, 60) : null, from: [s.previousRect.x, s.previousRect.y, s.previousRect.width, s.previousRect.height].map(Math.round), to: [s.currentRect.x, s.currentRect.y, s.currentRect.width, s.currentRect.height].map(Math.round) })) }); }).observe({ type: 'layout-shift', buffered: false }); } catch {}
              window.__inp = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__inp.push({ name: e.name, duration: e.duration, delay: e.processingStart - e.startTime, processing: e.processingEnd - e.processingStart }); }).observe({ type: 'event', durationThreshold: 16, buffered: false }); } catch {} })()""")
            rect = await cdp.evaluate(f"(() => {{ const r = {find}.getBoundingClientRect(); const f = {json.dumps(args.frame)}; const o = f ? document.querySelector(f).getBoundingClientRect() : {{ x: 0, y: 0 }}; return [o.x + r.x + r.width / 2, o.y + r.y + r.height / 2]; }})()")
            for i in range(args.count):
                await cdp.call("HeapProfiler.collectGarbage")
                before = {m["name"]: m["value"] for m in (await cdp.call("Performance.getMetrics"))["metrics"]}
                await cdp.evaluate("window.__frames.length = 0; window.__loaf.length = 0; window.__inp.length = 0; window.__shift.length = 0; window.__clickAt = performance.now(); 0")
                chunks = []
                await cdp.call("Tracing.start", transferMode="ReportEvents", traceConfig={"recordMode": "recordUntilFull", "includedCategories": CATEGORIES.split(",")})
                await asyncio.sleep(0.15)
                if args.frame:
                    # Inside a manager page the frame may be scaled or offset, so a coordinate click can miss.
                    # A scripted click is not a trusted event, but it starts the same handler.
                    await cdp.evaluate(f"{find}.click()")
                else:
                    for kind in ("mousePressed", "mouseReleased"):
                        await cdp.call("Input.dispatchMouseEvent", type=kind, x=rect[0], y=rect[1], button="left", clickCount=1)
                await asyncio.sleep(args.wait / 1000)
                await cdp.call("Tracing.end")
                while True:
                    msg = await asyncio.wait_for(cdp.events.get(), timeout=30)
                    if msg.get("method") == "LayerTree.layerTreeDidChange" and msg["params"].get("layers"):
                        summary["_layers"] = msg["params"]["layers"]
                    elif msg.get("method") == "Tracing.dataCollected":
                        chunks.extend(msg["params"]["value"])
                    elif msg.get("method") == "Tracing.tracingComplete":
                        break
                trace_path = out_dir / f"trace-click-{i + 1}.json"
                trace_path.write_text(json.dumps({"traceEvents": chunks}))
                after = {m["name"]: m["value"] for m in (await cdp.call("Performance.getMetrics"))["metrics"]}
                click_event = next((e for e in chunks if e.get("name") == "EventDispatch" and (e.get("args") or {}).get("data", {}).get("type") == ("click" if args.frame else "pointerdown")), None)
                row = {"click": i + 1, "label": "cold" if i == 0 else "warm", **summarise(chunks, click_event["ts"] if click_event else None, args.window)}
                row["long_animation_frames"] = await cdp.evaluate("window.__loaf")
                row["event_timing"] = await cdp.evaluate("window.__inp")
                row["layout_shifts"] = await cdp.evaluate("window.__shift.map((s) => ({ ...s, at: Math.round(s.at - window.__clickAt) }))")
                row["page_delta"] = {k: round(after[k] - before[k], 4) for k in ("LayoutCount", "RecalcStyleCount", "LayoutDuration", "RecalcStyleDuration", "ScriptDuration", "TaskDuration", "JSHeapUsedSize", "Nodes", "JSEventListeners")}
                row["live_animations_after"] = await cdp.evaluate(f"(({json.dumps(args.frame)} ? document.querySelector({json.dumps(args.frame)}).contentDocument : document).getAnimations().length)")
                row["trace"] = str(trace_path)
                row["trace_events"] = len(chunks)
                summary["clicks"].append(row)
            layers = summary.pop("_layers", [])
            while not cdp.events.empty():
                msg = cdp.events.get_nowait()
                if msg.get("method") == "LayerTree.layerTreeDidChange" and msg["params"].get("layers"):
                    layers = msg["params"]["layers"]
            if layers:
                summary["layers"] = {"count": len(layers), "drawing": sum(1 for l in layers if l.get("drawsContent")), "pixels": sum(l["width"] * l["height"] for l in layers if l.get("drawsContent")), "largest": sorted(((l["width"], l["height"]) for l in layers if l.get("drawsContent")), key=lambda s: -s[0] * s[1])[:6]}
            summary["heap_bytes_end"] = (await cdp.call("Runtime.getHeapUsage"))["usedSize"]
            summary["dom_counters"] = await cdp.call("Memory.getDOMCounters")
            pump.cancel()
    finally:
        chrome.terminate()
        try:
            chrome.wait(timeout=10)
        except subprocess.TimeoutExpired:
            chrome.kill()
        shutil.rmtree(profile, ignore_errors=True)
    summary["load_average_end"] = os.getloadavg()[0] if hasattr(os, "getloadavg") else None
    (out_dir / "summary.json").write_text(json.dumps(summary, indent=1))
    print(json.dumps(summary, indent=1))


parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
parser.add_argument("-u", "--url", required=True, help="page to load")
parser.add_argument("-s", "--selector", required=True, help="CSS selector of the control to click")
parser.add_argument("-f", "--frame", default="", help="CSS selector of a same-origin iframe that holds the control (for example a Storybook manager page: #storybook-preview-iframe)")
parser.add_argument("-c", "--chrome", default=CHROME_PATHS.get(sys.platform, "google-chrome"), help="path of the Chrome binary (default: the usual path on this operating system)")
parser.add_argument("-n", "--count", type=int, default=6, help="clicks to record (default 6; the first is the cold one)")
parser.add_argument("-w", "--wait", type=int, default=1600, help="milliseconds recorded after each click (default 1600)")
parser.add_argument("-a", "--window", type=int, default=1100, help="milliseconds after the click that count as the animation (default 1100)")
parser.add_argument("-S", "--settle", type=int, default=2500, help="milliseconds to wait after load before the first click (default 2500)")
parser.add_argument("-o", "--out", default="animation-profile", help="folder for traces and summary.json")
parser.add_argument("-p", "--port", type=int, default=41877, help="Chrome debugging port (default 41877)")
parser.add_argument("-t", "--throttle", type=float, default=1, help="CPU slowdown factor (default 1 = none)")
parser.add_argument("-H", "--headless", action="store_true", help="run headless (no real display refresh)")
parser.add_argument("-d", "--devtools", action="store_true", help="open DevTools with the tab")
parser.add_argument("-r", "--reduced", action="store_true", help="emulate prefers-reduced-motion: reduce")
parser.add_argument("-W", "--width", type=int, default=1400)
parser.add_argument("-T", "--height", type=int, default=1000)
parser.add_argument("-x", "--left", type=int, default=40)
parser.add_argument("-y", "--top", type=int, default=40)
asyncio.run(run(parser.parse_args()))
