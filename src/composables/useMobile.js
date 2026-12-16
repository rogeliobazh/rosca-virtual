const MOBILE_UA = /android.+mobile|iphone|ipod|windows phone|blackberry|opera mini|mobile.+firefox/i

// The game is meant to be played from a shared desktop screen: phones are too
// narrow for the 50-piece board, so they get the "use your computer" message.
export function isMobile() {
  return MOBILE_UA.test(navigator.userAgent) || window.innerWidth < 768
}
