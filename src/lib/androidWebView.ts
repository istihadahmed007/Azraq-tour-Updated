// Android System WebView identifies embedded sessions with "; wv)".
export const androidWebView = typeof navigator !== 'undefined' &&
  /Android.*;\s*wv\)/i.test(navigator.userAgent);
export const nativeAndroid = typeof navigator !== 'undefined' && navigator.userAgent.includes('AzraqAndroid/');
