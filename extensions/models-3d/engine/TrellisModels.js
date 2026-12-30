class TrellisModels {
  static REPO = 'ilintar/trellis2-gguf';
  static REVISION = 'b351a711f70feb136c98297c501a69b28586e594';

  static ATTRIBUTION = 'TRELLIS.2 by Microsoft (MIT). Built with DINOv3 (Meta, DINOv3 License). Background removal by BiRefNet (MIT).';

  static FILES = Object.freeze([
    { file: 'birefnet.gguf', bytes: 882749024, sha256: '10c5dd4dcac904cf81c9a16180eb66f167dd52ab55867f54a44567b0b2babbc1' },
    { file: 'dinov3.gguf', bytes: 606773440, sha256: 'b2e84087aebeb06440da4f5970413153f7f27f71ede7bab993e82accd839d936' },
    { file: 'ss_flow.gguf', bytes: 2586488480, sha256: '1dfbef1b80ddea422a6189ff9ac29a244c4482cfbaa01870a0c0ea76d3fb9ae6' },
    { file: 'ss_dec.gguf', bytes: 147379392, sha256: '2790b5eecb261cc877d9bf175ce2bd6dd48cd65be8c042c5f5bc023dfca01cf7' },
    { file: 'shape_flow_512.gguf', bytes: 2586636032, sha256: 'fef397f3600e2fab327a98b3edd3cc8377e9741eef870f3ea3f40235875828fb' },
    { file: 'shape_flow_1024.gguf', bytes: 2586636032, sha256: '7d0e9903bf132a5d78f289eaa2fa4050bcd52c689716406cbf66b76cdfa4656c' },
    { file: 'shape_dec.gguf', bytes: 948745344, sha256: 'd3230b649031b55728da2d8818f092eab9ad6f1e72fd01f6cbff6bfada5d7d47' },
    { file: 'tex_flow_512.gguf', bytes: 2586734336, sha256: '0e81b8213191369dc023eb270650f0ccded29f39bf0bbb7a1fe5d4bcefc15b79' },
    { file: 'tex_flow_1024.gguf', bytes: 2586734336, sha256: 'c0a51917c1e5a9dad4d8a49cdf47553e21fd47716d46e53c5f44fcc7bf7f3af1' },
    { file: 'tex_dec.gguf', bytes: 948713888, sha256: '858d1e0079254e1d1f0596d7fa3a747d21bfe80f83d810e735a1e0b9db550322' },
  ]);

  static urlOf(file) {
    return `https://huggingface.co/${TrellisModels.REPO}/resolve/${TrellisModels.REVISION}/${file}`;
  }

  static totalBytes() {
    return TrellisModels.FILES.reduce((sum, entry) => sum + entry.bytes, 0);
  }
}

module.exports = TrellisModels;
