const CivitaiBaseMap = require('../civitai/CivitaiBaseMap');

class HfImageBaseMap {
  static UNKNOWN = 'unknown-base';

  static UNKNOWN_NOTE = 'This repo does not say which base it is. "Import custom model" installs a file with a base you pick.';

  static VIDEO = 'Video';

  static OWN_NOTES = Object.freeze({
    'Krea 2': 'Krea 2 has no import base yet; use a curated catalog row of that family.',
    'MiniMax-H3-Image': 'MiniMax-H3-Image has no import base yet; use a curated catalog row of that family.',
    [HfImageBaseMap.VIDEO]: 'This is a video model; video models install from the catalog.',
  });

  static SDXL = /stablediffusionxlpipeline|stable[-_ ]?diffusion[-_ ]?xl|arch:sdxl|(?<!x)xl(?![a-z])/;

  static SD15 = /stablediffusionpipeline|stable[-_ ]?diffusion[-_ ]?v?1|sd[-_ ]?v?1[-_.]?5|sd15|arch:sd1/;

  static RULES = Object.freeze([
    [HfImageBaseMap.VIDEO, /wan[-_. ]?(2|video|ai)|ltx[-_ ]?v|hunyuan[-_ ]?video|text-to-video|image-to-video/],
    ['AuraFlow', /auraflow|pony[-_ ]?v7/],
    ['HiDream', /hidream/],
    ['Kolors', /kolors/],
    ['PixArt a', /pixart/],
    ['Playground v2', /playground[-_ ]?v2/],
    ['Stable Cascade', /stable[-_ ]?cascade|wuerstchen/],
    ['Hunyuan 1', /hunyuan[-_ ]?dit/],
    ['Krea 2', /krea[-_ ]?2/],
    ['MiniMax-H3-Image', /minimax[-_ ]?h3/],
    ['MOSS Image', /moss[-_ ]?image/],
    ['Qwen 2.1', /qwen[-_ ]?image[-_ ]?2\.1|qwen_image21/],
    ['Qwen 2', /qwen[-_ ]?image[-_ ]?2(?![\d.])/],
    ['Qwen 3', /qwen[-_ ]?image[-_ ]?3(?![\d.])/],
    ['Qwen', /qwen[-_ ]?image/],
    ['Flux.2 Klein 9B', /flux[-_. ]?2[-_. ]?klein[-_. ]?9b/],
    ['Flux.2 Klein 4B', /flux[-_. ]?2[-_. ]?klein/],
    ['Flux.2 D', /flux[-_. ]?2/],
    ['Flux.3 Klein', /flux[-_. ]?3/, /klein/],
    ['Flux.3', /flux[-_. ]?3/],
    ['Chroma', /chroma(?![a-z])/],
    ['Flux.1 Kontext', /kontext/],
    ['Flux.1 S', /flux/, /schnell/],
    ['Flux.1 Krea', /flux/, /krea/],
    ['Flux.1 D', /flux/],
    ['SD 3.5', /stablediffusion3pipeline|stable[-_ ]?diffusion[-_ ]?3|sd[-_ ]?3(?!\d)|arch:sd3/],
    ['ZImageTurbo', /z[-_ ]?image[-_ ]?turbo/],
    ['ZImageBase', /z[-_ ]?image|zimagepipeline/],
    ['Lumina', /lumina/],
    ['Anima', /(^|[^a-z])anima([^a-z]|$)/],
    ['Illustrious', /illustrious/],
    ['NoobAI', /noob[-_ ]?ai/],
    ['Pony', /pony/],
    ['SDXL Lightning', HfImageBaseMap.SDXL, /lightning/],
    ['SDXL Turbo', HfImageBaseMap.SDXL, /turbo/],
    ['SDXL Hyper', HfImageBaseMap.SDXL, /hyper/],
    ['SDXL 1.0 LCM', HfImageBaseMap.SDXL, /lcm/],
    ['SDXL 1.0', HfImageBaseMap.SDXL],
    ['SD 2.1', /stable[-_ ]?diffusion[-_ ]?v?2|sd[-_ ]?2[-_.]?[01]/],
    ['SD 1.5 LCM', HfImageBaseMap.SD15, /lcm/],
    ['SD 1.5 Hyper', HfImageBaseMap.SD15, /hyper/],
    ['SD 1.5', HfImageBaseMap.SD15],
  ]);

  static resolve(facts) {
    const name = HfImageBaseMap.baseModel(facts);
    if (!name) return HfImageBaseMap._unsupported(null, HfImageBaseMap.UNKNOWN_NOTE);
    const own = HfImageBaseMap.OWN_NOTES[name];
    return own ? HfImageBaseMap._unsupported(name, own) : CivitaiBaseMap.resolve(name);
  }

  static baseModel(facts) {
    const said = HfImageBaseMap._said(facts);
    const rule = HfImageBaseMap.RULES.find(([, must, also]) => must.test(said) && (!also || also.test(said)));
    return rule ? rule[0] : null;
  }

  static _said(facts) {
    const f = facts || {};
    const tags = (Array.isArray(f.tags) ? f.tags : []).filter((tag) => typeof tag === 'string' && !/^(license|region|arxiv|dataset):/.test(tag));
    const architecture = f.architecture ? `arch:${f.architecture}` : '';
    return [f.repoId || '', ...tags, architecture].join(' ').toLowerCase();
  }

  static _unsupported(name, note) {
    return {
      supported: false, baseModel: name, baseType: null, family: null, kind: null, profile: null, recipe: null, defaults: null,
      reason: HfImageBaseMap.UNKNOWN, note,
    };
  }
}

module.exports = HfImageBaseMap;
