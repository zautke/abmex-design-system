# Static Storybook, built on the host with `pnpm build-storybook`, served by nginx.
FROM nginx:1.30.8-alpine
COPY storybook-static/ /usr/share/nginx/html/
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q --spider http://127.0.0.1/ || exit 1
