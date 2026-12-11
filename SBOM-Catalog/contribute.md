# OpenSSF SBOM Catalog Contributing Guide

If you are interested in adding entries to the catalog, or modifying functionality of the catalog, please review this guide.

## How to request changes

If you notice any issues with the catalog or have suggestions for improvements, there are two ways to contribute:

1. **Open an Issue**: If you find a bug, have a feature request, or want to suggest improvements, please open an issue on GitHub. This helps us track and discuss potential changes before implementation.

2. **Submit a Pull Request**: If you'd like to contribute code changes directly:
   - Fork the repository
   - Create a new branch for your changes
   - Make your changes following the guidelines below
   - Submit a pull request with a clear description of the changes

For both issues and pull requests, please provide as much context as possible to help us understand your request.

## How to run the tool locally

You need [Node.js](https://nodejs.org/) (see `engines` in `package.json` for the supported versions). Then run:
```
npm install
npm run dev
```

Visiting the URL specified in the output will show you the current version of the site.

Before opening a pull request, please run the checks that CI relies on:
```
npm test            # validates public/data.yaml and the assets, plus unit tests
npm run lint        # code style
npm run typecheck   # TypeScript
npm run build       # production build
```

## How to add your tool
If you know of a tool or project that should be listed here, please open a pull request. There are two things to consider while adding a new tool:

### 1. Add a new entry
`public/data.yaml` contains all the information a user can search on the page. Add a new entry to the list of tools and follow the conventions below. Please also refer to the tool's source, where the features are documented.

The allowed values are defined in the schema [`schemas/data.yaml`](schemas/data.yaml), and `npm test` checks every entry against it. Every field is required; list fields that don't apply can be left empty with `[]` where the schema allows it (`Types`, `Languages`).

```yaml
- Name: my-sbom-tool
  Publisher: my-org
  Link: https://github.com/my-org/my-sbom-tool
  License: Apache-2.0
  Source: Human written
  Standards:
    - CycloneDX
    - SPDX
  Abilities:
    - Generate
  Types:
    - Build
  Languages:
    - Java
    - Maven
  Summary: 'One or two paragraphs in Markdown describing the tool and the features claimed above.'
```

##### Name
The name of the tool. It must be unique in the list (case-insensitive), because it is used as an identifier in URLs and as the logo file name.

##### Publisher
The publisher refers to the company or institution maintaining the tool. Spell it the same way every time so users can find all tools from the same publisher.

##### Link
The URL of the tool's repository or product page.

##### License
The license the tool is released under, as an [SPDX license identifier](https://spdx.org/licenses/) (e.g. `Apache-2.0`, `MIT`, `GPL-3.0`), or `Proprietary` for commercial tools, or `No License` if the project doesn't declare one. See the schema for the accepted values; if you need a new one, add it to `schemas/data.yaml` in the same pull request.

##### Source
How the entry was written:
- **Human written** - *written by a person without AI assistance*
- **AI & human reviewed** - *drafted with AI and reviewed by a person*
- **AI-Generated** - *generated with AI and not reviewed yet*

##### Standards
A list of SBOM standards the tool supports. The three standards recognized by the [NTIA](https://www.ntia.gov/sites/default/files/publications/sbom_formats_survey-version-2021_0.pdf) are supported:
- SPDX
- CycloneDX
- SWID

##### Abilities
Abilities describe the capabilities of the tool. In what part of the software development lifecycle can the tool be used? The following abilities are supported:
- **Compare**   - *Can compare two SBOMs*
- **Consume**   - *Can use a provided SBOM in some form*
- **Convert**   - *Can convert between formats (SPDX, CycloneDX), versions or file formats (JSON, XML)*
- **Edit**      - *Can edit the contents of an SBOM*
- **Generate**  - *Can automatically generate an SBOM*
- **Merge**     - *Can merge several SBOMs*
- **Validate**  - *Can validate an SBOM against the file schema or requirements like those defined by the NTIA*
- **Sign**      - *Can sign an SBOM (according to the signing process of the schema)*

##### Types
SBOMs may contain different forms of the minimum information sourced from different product artifacts. The following types are supported as published by [CISA](https://www.cisa.gov/resources-tools/resources/types-software-bill-materials-sbom). Because many tools specifically support scanning container images, the category **Container** is added, even though container scans could be considered *Analyze*:
- Design
- Source
- Build
- Analyze
- Deployment
- Runtime
- Container

##### Languages
The programming languages, package ecosystems, build tools or operating systems the tool supports (e.g. `Java`, `Maven`, `Npm`, `Pypi`, `Go`, `Deb`). Please reuse the spelling of values that already exist in `public/data.yaml` so tools are grouped together.

##### Summary
A Markdown description of the tool, shown in the details panel. It should cover the features claimed in the fields above. Feel free to add links to the repository or supplier.

### 2. Add a logo
You can add a logo to the `public/logos` folder. The file must be named exactly like the value it belongs to (same spelling and case as in `data.yaml`, e.g. `my-sbom-tool.png`). It should be a PNG file with a transparent background, 200px x 200px. If there is no logo, a generic letter icon is shown.

The logo will be displayed on the page in the Circle view, the List view, and the details section. You can add logos for the tool, for its Publisher, and for category values (e.g. a license or a language).

If you add a logo, we assume your project and/or company are OK with that. The logo should be used under the fair use policy. If you want to remove your logo, please open an issue, and we will remove it.

### Descriptions for categories
`public/descriptions/<value>.md` is shown when a user selects something that is not a tool, e.g. a category node in the views. `HowTo.md` is the start page. Tool descriptions belong in the `Summary` field, not in this folder.

## Shoutout

A shoutout goes to D3JS for providing such a great library to visualize and interact with data. I stand on the shoulders of giants with this tooling. Also, thanks go to the people from vue.js, who just provide a great JavaScript framework.

Special thanks to [Mike Bostock](https://observablehq.com/@d3/zoomable-circle-packing?intent=fork) for sharing their examples and snippets used under the [ISC License](https://choosealicense.com/licenses/isc/) to provide the different views in the landscape.

<details><summary>ISC License</summary>
Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
</details>
