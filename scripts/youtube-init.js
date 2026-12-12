// Local fallback for the YouTube client's bundled playback request.
// Do not read, save or forward the encrypted request or its keys.
(() => {
  const [mode, log] = (typeof $argument === "string" ? $argument : "").trim().split("|");
  const url = $request.url || "";
  // Inspect the endpoint first so unmatched query variants also show up in diagnostics.
  const init = /^https?:\/\/[\w-]+\.googlevideo\.com(?::443)?\/initplayback(?:[/?#]|$)/i.test(url);
  const query = url.split("#")[0].split("?").slice(1).join("?");
  const ack = /(?:^|&)ack[\w.-]*(?:[=&]|$)/.test(query);
  const useFallback = init && ack && mode === "on";
  if (init && log === "debug") {
    const message = useFallback ? "请求回退" : ack ? "已关闭回退" : "无 ack，已放行";
    console.log("YouTube initplayback / " + message);
    try {
      $persistentStore.write(JSON.stringify([Date.now(),message]), "faguomarry.yt21.init");
    } catch (_) { /* Storage is optional. */ }
  }
  if (!useFallback) return $done({});
  $done({ response: {
    status: 200,
    headers: {"Content-Type": "text/plain", "Cache-Control": "no-store"},
    body: ""
  }});
})();
