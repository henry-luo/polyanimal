# PolyAnimal sources and credits

The [MIT license](LICENSE) covers Henry Luo’s original models, animations, materials and code. Third-party contributions retain their own terms. Keep the corresponding credits and license texts with redistributed files and renders. The [catalog](docs/data/models.json) includes a credit for each variant. The viewer shows that credit in **Model details** and in the [wiki](https://henry-luo.github.io/polyanimal/wiki/).

## Reuse and attribution

CC BY 4.0 material can be redistributed, adapted and used commercially. When sharing a model or render that contains it, retain the creator and source credit, link the license, identify changes and avoid implying endorsement. Use the variant credit from the catalog or GLB metadata, or provide equivalent information with the file. The CC BY license applies to the credited source material and its adaptations; it does not automatically relicense unrelated original PolyWorld work.

In this catalog, CC BY 4.0 applies to wing-texture inputs in 75 adult variants and Antscan geometry data in nine adult and worker variants. The individual sources, changes and per-variant credits are listed below and embedded in the GLBs.

## Wing photographs

The following wing textures and their derivatives, including previews, use [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) material. Each GLB includes the specific attribution, source link, license and changes in the skeleton root’s `wingCredit` field. The [wing specimen index](licenses/wings.md) names all 72 museum models and links each GBIF record.

- **Natural History Museum, London** © The Trustees of the Natural History Museum, London. The field guide uses 72 butterfly and moth photographs via GBIF. The author cropped, mirrored and color corrected the photographed wings, mapped them to curved surfaces and derived normal maps for part of the collection. [Specimen links and credits](licenses/wings.md).
- **Common Mormon** by [Abhimanyu.A](https://www.inaturalist.org/observations/386203043), **Chinese oak silkmoth** by [goldentakin](https://www.inaturalist.org/observations/231964) and **orange oakleaf** by [James M. Maley](https://www.inaturalist.org/observations/363072052) via iNaturalist. The author cropped, mirrored and adjusted the tones of the photographed wings, traced their outlines and derived normal maps.

## Antscan

Nine adult and worker ant variants use **Antscan** worker data by Julian Katzke, Francisco Hita Garcia, Philipp D. Lösel, Tomáš Faragó, Evan P. Economo, Thomas van de Kamp, Fumika Azuma, Marcus Zuber, Elias Hamann and Chandan Sarkar (2025), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The author reoriented sections of segmented surfaces, measured joint spans and section diameters, fitted profiles to procedural meshes and added surface detail, color, rigs and motion. Preserve this attribution with the models and previews. Each model includes its specimen identifiers in `antscan` and its variant credit in the catalog.

| Species | Specimens used |
|---|---|
| *Lasius niger* | [CASENT0745065](https://doi.org/10.35097/eb1pckwn5jtjg5f8), [CASENT0745066](https://doi.org/10.35097/aafvmfcce5xub3pp) |
| *Formica rufa* | [CASENT0709272](https://doi.org/10.35097/5gvb8gfcw0fm74z6) |
| *Camponotus japonicus* | [OKENT0105312](https://doi.org/10.35097/vcdzdwuqzcnb77y9), [OKENT0105313](https://doi.org/10.35097/8xdv23v8yww929b8) |

## Other sources

- [Insectoids](https://github.com/danielgruginski/Insectoids/tree/3f9939fd57c977934b9a5e0dc5a954ad765cf15f) by danielgruginski, [CC0 1.0](licenses/Insectoids.txt). Adaptations include segmentation, wasp anatomy, wing profiles, idle motion and bee wing strokes.
- [Insect World](https://github.com/xr843/insect-world/tree/f140a541239c16ac70fe774d077d4d1d8083a9dd) © 2026 xr843, [MIT](licenses/insect-world.txt). Catalog keys and taxonomic scope for 53 studies.
- [Insect egg database](https://doi.org/10.1038/s41597-019-0049-y) by Samuel H. Church, Seth Donoughe, Bruno A. S. de Medeiros and Cassandra G. Extavour (2019). Dimensions and aggregate statistics informed the egg profiles. See the [data](https://doi.org/10.5061/dryad.pv40d2r). Some sizes are estimates.
- The dragonfly, damselfly, honeybee and bumblebee use [CC0](https://creativecommons.org/publicdomain/zero/1.0/) photographs via iNaturalist. Their GLBs list the source images under `plates`.
- [Three.js](https://github.com/mrdoob/three.js) © 2010–2026 three.js authors, [MIT](licenses/three.txt). The viewer bundles version 0.187.0 with OrbitControls, GLTFLoader and supporting modules. The interface and development tools adapt [PolyAqua](https://github.com/henry-luo/polyaqua) by Henry Luo, [MIT](LICENSE).

The 20 lizards and 30 amphibians use original procedural geometry, textures, rigs and animations. Field photographs served as visual references. Some early-stage proportions are estimates.

Reference links open the photographers’ pages. The photographers retain their rights. The repository contains model renders and the credited texture adaptations, with no separate collection of reference photographs.

The wiki pages show reference photos hosted on [Wikimedia Commons](https://commons.wikimedia.org). Each photo links to its Commons page and names its author and license under the image. The repository records only the file names and credits in `docs/wiki/photos.json`. The wiki text was written for PolyAnimal and is covered by the MIT license.

The current 607-entry catalog has no green sea turtle model. The two green sea turtle photographs among PolyWorld’s Animal references are for reference only and are not copied into PolyAnimal.
