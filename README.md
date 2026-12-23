# PolyAnimal

Explore **607 animals** in 3D. Follow a monarch from egg to butterfly, compare the workers of a Japanese carpenter ant colony or watch a bullfrog swim. Download the original GLB at any of three detail levels, with embedded materials and animation.

**[Open PolyAnimal](https://henry-luo.github.io/polyanimal/)** · **[Browse the wiki](https://henry-luo.github.io/polyanimal/wiki/)** · [Monarch caterpillar](https://henry-luo.github.io/polyanimal/#monarch&stage=larva) · [Major worker](https://henry-luo.github.io/polyanimal/#japanese-carpenter-ant&stage=major+worker) · [Star tortoise hatchling](https://henry-luo.github.io/polyanimal/#indian-star-tortoise&stage=hatchling)

[![PolyAnimal showing a monarch butterfly with Idle, Walk and Hover controls](docs/viewer.png)](https://henry-luo.github.io/polyanimal/)

PolyAnimal is part of [PolyWorld](https://github.com/henry-luo/polyworld), an open library that aims to become the largest collection of procedural 3D models: photorealistic, physically and biologically accurate, modular, highly configurable, animated and rich in metadata, and as easy for AI agents to use as for people. PolyAnimal publishes the model library of Animal, PolyWorld's animal generator, developed in [Lambda Script](https://github.com/henry-luo/lambda). The browser viewer uses [three.js](https://threejs.org).

| [Monarch](https://henry-luo.github.io/polyanimal/#monarch) | [Garden snail](https://henry-luo.github.io/polyanimal/#garden-snail) | [Corn snake](https://henry-luo.github.io/polyanimal/#corn-snake) | [Cross orbweaver](https://henry-luo.github.io/polyanimal/#cross-orbweaver) |
|:-:|:-:|:-:|:-:|
| ![Monarch](docs/cards/monarch.webp) | ![Garden snail](docs/cards/garden-snail.webp) | ![Corn snake](docs/cards/corn-snake.webp) | ![Cross orbweaver](docs/cards/cross-orbweaver.webp) |
| ![Japanese jewel beetle](docs/cards/japanese-jewel-beetle.webp) | ![Indian star tortoise](docs/cards/indian-star-tortoise.webp) | ![Chinese mantis](docs/cards/chinese-mantis.webp) | ![Pill woodlouse](docs/cards/pill-woodlouse.webp) |
| [Japanese jewel beetle](https://henry-luo.github.io/polyanimal/#japanese-jewel-beetle) | [Indian star tortoise](https://henry-luo.github.io/polyanimal/#indian-star-tortoise) | [Chinese mantis](https://henry-luo.github.io/polyanimal/#chinese-mantis) | [Pill woodlouse](https://henry-luo.github.io/polyanimal/#pill-woodlouse) |

## What makes PolyAnimal different

| | |
|---|---|
| **Photorealistic** | Physically based materials embedded in every GLB. Butterfly and moth wings are textured from museum specimen and iNaturalist photographs. |
| **True to life** | Whole life cycles in 940 developmental models: egg, larva, pupa and adult for insects, and egg, tadpole, metamorph, froglet and juvenile for amphibians. Ant colonies include their worker castes. Egg sizes come from a published insect egg database, and nine ants are based on Antscan data. |
| **Animated** | 1,199 models carry embedded clips such as Walk, Hover, Swim and Weave. Changing the level keeps the camera and the animation time. |
| **Modular** | Each animal is one catalog entry with a variant for every stage or caste. Species that share an early stage share its model, scaled to the specimen. |
| **Rich in metadata** | Common and scientific names, family, order and actions. Every variant records its clips and credit, and every level its triangles, texture memory, bytes and SHA-256 digest. Each wiki page adds notes on the species and its life cycle. |
| **Human and AI friendly** | A plain JSON catalog with stable variant keys, and links that name the stage and level, such as `#monarch&stage=larva`. |

## Explore the library

The reptile collection includes 20 lizards. Try the [veiled chameleon](https://henry-luo.github.io/polyanimal/#veiled-chameleon) or [slow worm neonate](https://henry-luo.github.io/polyanimal/#slow-worm&stage=neonate). Follow any of 30 amphibians from egg through tadpole, metamorph, froglet and juvenile to adult. Compare the [American bullfrog tadpole](https://henry-luo.github.io/polyanimal/#american-bullfrog&stage=tadpole), [adult bullfrog](https://henry-luo.github.io/polyanimal/#american-bullfrog) and [common toad](https://henry-luo.github.io/polyanimal/#common-toad).

| Group | Entries | Group | Entries |
|---|---:|---|---:|
| Insects | 332 | Arachnids | 60 |
| Molluscs | 100 | Myriapods | 14 |
| Reptiles | 70 | Crustaceans | 1 |
| Amphibians | 30 | | |

This edition excludes birds and mammals. 36 birds and 4 mammals are coming in a later release. The 607 entries include some genus-level studies. There are **1,553 distinct models** across 607 adult forms, 6 additional ant workers and 940 developmental models including two egg clusters. Several species share early stages. Of the distinct models, 1,199 have embedded animations.

- Press **/** to search by common or scientific name, family, order or action. Use the arrow keys to move through matches. On a phone, tap **Library**.
- Use **Stage** to switch between available forms. Try the [house fly egg cluster](https://henry-luo.github.io/polyanimal/#house-fly&stage=clutch) or the [stag beetle pupa](https://henry-luo.github.io/polyanimal/#european-stag-beetle&stage=pupa).
- Drag to orbit and scroll or pinch to zoom. Choose a motion in the toolbar, change speed, pause or inspect a wireframe. Switching detail preserves the camera and animation time. **Share** copies a link with the stage and level.
- **Model details** shows three views, sizes, motion names, credits and photographic reference links. Select **Download GLB** for the displayed asset or open its menu for a transparent PNG or a three-view sheet.
- Each animal has a [wiki page](https://henry-luo.github.io/polyanimal/wiki/) with notes on the species and its life cycle, a reference photo from Wikimedia Commons, three views of each stage and the live model. Try the [monarch](https://henry-luo.github.io/polyanimal/wiki/monarch.html#stage=larva) or the [American bullfrog](https://henry-luo.github.io/polyanimal/wiki/american-bullfrog.html#stage=tadpole).

## Use the files

[Browse the GLBs](models/) or read the [JSON catalog](docs/data/models.json). The viewer fetches one file at a time. A full checkout contains about 4.90 GB of GLBs.

| Level | Example | Maximum triangles | Combined size |
|---|---|---:|---:|
| L0 Full | [Monarch](models/insect/monarch.lod0.glb) | 52,044 | 2,828 MB |
| L1 Game | [Monarch](models/insect/monarch.lod1.glb) | 26,188 | 1,369 MB |
| L2 Mobile | [Monarch](models/insect/monarch.lod2.glb) | 9,900 | 699 MB |

Each entry has a `variants` map. Start with `variants.adult`. Each variant has a stable `key`, available `clips` and three `levels` with repository-relative paths, triangle counts, texture memory estimates, byte counts and SHA-256 digests. GLBs use metres and Y up. For shared stages apply the variant’s uniform `scale` (default 1) to match the listed specimen. The downloaded file retains the original mesh scale and all its clips. For the orbweaver’s **Weave** clip the viewer also rotates the model around X by `web.rotation` radians.

## Model standards

PolyAnimal follows [the standards that every PolyWorld model shares](https://github.com/henry-luo/polyworld#one-standard-for-every-model), with PolyPlant, PolyFlora, PolyAqua and PolyInterior.

| | |
|---|---|
| **One catalog** | Every variant has a stable `key` and one entry in [PolyWorld's shared catalog](https://github.com/henry-luo/polyworld#one-catalog). |
| **Levels of detail** | **L0 Full**, **L1 Game** and **L2 Mobile** carry the same animation clips, so a level switch keeps the pose and timing. |
| **Units and axes** | Metres, right-handed, Y up. Shared stages carry a uniform `scale` to match the listed specimen. |
| **Format** | glTF 2.0 with embedded physically based materials and animation clips. Reptile, amphibian and mollusc normal maps include signed tangents. The viewer loads lossless compressed copies from `docs/packed/`. |
| **Provenance** | Each variant records its credit. [NOTICE.md](NOTICE.md) lists the sources, and the reference photos appear under **Model details**. |

## Quality and testing

PolyAnimal goes through [PolyWorld's model QA](https://github.com/henry-luo/polyworld#model-qa-and-testing): automatic checks that measure every file, then a review by eye. [Build and test notes](BUILD.md) give the commands.

| Check | What it proves |
|---|---|
| **File integrity** | `npm test` checks the catalog digest, the allowed animal groups, the exact file inventory, and every GLB's size, SHA-256 digest and animation list, as well as the compressed copies and previews. |
| **glTF validation** | `npm run test:all` runs the Khronos glTF Validator on all 4,659 published GLBs, with zero errors. |
| **Render and motion** | `node tools/preview.mjs` renders every model at each level, checks that it is visible and that its opening clip moves, and saves front, side and three-quarter views. |
| **Viewer** | `npm run test:browser` checks desktop and mobile layouts, search, motion selection, stage links, wiki navigation, downloads and level switching, locally or on the published site. `npm run test:loading` checks startup, cancellation and fallback to a verified original. |

Tests alone cannot approve a model: a review of sixty models in the [insect-world](https://github.com/xr843/insect-world) project found ten that were visibly wrong although their tests passed. PolyWorld therefore also compares each model with reference photographs from several angles at every level, and watches each animation at normal speed.

## Run locally

With Node.js 22 or later, run `npm start` and visit [localhost:8080](http://127.0.0.1:8080/). The viewer bundles its dependencies and uses WebGL 2. It can show still views when WebGL is unavailable. See [build and test notes](BUILD.md) for the export workflow and validation commands.

## The PolyWorld family

| Project | Subjects | Models |
|---|---|---:|
| [PolyPlant](https://github.com/henry-luo/polyplant) | Trees, shrubs, grasses, ferns, crops, climbers, mosses and other plants | 1,549 |
| [PolyFlora](https://github.com/henry-luo/polyflora) | Flowers, succulents, cacti, orchids, wildflowers, mushrooms, cones and nuts | 1,206 |
| [PolyAqua](https://github.com/henry-luo/polyaqua) | Fish, corals, invertebrates, marine mammals, water plants and aquarium scenery | 626 |
| [PolyAnimal](https://github.com/henry-luo/polyanimal) | Insects, arachnids, molluscs, reptiles, amphibians, myriapods and crustaceans, with their life stages | 1,553 |
| [PolyInterior](https://github.com/henry-luo/polyinterior) | Furniture, lighting, kitchenware, tools, office and classroom equipment, musical instruments, clothing, and designs from many periods and cultures | 1,001 |
| **Total** | | **5,935** |

After counting shared models once, the five libraries cover **5,907 of the 8,548 entries** in [PolyWorld's shared catalog](https://github.com/henry-luo/polyworld#one-catalog). The remaining 2,641 entries await standalone release.

Coming soon are **PolyGarden**, to design gardens and walk through them, and **PolyStudio**, an offline editor for every PolyWorld model, developed in Lambda Script. [Read more on PolyWorld](https://github.com/henry-luo/polyworld#coming-soon).

## License

Original work is [MIT licensed](LICENSE). **Wing photographs and Antscan data require attribution under CC BY 4.0.** See [sources and credits](NOTICE.md) and each variant’s credit before reusing these assets or their renders.
