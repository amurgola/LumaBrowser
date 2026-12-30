# ScadRuntimeSpec

`extensions/models-3d/cad/ScadRuntimeSpec.js`

Data only: the two pinned downloads of the OpenSCAD side, each with its address, sha256 and size in bytes.

## Data

- `ENGINE`: the official WebAssembly build of OpenSCAD for web pages, 2025.03.25, from `files.openscad.org`
  (2.9 MB). It also runs in Node when it is handed the `.wasm` bytes.
- `FONTS`: Liberation fonts 2.1.5 (SIL Open Font License) from the project's GitHub (2.4 MB), and the five faces used:
  Sans regular, bold and italic, Serif regular, Mono regular. Without them `text()` has no letters to draw.

## Methods

- `ScadRuntimeSpec.fingerprint()`: `<engine version>-fonts<fonts version>`, the name of the installed folder. A change
  to either version installs beside the old files.

## Why it is downloaded

OpenSCAD is GPL. It is never shipped inside the add-on or the app; the user's computer fetches it from openscad.org
when the first part is designed.

## Changing a pin

Change the address, version, sha256 and size together. The fingerprint is made of the versions only, so a different
file under the same version would not be installed where the old one already is.
