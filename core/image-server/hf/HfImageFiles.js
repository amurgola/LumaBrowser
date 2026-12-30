const path = require('path');

class HfImageFiles {
  static FORMATS = Object.freeze({ '.gguf': 'gguf', '.safetensors': 'safetensors' });

  static MIN_BYTES = 1024 * 1024 * 1024;

  static COMPONENT_DIRS = /(^|\/)(vae|text_encoders?(_\d)?|tokenizer(_\d)?|unet|transformer|scheduler|safety_checker|image_encoder|feature_extractor|controlnet|loras?|model_patches|clip|clip_vision|embeddings|upscale_models)\//i;

  static COMPONENT_NAMES = /(^|[^a-z0-9])(vae|t5(xxl)?|umt5|mmproj|clip([-_]?[lg])?|lora|controlnet|instruct)([^a-z]|$)|text[-_]?encoder|vl[-_]?\d+b|[-_]vl[-_]/i;

  static SHARD = /-\d{5}-of-\d{5}\./;

  static PREFERRED_QUANTS = Object.freeze(['Q4_0', 'Q4_K_S', 'Q4_K_M', 'Q5_0', 'Q5_K_S', 'Q6_K', 'Q8_0']);

  static QUANT = /(?:^|[-_.])(Q\d[A-Z0-9_]*|BF16|F16|F32)$/i;

  static checkpoints(files, { sized = true } = {}) {
    return (Array.isArray(files) ? files : [])
      .filter((file) => HfImageFiles.isCheckpointPath(file && file.path) && (!sized || Number(file.size) >= HfImageFiles.MIN_BYTES))
      .map(HfImageFiles._checkpoint);
  }

  static isCheckpointPath(repoPath) {
    const filePath = String(repoPath || '');
    if (!HfImageFiles.FORMATS[path.extname(filePath).toLowerCase()]) return false;
    if (HfImageFiles.COMPONENT_DIRS.test(filePath) || HfImageFiles.SHARD.test(filePath)) return false;
    return !HfImageFiles.COMPONENT_NAMES.test(path.posix.basename(filePath));
  }

  static recommended(checkpoints) {
    for (const quant of HfImageFiles.PREFERRED_QUANTS) {
      const index = checkpoints.findIndex((checkpoint) => checkpoint.quant.toUpperCase() === quant);
      if (index >= 0) return index;
    }
    return 0;
  }

  static _checkpoint(file) {
    const name = path.posix.basename(file.path);
    const extension = path.extname(name);
    const stem = name.slice(0, name.length - extension.length);
    const quant = HfImageFiles.QUANT.exec(stem);
    return {
      path: file.path,
      file: name,
      stem,
      bytes: Number(file.size) || 0,
      sha256: file.sha256 || null,
      format: HfImageFiles.FORMATS[extension.toLowerCase()],
      quant: quant ? quant[1] : '',
    };
  }
}

module.exports = HfImageFiles;
