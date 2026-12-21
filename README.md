# PolyAnimal

Explore **607 animals** in 3D. Follow a monarch from egg to butterfly, compare the workers of a Japanese carpenter ant colony or watch a bullfrog swim. Download the original GLB at any of three detail levels, with embedded materials and animation.

**[Open PolyAnimal](https://henry-luo.github.io/polyanimal/)** · **[Browse the wiki](https://henry-luo.github.io/polyanimal/wiki/)** · [Monarch caterpillar](https://henry-luo.github.io/polyanimal/#monarch&stage=larva) · [Major worker](https://henry-luo.github.io/polyanimal/#japanese-carpenter-ant&stage=major+worker) · [Star tortoise hatchling](https://henry-luo.github.io/polyanimal/#indian-star-tortoise&stage=hatchling)

[![PolyAnimal showing a monarch butterfly with Idle, Walk and Hover controls](docs/viewer.png)](https://henry-luo.github.io/polyanimal/)

PolyAnimal publishes the model library of Animal, developed in [Lambda Script](https://github.com/henry-luo/lambda). It joins [PolyPlant](https://github.com/henry-luo/polyplant), [PolyFlora](https://github.com/henry-luo/polyflora) and [PolyAqua](https://github.com/henry-luo/polyaqua) in the [PolyWorld](https://github.com/henry-luo/polyworld) family. The browser viewer uses [three.js](https://threejs.org).

| [Monarch](https://henry-luo.github.io/polyanimal/#monarch) | [Garden snail](https://henry-luo.github.io/polyanimal/#garden-snail) | [Corn snake](https://henry-luo.github.io/polyanimal/#corn-snake) | [Cross orbweaver](https://henry-luo.github.io/polyanimal/#cross-orbweaver) |
|:-:|:-:|:-:|:-:|
| ![Monarch](docs/cards/monarch.webp) | ![Garden snail](docs/cards/garden-snail.webp) | ![Corn snake](docs/cards/corn-snake.webp) | ![Cross orbweaver](docs/cards/cross-orbweaver.webp) |
| ![Japanese jewel beetle](docs/cards/japanese-jewel-beetle.webp) | ![Indian star tortoise](docs/cards/indian-star-tortoise.webp) | ![Chinese mantis](docs/cards/chinese-mantis.webp) | ![Pill woodlouse](docs/cards/pill-woodlouse.webp) |
| [Japanese jewel beetle](https://henry-luo.github.io/polyanimal/#japanese-jewel-beetle) | [Indian star tortoise](https://henry-luo.github.io/polyanimal/#indian-star-tortoise) | [Chinese mantis](https://henry-luo.github.io/polyanimal/#chinese-mantis) | [Pill woodlouse](https://henry-luo.github.io/polyanimal/#pill-woodlouse) |

## Explore the library

The reptile collection includes 20 lizards. Try the [veiled chameleon](https://henry-luo.github.io/polyanimal/#veiled-chameleon) or [slow worm neonate](https://henry-luo.github.io/polyanimal/#slow-worm&stage=neonate). Follow any of 30 amphibians from egg through tadpole, metamorph, froglet and juvenile to adult. Compare the [American bullfrog tadpole](https://henry-luo.github.io/polyanimal/#american-bullfrog&stage=tadpole), [adult bullfrog](https://henry-luo.github.io/polyanimal/#american-bullfrog) and [common toad](https://henry-luo.github.io/polyanimal/#common-toad).

| Group | Entries | Group | Entries |
|---|---:|---|---:|
| Insects | 332 | Arachnids | 60 |
| Molluscs | 100 | Myriapods | 14 |
| Reptiles | 70 | Crustaceans | 1 |
| Amphibians | 30 | | |

This edition excludes birds and mammals. The 607 entries include some genus-level studies. There are **1,553 distinct models** across 607 adult forms, 6 additional ant workers and 940 developmental models including two egg clusters. Several species share early stages. Of the distinct models, 1,199 have embedded animations.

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

## Run locally

With Node.js 22 or later, run `npm start` and visit [localhost:8080](http://127.0.0.1:8080/). The viewer bundles its dependencies and uses WebGL 2. It can show still views when WebGL is unavailable. See [build and test notes](BUILD.md) for the export workflow and validation commands.

## License

Original work is [MIT licensed](LICENSE). **Wing photographs and Antscan data require attribution under CC BY 4.0.** See [sources and credits](NOTICE.md) and each variant’s credit before reusing these assets or their renders.
