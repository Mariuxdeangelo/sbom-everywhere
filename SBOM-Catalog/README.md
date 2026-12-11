# OpenSSF SBOM Catalog

This is the source code behind the OpenSSF SBOM Catalog project. The public site for the catalog can be found at [https://sbom-catalog.openssf.org/catalog/](https://sbom-catalog.openssf.org/catalog/)

If you are looking to update the catalog, please see the contributing guide in [contribute.md](contribute.md)

This is a project to implement an SBOM Catalog inspired by the [Landscape of the Cloud Native Computing Foundation](https://landscape.cncf.io/).

## Development

Requires Node.js (see `engines` in [package.json](package.json)).

```
npm install
npm run dev         # local dev server
npm test            # data validation (public/data.yaml against schemas/data.yaml) and unit tests
npm run lint        # ESLint
npm run typecheck   # vue-tsc
npm run build       # production build into dist/
```

## Project layout

- `public/data.yaml` - the catalog entries ([schema](schemas/data.yaml))
- `public/filters.yaml` - the filters shown in the sidebar
- `public/logos/` - logos, named after the value they belong to
- `public/descriptions/` - Markdown shown for non-tool selections (e.g. `HowTo.md`)
- `src/` - the Vue 3 + D3 application
