# Sidebar

A collapsible, resizable side panel for navigation or tools. A compound: the root `Sidebar` is the one runtime export and its parts are reached by dot notation. Import `@abmex/ui/styles.css` for compiled styling, or `@abmex/ui/tailwind.css` if you run Tailwind yourself. Theme role tokens are the colour authority.

```tsx
import { Sidebar } from '@abmex/ui/sidebar';

<Sidebar side="left" defaultWidth={320} collapseToIcons
  persistence={{ key: 'workspace.navigation', storage: window.localStorage }}>
  <Sidebar.Header>Workspace</Sidebar.Header>
  <Sidebar.Content>
    <Sidebar.Group>
      <Sidebar.GroupLabel>Projects</Sidebar.GroupLabel>
      <Sidebar.Item href="/projects" label="Projects" icon={<ProjectIcon />} active />
      <Sidebar.Item label="Details" onClick={showDetails}
        interactiveContent={<button aria-label="More details" onClick={showMore}>…</button>} />
    </Sidebar.Group>
  </Sidebar.Content>
  <Sidebar.Footer>…</Sidebar.Footer>
</Sidebar>
```

## Anatomy

| Part | `data-slot` | Element |
|---|---|---|
| `Sidebar` | `sidebar` | `nav` (`as` changes it) |
| `Sidebar.Header`, `.Content`, `.Footer` | `sidebar-header`, `sidebar-content`, `sidebar-footer` | `div` |
| `Sidebar.Group`, `.GroupLabel` | `sidebar-group`, `sidebar-group-label` | `div role="group"`, `div` |
| `Sidebar.Item` | `sidebar-item` row, `sidebar-item-action`, `sidebar-item-body`, `sidebar-interactive-content` | `a` with `href`, otherwise `button` |
| `Sidebar.Trigger` | `sidebar-trigger` | `button`; renders nothing when `collapsible` is false |
| `Sidebar.Rail` | `sidebar-rail` | `div role="separator"`; renders nothing while collapsed |

`useSidebar()` reads the state (`collapsed`, `setCollapsed`, `toggleCollapsed`, `width`, `setWidth`, `side`, limits) from any descendant. Parts outside a `Sidebar` throw.

## Behaviour

- The root renders a trigger and a rail by default. `showToggle={false}` or `showRail={false}` lets you place your own `Sidebar.Trigger` or `Sidebar.Rail`.
- The trigger's chevron points the way the sidebar will move and morphs where the browser animates the CSS `d` property, using `--toggle-duration`; reduced motion switches instantly.
- Keyboard: the trigger is a button (`aria-expanded`, `aria-controls`). The rail takes focus; Left and Right arrows resize by `step` (Shift for five steps), Home and End go to the minimum and maximum.
- `collapsed`/`defaultCollapsed`/`onCollapsedChange` and `width`/`defaultWidth`/`onWidthChange` follow the controlled and uncontrolled pattern. Widths are CSS pixels.
- Without `persistence` each instance keeps its state in memory. With a `persistence.key` the state is stored, versioned and validated; pass `storage` to choose where, otherwise the browser's `localStorage` is used.
- Collapsed content stays mounted and is inert; with `collapseToIcons` the items keep their icons and take their label as accessible name.

Styling channels follow the Base Component Contract: `as`, `unstyled`, `slots`, `slotProps`, `classNames`, `styles`, and `Sidebar` defaults through `ComponentDefaultsProvider`.

## Moving from `@braisenly/ui`

| `@braisenly/ui` | `@abmex/ui` |
|---|---|
| `SidebarTrigger`, `SidebarRail`, `SidebarItem` | `Sidebar.Trigger`, `Sidebar.Rail`, `Sidebar.Item` |
| `SidebarSection` | `Sidebar.Group` (with `Sidebar.GroupLabel`); `position="bottom"` is `Sidebar.Footer` |
| `extendable` | `showRail` (default `true`) |
| widths in `rem` | widths in pixels |
| `isActive` on items | `active` |
| `useSidebar().isCollapsed`, `setIsCollapsed`, `sidebarWidth`, `setSidebarWidth` | `collapsed`, `setCollapsed`, `width`, `setWidth` |
| `ToggleIcon` with `IconPaths` | `<Icon path={open ? iconPaths.menu.open : iconPaths.menu.closed} />` from `@abmex/ui/primitives` |

## Examples

Working compositions (a navigation sidebar, an inspector, a search sidebar) live in `demo-sidebar/src/compositions/` and are not part of the published package. Run them with `pnpm build && pnpm demo:sidebar` (the demo reads the compiled `styles.css`); `demo-sidebar/.env` sets `APP_HOST` and `APP_PORT`.
