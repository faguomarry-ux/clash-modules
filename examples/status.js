// Only use fixed text in HTML. The argument selects a language.
(() => {
  const text = typeof $argument === "string" && $argument === "en"
    ? "Module active" : "我的模块已生效";
  const body = $response.body;
  if (typeof body !== "string") return $done({});
  const changed = body.replace(/(<p id="status">)[^<]*(<\/p>)/,
    (_, open, close) => open + text + close);
  if (changed === body) return $done({});
  console.log("测试页状态已更新");
  $done({ body: changed });
})();
