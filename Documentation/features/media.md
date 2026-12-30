# Images, video, music and voice

All of it runs locally, on the same GPUs the language models use.

![Image Setup with the generation, edit and video models and the installed image runtimes](../images/media.png)

## Image models

FLUX.1 Schnell, FLUX.1 Kontext dev, FLUX.2 klein (4B and 9B), FLUX.3 Image
Klein, Qwen-Image and Qwen-Image-Edit, MiniMax-H3-Image, MOSS-Image, Krea 2
Turbo, Z-Image Turbo, Chroma, SDXL and SD 1.5.

- Import from Hugging Face, a URL or a local file. A Hugging Face page address installs the repo's checkpoint
  file on the base the repo names.
- A Flux or Chroma GGUF brought in from outside the catalog reuses the VAE and text encoders of an installed
  Flux (or Chroma) model, and says so before downloading when none is installed.
- **LoRAs:** a model can carry any number of LoRAs, each at its own weight, set in its
  "LoRAs / speed" dialog. LoRAs live in one shared library and are filed by the
  architecture they were trained for, so the dialog offers the ones that fit the model
  first. Add them from a file, from the curated speed LoRAs, or from CivitAI.
- **Train a LoRA from your own pictures:** attach pictures of a character, object or
  style in chat and ask for a LoRA. Models that can be trained carry a "LoRA trainable"
  tag in Image Setup. Training runs in the background on the graphics card, the finished
  LoRA lands in the library, and it can be attached to any model of the same family. The
  chat shows the job's progress above the message box, with Cancel, and posts the result
  into the conversation when it ends. The copies of your pictures are deleted then.
  Training and captioning run on this computer: captions are written by your local model
  only, and the pictures are never sent to a remote provider.
- Some models carry non-commercial or territory-limited licenses. Each row in
  the app has a license note; read it before commercial use.
- **A model per chat:** the gear in a chat's composer sets that conversation's
  image, image editor and video model. Chats that pick none use the ones
  chosen in Image Setup.

## Browse CivitAI

- Search and install checkpoints and LoRAs from inside the app, or paste a
  civitai.com link.
- A LoRA goes into the shared LoRA library, filed under the architecture its
  CivitAI listing names (checked against the file's own weights), and the
  page says which of your installed models it fits. From a model's LoRA
  dialog, Browse CivitAI opens on the LoRAs that fit that model.
- Each version carries an install verdict, so one the server cannot run says
  so before you click Install.
- Steps, CFG, sampler, scheduler and size defaults are derived from the
  creator's notes and sample images, with the source of each recorded.
- Downloads are verified by size and SHA-256.
- When a checkpoint install finishes, Image setup opens at the new model with
  its Tune dialog, so you can check the derived settings. An installed model
  from CivitAI has a "CivitAI page" button that opens its page in a tab.

## Search Hugging Face

- The image search has two tabs above its search box: CivitAI and Hugging Face. Switching keeps what you
  typed, and the search opens where you last used it.
- Hugging Face lists image generation or image editing repos by trending, downloads, likes or last update,
  optionally only those first published in the last 7, 30 or 90 days. A pasted huggingface.co address opens
  that repo.
- "Installs here" (on by default) keeps the list to repos something can be installed from: LoRAs and other
  add-ons are never listed, and repos with only a diffusers folder layout or a base the app cannot import are
  hidden. The status line says how many were hidden and why.
- A repo's page shows its checkpoint files (GGUF quants, single `.safetensors` files), each with what
  installing it means. A file that is one of the curated catalog models installs as that model, with its VAE
  and text encoders; any other installs alone on the repo's base and opens with that base's settings.
- Downloads are read at one commit of the repo and verified by size and SHA-256.
- LoRAs are searched on CivitAI only.

## Install from a civitai.com page

- On a CivitAI model page, the setup island offers "Install <model>" for a
  checkpoint or "Add <model> to LoRAs" for a LoRA. No model is needed for it.
- Opening it shows the plan before anything downloads: the version, file and
  size, the base it runs on here, where it is saved, and that its settings
  come from the page and its sample images. For a LoRA, it names which of your
  models it fits.
- It warns when the drive is too small, when an early-access file needs a
  CivitAI API key and none is set, about the creator's licence terms, and
  when a LoRA fits none of your models yet.
- Start runs the same install as Browse CivitAI and shows the download on the
  island and in the Models card. It ends the same way: Image setup opens at
  the new model (a LoRA opens the LoRAs dialog of a model it fits).
- Stop, or closing the tab, cancels the download. Nothing half installed is
  listed, and the partial file is kept so a later install resumes.
- No offer appears on pages that are not an installable model, or once that
  version is installed.

## Image editing

- **Mark an area:** paint a region on any image and only that area changes.
  Everything outside it is restored pixel for pixel from the original.
- **Extend a picture (outpaint):** ask for a wider or taller frame and the
  original is kept whole while the new space is painted in.
- **Reference edits:** edit from several reference pictures on models that
  support it.
- **Unchanged parts stay unchanged:** after a whole-image edit, parts the
  model did not visibly alter are restored from the source, so repeated edits
  do not drift.

## Images for outside agents

Agents and scripts outside LumaBrowser can make and edit pictures with the
same models and the same edit logic as the chat:

- **MCP:** `image_generate`, `image_edit` and `image_models`. The picture
  comes back in the reply with the model, size, seed and settings it was made
  with.
- **REST:** `POST /api/image/generate`, `POST /api/image/edit` and
  `GET /api/image/models` on the API port (3000 by default), with the
  picture as base64.
- A picture to edit, a mask and reference pictures can be sent as base64 or
  as the path of a PNG or JPEG file on this computer. Your settings for a
  call (steps, guidance, sampler) beat the model's saved tune for that call.
- One picture renders at a time, so a call waits for one in progress, and a
  chat or Image Setup render started meanwhile stops it (the call says so).
  Nothing is saved to disk: the caller keeps the picture.

## Media viewer

Images and videos open in a viewer with zoom and pan, a filmstrip of the
conversation, frame stepping for video, a details drawer (prompt, model, seed,
steps, sampler) and a theater mode.

## Video

Wan 2.2 (text to video and image to video), LTX-Video, AniSora and MiniMax-H3.

## Music

MiniMax-Music3 (CUDA, Linux or WSL2, about 34 GB of video memory).

## Voice

- **Speech to text:** Parakeet, Qwen3-ASR and whisper.cpp. The same model
  powers [dictation into any app](computer-use.md#system-wide-hotkeys).
- **Text to speech:** Kokoro, Pocket TTS, KittenTTS and Piper voices.
- **Voice cloning:** Chatterbox and KittenTTS 2.

## 3D models (add-on)

The 3D Models add-on lets the chat make parts with exact dimensions, make a model from a picture, and show 3D files.

- **Ask for a part:** describe a bracket, a holder, an enclosure or a name plate with its sizes. The chat model writes
  it as OpenSCAD code, the part is built on your computer, and you turn it around in a viewer in the chat and download
  it as an STL for a slicer. The model gets the finished part's measurements back (size, volume, whether it is one
  closed body), so it can check them against what you asked for. Ask for a change and you get a new version. It is not
  for organic shapes such as characters or animals.
- **Make a model from a picture:** attach a picture of one whole object, or have the chat generate one, and ask for a
  3D model of it. You get a textured GLB in the viewer. It needs the engine (trellis.cpp) and the TRELLIS.2 model
  (16.5 GB), both installed from Setup, 3D Models, and a graphics card with 16 GB. It takes a few minutes, and the
  image model is unloaded meanwhile, as is the chat model on a computer with one card. The sides the picture does not show are guessed, so turn the model around and
  look. To print it, download the STL at the height you want and use your slicer's "close holes" setting or a remesh:
  the surface is a thin skin. This part is new and has not been verified on a real graphics card yet.
- **Open 3D files:** ask the chat to show a file on this computer, or drop one on the viewer's tab. It reads GLB,
  glTF, STL, OBJ, 3MF, PLY and 3DS, shaded, as clay, as a wireframe or by its normals. A file without real lengths,
  such as a GLB, can be downloaded as an STL at the print height you choose.
- **Saved models:** what the chat made and the files it showed are kept on this computer and listed in the viewer's tab.
  A file you drop there yourself is only shown, not saved.
- **First use of parts:** the first part downloads the OpenSCAD engine (3 MB, from openscad.org) and fonts for text (2 MB).
  Both are checked against a fixed checksum. Opening a 3D file downloads nothing.

Two limits:

- In the chat's side panel a 3D model opens with the source of its small page above the viewer.
- The model stays on the computer that made it. In a share link or the web app, a line of text stands in its place.
