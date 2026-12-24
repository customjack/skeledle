# Skeledle

Identify the highlighted anatomical structure in six guesses. Daily Challenge uses the local calendar date. Endless Mode lets you skip or start a new round. In Explorer, hover to preview a part and click to pin it.

## Adult skeleton coverage

The 13 detailed views cover the conventional [80 axial and 126 appendicular bones](https://openstax.org/books/anatomy-and-physiology-2e/pages/8-introduction). The [coverage test](lib/services/skeleton.test.ts) checks each individual ID, including both sides. The sacrum, coccyx, sternum and each adult hip bone count as one apiece. Extra sesamoids and anatomical variants are outside this convention. The original diagrams also include groups and landmarks.

| Views | Distinct bones |
| --- | ---: |
| Cranial vault, cranial floor, face, nasal cavity, jaw and neck | 23 including the hyoid |
| Middle ears | 6 |
| Spine | 24 |
| Thorax | 25 |
| Pelvis | 4 including sacrum and coccyx |
| Upper limbs and hands | 64 |
| Lower limbs and feet | 60 |

Use the patient’s side when left and right are marked. Search accepts word prefixes in any order, such as `distal left thumb`, or vertebra codes such as `T12`. Use **Zoom in** and scroll to inspect small regions.

## Development

Run `npm ci` and `npm run dev`, then visit [localhost:3000](http://localhost:3000).
The [SVG annotation tool](http://localhost:3000/svg-creator) is available during development. Its `page.dev.tsx` extension is enabled only by the development configuration.

Run `npm test`, `npm run lint` and `npm run build` to check changes. The static export in `out/` uses the GitHub Pages base path in [next.config.js](next.config.js).

## GitHub Pages

[Play Skeledle](https://customjack.github.io/skeledle/). In repository settings, set **Pages → Build and deployment → Source** to **GitHub Actions** once.

The [Pages workflow](.github/workflows/pages.yml) installs dependencies from the lockfile on Node 24, runs lint and tests, and builds the static site. Pushes to `main` publish `out/` automatically. Other branches and pull requests run checks only. To redeploy the current release, run the workflow manually on `main`. Keep generated files out of Git.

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

Each `data-part` ID has one definition across the collection. Define it with `data-label` or derive a side-specific name and inherit the metadata from another definition, for example `<path data-part="left-femur" data-base="femur" data-side="left" .../>`. Other shapes only need `data-part`. System and region can be set on the SVG root or the definition. See [AnatomicalPart](lib/models/AnatomicalPart.ts) for accepted values. Common names and pipe-separated aliases are optional. Only medical names appear in guess search.

## Architecture

- [readCatalog](lib/services/readCatalog.ts) parses SVG metadata on the server and validates definitions and references before export.
- [AnatomyDatabase](lib/services/AnatomyDatabase.ts) builds diagrams that share anatomical parts. Each diagram and part pair is one possible puzzle, regardless of how many shapes highlight together.
- [GameEngine](lib/services/GameEngine.ts) chooses the puzzle. [GameState](lib/models/GameState.ts) handles guesses and outcomes.
- [BodyDiagramSVG](components/BodyDiagramSVG.tsx) renders highlights for the game and Explorer. [Game](components/Game.tsx) shares the round UI between Daily and Endless.

## Artwork

The posterior view adapts Mariana Ruiz Villarreal’s (LadyofHats) public-domain [Human skeleton back no-text no-color.svg](https://commons.wikimedia.org/wiki/File:Human_skeleton_back_no-text_no-color.svg). Skeledle adds interactive groups using the artist’s [labeled posterior view](https://commons.wikimedia.org/wiki/File:Human_skeleton_back_en.svg) as a reference.

The middle-ear view adapts the public-domain [auditory ossicles diagram](https://commons.wikimedia.org/wiki/File:Illu_auditory_ossicles-en.svg) by the US Government and Angelito7. The two ears are mirrored schematics. Labels and leader lines were removed and six interactive regions added.

The other twelve `atlas_*.svg` diagrams are adaptations of **BodyParts3D, © The Database Center for Life Science**, distributed under [CC Attribution-Share Alike 2.1 Japan](https://creativecommons.org/licenses/by-sa/2.1/jp/). The [original dataset](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/) was accessed via [jixiangying/skeleton](https://github.com/jixiangying/skeleton). Each SVG records the source model IDs. Orthographic rendering produced the shaded image and visible-surface outlines. Selected structures were separated for visibility. The cranial floor is a cutaway, the spine is arranged in three columns, and the sacrum and coccyx boundary was estimated manually on the combined model. These are study illustrations without independent anatomical review.

## License

MIT for the code. Artwork retains its respective terms.
