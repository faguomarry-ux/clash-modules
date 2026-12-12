// Only show short-lived, local diagnostics. No URL, video ID or request data.
(() => {
  const active = typeof $argument === "string" && $argument === "debug";
  const lines = [];
  const now = Date.now();
  try {
    for (const endpoint of ["init", "player", "get_watch"]) {
      const key = "faguomarry.yt21." + endpoint;
      const value = $persistentStore.read(key);
      if (!value) continue;
      let record;
      try { record = JSON.parse(value); } catch (_) { record = null; }
      const age = Array.isArray(record) ? now - record[0] : NaN;
      if (!active || !(age >= 0 && age < 300000) || typeof record[1] !== "string") {
        $persistentStore.write("", key);
        continue;
      }
      lines.push(endpoint + " (" + Math.floor(age / 1000) + " 秒前) " + record[1]);
    }
  } catch (_) {
    lines.push("本机记录不可用，请查看 Clash 脚本日志。");
  }
  if (active && lines.length === 1 && lines[0].startsWith("init "))
    lines.push("未见播放器响应，请在 Clash 日志中查找 body skipped。");
  $done({title:"YouTube 2.2 · 播放诊断", content: !active ? "将日志设为 debug 后播放视频，再刷新面板。" :
    lines.join("\n") || "近 5 分钟未记录到播放请求。请检查脚本、解密范围及已跳过。"});
})();
