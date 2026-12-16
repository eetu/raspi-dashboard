# Frontend

The web page is a SvelteKit app, built to static files that the backend serves. Run
`yarn validate` after a change. It checks the types, the lint rules and the formatting.

## Icons

The icons in `static/` let people add the page to the home screen of a phone. Two of
them are drawn by hand:

- `favicon.svg` fills the whole square. The browser icon and the ordinary app icons are
  made from it.
- `icon-maskable.svg` is the same drawing in the middle 60 % of the square, so Android
  can cut the icon to any shape.

After editing either one, make the PNG files again and commit them:

```sh
brew install librsvg
./scripts/gen-icons.sh
```

`src/app.html` links to the icons, and `static/manifest.webmanifest` lists the sizes and
the colours.
