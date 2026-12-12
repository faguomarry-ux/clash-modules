// Local fallback for the YouTube client's bundled playback request.
// Do not read, save or forward the encrypted request or its keys.
(() => {
  const [mode, log] = (typeof $argument === "string" ? $argument : "").split("|");
  const url = $request.url || "";
  const matches = /^https?:\/\/[\w-]+\.googlevideo\.com(?::443)?\/initplayback\/?\?(?:[^#]*&)?ack(?:[=&]|$)/i.test(url);
  const useFallback = matches && mode === "on";
  if (log === "debug") console.log("YouTube initplayback / " + (useFallback ? "请求回退" : "已放行"));
  if (!useFallback) return $done({});
  $done({ response: {
    status: 200,
    headers: {"Content-Type": "text/plain", "Cache-Control": "no-store"},
    body: ""
  }});
})();
