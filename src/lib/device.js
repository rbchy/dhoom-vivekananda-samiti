// What kind of device and browser a visitor uses — for website feedback, so the admin knows where a
// problem happens ("the button is too small on Android"). Nothing that identifies the person.
export function deviceInfo(nav = typeof navigator !== 'undefined' ? navigator : {}, win = typeof window !== 'undefined' ? window : {}) {
  const ua = nav.userAgent || ''
  const touchMac = /Macintosh/.test(ua) && (nav.maxTouchPoints || 0) > 1 // iPads say "Macintosh"
  const device = /iPhone|iPod/.test(ua) ? 'iphone'
    : /iPad/.test(ua) || touchMac ? 'ipad'
    : /Android/.test(ua) ? 'android'
    : /Windows/.test(ua) ? 'windows'
    : /Macintosh|Mac OS X/.test(ua) ? 'mac'
    : /Linux|CrOS/.test(ua) ? 'linux' : 'other'
  const browser = /Edg\//.test(ua) ? 'Edge' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /OPR\//.test(ua) ? 'Opera'
    : /Firefox|FxiOS/.test(ua) ? 'Firefox' : /Chrome|CriOS/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other'
  const w = Math.round(win.screen?.width || 0), h = Math.round(win.screen?.height || 0)
  return { device, browser, screen: w >= 10 && h >= 10 ? `${w}x${h}` : null }
}
