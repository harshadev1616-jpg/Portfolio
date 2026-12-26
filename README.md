# Harsha Vardhan Gowda — Portfolio

A static portfolio for a full-stack developer who partners with freelancers and agencies. The [production site](https://hvg-six.vercel.app/) deploys from `main` on Vercel.

## Run

Open `index.html` directly or run `npm --prefix src run dev` with Python 3 installed and visit http://127.0.0.1:8000/. The checked-in assets work offline. No account or environment variables are needed.

## Update

- Edit `index.html` for the four projects, services, profile, contact information and social links. The contact form opens an email draft. It has no server-side delivery service.
- `style.css` pairs locally hosted Inter with a system monospace face. Lime highlights and glowing points sit on a near-black background. Card tilts and section reveals respect reduced motion.
- `script.js` handles navigation, interaction and contact draft creation.
- `src/particles.js` defines the Three.js particle knot. A vertex shader moves points along the curve and an inset surface hides the far side of each crossing. Drag to rotate or focus the artwork and use the arrow keys. Home or a double-click resets it. The pause button stops automatic motion.
- Small displays and low-core devices start with fewer points. Rendering stops offscreen. Reduced motion starts paused. Without WebGL 2, visitors see `assets/knot.webp`.

## Rebuild the scene

Use Node 22 or later and npm. Run these commands after changing the scene source.

```sh
cd src
npm ci
npm run check
npm run build
```

Commit the regenerated `assets/particles.js` with the source. Build tools live under `src/` so the hosting service can treat the root as a static site. Static hosting needs only `index.html`, `script.js`, `style.css` and `assets/`. The Inter and Three.js licenses are in the assets directory.

© Harsha Vardhan Gowda
