# Skeledle

Identify the highlighted anatomical structure in six guesses. Daily Challenge uses the local calendar date. Endless Mode lets you skip or start a new round. In Explorer, hover to preview a part and click to pin it.

## Development

Run `npm ci` and `npm run dev`, then visit [localhost:3000](http://localhost:3000).
The [SVG annotation tool](http://localhost:3000/svg-creator) is available during development. Its `page.dev.tsx` extension is enabled only by the development configuration.

Run `npm test`, `npm run lint` and `npm run build` to check changes. The static export in `out/` uses the GitHub Pages base path in [next.config.js](next.config.js).

## Adding a diagram

1. Use the editor to draw polygon groups over a background image, or annotate existing vector shapes directly. The editor supports round trips for its own polygon overlays. Edit native vector paths in the SVG source.
2. Give each new part a stable ID, medical name, system and body region. Reuse an existing ID for another view of the same structure.
3. Save the trusted SVG in `public/anatomical-images/` and rebuild. The catalog discovers files in filename order. All three modes use the same catalog.

For example, a diagram can define a part on one group and reference it on another.

```xml
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"
     data-diagram="Example" data-system="skeletal">
  <g data-part="example" data-label="Example structure"
     data-common="Example" data-aliases="first alias|second alias"
     data-region="upper_limb">
    <path d="M10 10h20v60H10z"/>
  </g>
  <path data-part="example" d="M70 10h20v60H70z"/>
</svg>
```

Each `data-part` ID has one definition with `data-label` across the entire collection. Other shapes only need `data-part`. System and region can be set on the SVG root or the definition. See [AnatomicalPart](lib/models/AnatomicalPart.ts) for accepted values. Common names and pipe-separated aliases are optional. Only medical names appear in guess search.

## Architecture

- [readCatalog](lib/services/readCatalog.ts) parses SVG metadata on the server and validates definitions and references before export.
- [AnatomyDatabase](lib/services/AnatomyDatabase.ts) builds diagrams that share anatomical parts. Each diagram and part pair is one possible puzzle, regardless of how many shapes highlight together.
- [GameEngine](lib/services/GameEngine.ts) chooses the puzzle. [GameState](lib/models/GameState.ts) handles guesses and outcomes.
- [BodyDiagramSVG](components/BodyDiagramSVG.tsx) renders highlights for the game and Explorer. [Game](components/Game.tsx) shares the round UI between Daily and Endless.

## Artwork

The posterior view adapts Mariana Ruiz Villarreal’s (LadyofHats) public-domain [Human skeleton back no-text no-color.svg](https://commons.wikimedia.org/wiki/File:Human_skeleton_back_no-text_no-color.svg). Skeledle adds interactive groups using the artist’s [labeled posterior view](https://commons.wikimedia.org/wiki/File:Human_skeleton_back_en.svg) as a reference.

## License

MIT
