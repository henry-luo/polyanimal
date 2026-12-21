# Building and verifying PolyAnimal

A checkout is ready to serve. Run `npm start` with Node.js 22 or later and open [localhost:8080](http://127.0.0.1:8080/). The local server serves the site in `docs/` and reads GLBs from `models/`. GitHub Pages serves `main /docs` and loads GLBs on demand from the public repository. The site also carries gzip copies of the featured L0 models and any model of at least 4 MB. This shortens the most common and largest transfers without duplicating the full library.

The viewer requests the selected file while Three.js loads. It decompresses packed files in the browser, checks the original length and SHA-256 (where Web Crypto is available), then uses those same GLB bytes for rendering and download. A missing, damaged or unsupported gzip copy falls back to the original URL. The stage shows a loading message until the first 3D frame is ready. Detail switches keep the current model visible. The three-view sheet is available as a download and as a fallback if 3D rendering fails.

## Checks

Run `npm ci` for the development dependencies. The browser tests and preview tool run headless. Set `CHROME` to the Chrome executable if it is outside the default macOS location.

| Command | What it checks |
|---|---|
| `npm run pack:models` | Rebuild the transfer copies in `docs/packed/` from the catalog and original GLBs |
| `npm run test:loading` | Parallel startup, cancellation, loading without still images and fallback to a verified original |
| `npm test` | Lossless transfer copies, catalog digest, allowed animal groups, exact file inventory, every GLB size, SHA-256 and animation list, preview coverage and a sample of glTF validation reports |
| `npm run test:all` | The same checks with Khronos glTF validation for all files |
| `npm run test:browser` | Desktop and mobile layouts, search, motion selection, stage links, wiki navigation, downloads and detail switching |
| `SITE=https://henry-luo.github.io/polyanimal/ npm run test:browser` | The same browser checks against the published site |
| `node tools/preview.mjs` | Render each unique asset at all levels, check for visible pixels and motion in the opening clip, then save its L0 thumbnail and front, side and three-quarter views |

For a focused render, pass model keys such as `node tools/preview.mjs monarch larva-monarch`. Get keys from the catalog’s variant records. The tool writes pixel counts to `preview.log` and images to `docs/cards/` and `docs/views/`.

The reptile, amphibian and mollusc exports include signed tangents for their normal maps. Their unused joint slots have zero indices and weights. Run `npm run test:all` to check every published GLB. The validator summary should show zero errors and an empty `filesByIssue` map.

## Wiki

The wiki in `docs/wiki/` is a set of static pages, one for each catalog entry, and a searchable index. Each page joins the catalog, a note in `docs/wiki/text/<id>.md` and a reference photo recorded in `docs/wiki/photos.json`. A note starts with `key: value` facts, such as `order`, `family`, `native`, `habitat`, `size`, `diet` and `status`, then a `---` line and the article in light Markdown: a lead paragraph, `## ` headings, `*italic*`, `**bold**`, `[text](url)` links and `[[id]]` links to other pages. Phylum and class follow from the entry's group unless the note names them.

| Command | What it does |
|---|---|
| `node tools/wiki-photos.mjs` | Find a photo on Wikimedia Commons for each page without one, from the lead image of the English Wikipedia article for the `article` fact, the scientific name or the common name. Pass page IDs or `--refresh` to look them up again. |
| `node tools/wiki.mjs` | Write the pages and the index, and remove the pages of entries no longer in the catalog |
| `node tools/wiki.mjs --check` | List entries without a note or photo, and write nothing |

To choose a photo by hand, add `photo: File:Name.jpg` to a note's facts, or `photo: none` to keep the page without one, then run both commands. The pages link to the photos on Wikimedia with their credits; the repository holds no copies. A page frames the viewer at `../?embed#id`, which hides the library, header and title. The page hash, such as `#stage=larva&lod=1`, selects the stage and level for the three views, the frame and the viewer link.

## Refresh from the authoring checkout

The meshes, rigs and textures are authored separately. A complete authoring checkout includes the Animal catalogs, the World model registry and the GLBs to which they point. Work from a stable snapshot and run these commands in PolyAnimal.

```sh
python3 tools/sync.py /path/to/authoring-checkout
npm run pack:models
node tools/preview.mjs
node tools/wiki-photos.mjs
node tools/wiki.mjs
npm run test:all
npm run test:browser
```

The exporter credits PolyWorld in each GLB's metadata in place of the checkout's own name, which it takes from the checkout folder. Pass the name as a second argument if the folder is named differently. Only the JSON chunk of a GLB changes, so the catalog records the published size and SHA-256. The exporter follows the seven allowed animal groups and their referenced variants. It verifies the keys against the Animal section of the World registry and checks all three source digests before a release. Shared assets are stored once. It copies no photo archives, local review sheets or generator source. It rejects unexpected keys, external buffers and stale model files. After a failed sync, correct the input and rerun it before committing. Review any new third-party credits and changes to the catalog totals in the README. Write a wiki note for each new entry and check that its photo shows the right animal.

The [sync record](sync.json) identifies the source inventories by digest. Each published GLB has the same hash as the file in the source inventory. The [model catalog](docs/data/models.json) also records the species-specific scale to use when multiple stages share a file.
