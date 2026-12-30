# public/

Static assets served as-is. Anthony's layout (2026-12-29):

```
public/
├── images/
│   ├── branding/     VISION / Visio brand art, orb, wordmarks
│   ├── backgrounds/  Page and scene backgrounds
│   ├── icons/        UI icons (live copies still in /icons)
│   ├── agents/       Agent faces / avatars (final avatars: Anthony)
│   ├── dashboards/   The 34 chosen dashboard designs
│   └── ui-assets/    Widget / panel / HUD assets
└── logos/            Connector and brand logos (real logos only)
```

## Live-preservation rule
The live site (vision.anthonyasi.com) still loads root `index.html` ->
`vision-tanstack.js` / `vision-tanstack.css`, and Vercel's build step
decodes `vision-ui-assets-b64/` into the page art. Nothing was moved or
deleted in this restructure, so live URLs keep working. New art lands in
the folders above first; a file only replaces a live path after the page
that uses it is repointed and screenshot-checked on desktop + phone.

No secrets, keys, tokens, or login material belong anywhere under public/.
