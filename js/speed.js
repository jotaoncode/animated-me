/* Global animation speed: 1 = the original timing, 2 = twice as fast,
   0.5 = half speed. Where it comes from, first match wins:
     1. ?speed=2 in the page URL (handy to try values),
     2. the server: ANIMATION_SPEED=2 npm start  or  npm start -- --speed=2,
     3. DEFAULT_ANIMATION_SPEED below.
   It scales every Velocity animation, the scene timers and the CSS
   keyframe animations (through the --animation-speed CSS variable). */
var DEFAULT_ANIMATION_SPEED = 2;
var MIN_ANIMATION_SPEED = 0.1;
var MAX_ANIMATION_SPEED = 10;

function parseAnimationSpeed(value) {
  var speed = parseFloat(value);
  return isFinite(speed) && speed >= MIN_ANIMATION_SPEED && speed <= MAX_ANIMATION_SPEED ? speed : null;
}

var animationSpeed = (function () {
  var fromUrl = /[?&]speed=([^&#]*)/.exec(window.location.search);
  return (fromUrl && parseAnimationSpeed(decodeURIComponent(fromUrl[1]))) ||
    parseAnimationSpeed(window.ANIMATION_SPEED) ||
    DEFAULT_ANIMATION_SPEED;
})();

// Converts a duration written for speed 1 into the current speed.
function scaleTime(ms) {
  return ms / animationSpeed;
}

// Velocity multiplies every duration and delay by this factor.
(window.Velocity || $.Velocity).mock = 1 / animationSpeed;
document.documentElement.style.setProperty('--animation-speed', animationSpeed);
