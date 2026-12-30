class PictureInPictureScripts {
  static FIND = `
  function areaOf(video) {
    var r = video.getBoundingClientRect();
    return r.width * r.height;
  }
  function canFloat(video) {
    return !video.paused && !video.ended && video.videoWidth > 0 && !video.disablePictureInPicture;
  }
  function findVideo() {
    if (!document.pictureInPictureEnabled) return null;
    var videos = Array.prototype.filter.call(document.querySelectorAll('video'), canFloat);
    videos.sort(function(a, b) { return areaOf(b) - areaOf(a); });
    return videos[0] || null;
  }`;

  static survey() {
    return `
(function() {${PictureInPictureScripts.FIND}
  var video = findVideo();
  return { floating: !!document.pictureInPictureElement, playing: !!video, area: video ? areaOf(video) : 0 };
})();`.trim();
  }

  static enter() {
    return `
(function() {${PictureInPictureScripts.FIND}
  var video = findVideo();
  if (!video) return { success: false };
  return video.requestPictureInPicture().then(
    function() { return { success: true }; },
    function(error) { return { success: false, error: error.message }; });
})();`.trim();
  }

  static exit() {
    return `
(function() {
  return document.exitPictureInPicture().then(
    function() { return { success: true }; },
    function(error) { return { success: false, error: error.message }; });
})();`.trim();
  }
}

module.exports = PictureInPictureScripts;
