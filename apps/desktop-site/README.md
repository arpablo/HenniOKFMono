# The website of the desktop app

One page in English and German with the command that installs the OKF Viewer
for the desktop on macOS, Windows and Linux, a short tour of the app and a link
to the welcome page of an OKF Viewer. The address `/` leads to the language of
the browser.

It looks like the viewer because it takes its parts from there when it is
built: the fonts and tokens of `packages/okf-styles`, `welcome.css` and two
pictures of the layout OKF. The scripts it serves, `/install.sh`,
`/install.ps1` and `/install-linux.sh`, are those of `apps/desktop`. The
pictures of the app in `images/` were taken from the app on Linux with the
bundles My Virtual Gallery, My Cookbook and `fina-s1`. The painting in
them, The Starry Night, is in the public domain.

```bash
SITE_URL=https://<subdomain>.<domain> VIEWER_URL=https://<subdomain>.<domain> \
  node src/main.ts dist
```

The build needs Node.js 24.2 or newer and no package. `dist/nginx.conf`
serves the result from `/site` on port 8080.
`docker/compose.desktop-site.yml` does both on a VPS behind Traefik.
