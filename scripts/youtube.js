// Clash iOS. Only edit recognized fields. Never decode arbitrary bytes as text.
(() => {
  const remove = Symbol("remove");
  // Player.adPlacements, playbackTracking.pageadViewthroughconversion, adSlots.
  const player = { 7: remove, 9: {18: remove}, 68: remove };
  const endpoint = $request.url.split(/[?#]/)[0].replace(/\/$/, "").split("/").pop();
  // Match the dedicated playback handler's decoded-body cap. The client may
  // still enforce a smaller limit before invoking this script.
  const limit = (endpoint === "get_watch" || endpoint === "player" ? 8 : 4) * 1024 * 1024;
  let format = "none", reason = "无正文";
  let removed = 0;
  const hasAd = bytes => {
    // Look only inside a single feed item, never a whole shelf.
    for (const marker of ["inline_injection_entrypoint_layout.eml", "googleads.g.doubleclick.net/pagead/", "www.youtube.com/pagead/"]) {
      for (let i = bytes.indexOf(marker.charCodeAt(0)); i >= 0; i = bytes.indexOf(marker.charCodeAt(0), i+1)) {
        let j = 1;
        while (j < marker.length && bytes[i+j] === marker.charCodeAt(j)) j++;
        if (j === marker.length) return remove;
      }
    }
  };
  const items = { 1: hasAd };
  const section = { 50195462: items, 51845067: { 5: { 51431404: items } } };
  const list = { 1: section };
  const content = { 49399797: list };
  content[58173949] = { 1: { 58174010: { 4: content } } };
  const next = { 7: { 51779735: { 1: content } }, 8: content };
  const schemas = {
    player, next,
    get_watch: { 1: { 2: player, 3: next } },
    browse: { 9: content, 10: content },
    search: { 4: content, 7: { 50195462: items, 49399797: list } },
    reel_watch_sequence: { 2: entry => {
      let ad = false;
      rewrite(entry, { 1: { 139608561: { 16: { 1: { flag: v => { ad = v === 1; } } } } } });
      if (ad) return remove;
    } }
  };

  function lengthBytes(n) {
    const out = [];
    while (n >= 128) { out.push((n & 127) | 128); n >>>= 7; }
    return Uint8Array.from([...out, n]);
  }

  // Keep the original wire representation of every untouched field.
  let budget = 150000;
  function rewrite(data, schema, depth = 0) {
    if (depth > 32) throw Error("depth");
    let pos = 0, start = 0;
    const chunks = [];
    function read() {
      let n = 0;
      for (let k = 0; k < 10 && pos < data.length; k++) {
        const b = data[pos++];
        if (k === 9 && b > 1) break;
        n += (b & 127) * 2 ** (7*k);
        if (b < 128) return n;
      }
      throw Error("varint");
    }
    while (pos < data.length) {
      if (--budget < 0) throw Error("budget");
      const tagPos = pos, tag = read(), keyEnd = pos;
      if (tag < 8 || tag > 0xffffffff) throw Error("tag");
      const rule = schema[tag >>> 3];
      switch (tag & 7) {
        case 0: {
          const v = read();
          if (rule && rule.flag) rule.flag(v);
          break;
        }
        case 1: pos += 8; break;
        case 5: pos += 4; break;
        case 2: {
          const size = read(), end = pos + size;
          if (end > data.length) throw Error("length");
          if (rule && !rule.flag) {
            const part = data.subarray(pos, end);
            const result = rule === remove ? remove :
              typeof rule === "function" ? rule(part) : rewrite(part, rule, depth+1);
            if (result === remove) {
              removed++;
              chunks.push(data.subarray(start, tagPos));
            }
            else if (result && result !== part) chunks.push(data.subarray(start, keyEnd), lengthBytes(result.length), result);
            else { pos = end; break; }
            start = end;
          }
          pos = end;
          break;
        }
        default: throw Error("wire type");
      }
      if (pos > data.length) throw Error("truncated");
    }
    if (!chunks.length) return data;
    chunks.push(data.subarray(start));
    const out = new Uint8Array(chunks.reduce((n,c) => n+c.length, 0));
    let offset = 0;
    for (const chunk of chunks) { out.set(chunk, offset); offset += chunk.length; }
    return out;
  }

  function cleanJSON(text) {
    const root = JSON.parse(text);
    const keys = new Set(["adPlacements","adSlots","playerAds","adBreakHeartbeatParams","pageadViewthroughconversion"]);
    const ads = ["adSlotRenderer","promotedSparklesWebRenderer","displayAdRenderer","inFeedAdLayoutRenderer","promotedVideoRenderer"];
    const isAd = x => x && (ads.some(k => x[k]) ||
      x.richItemRenderer && ads.some(k => x.richItemRenderer.content?.[k]) ||
      x.command?.reelWatchEndpoint?.adClientParams?.isAd === true);
    let changed = false;
    const stack = [root];
    while (stack.length) {
      const obj = stack.pop();
      if (!obj || typeof obj !== "object") continue;
      for (const k of Object.keys(obj)) {
        if (--budget < 0) throw Error("budget");
        if (keys.has(k)) { delete obj[k]; changed = true; continue; }
        const value = obj[k];
        if (Array.isArray(value) && value.some(isAd)) {
          obj[k] = value.filter(x => !isAd(x));
          changed = true;
        }
        if (obj[k] && typeof obj[k] === "object") stack.push(obj[k]);
      }
    }
    return changed ? JSON.stringify(root) : text;
  }

  function filter() {
    const status = Number($response.status ?? $response.statusCode ?? 200);
    if (!schemas[endpoint] || status !== 200) { reason = "状态异常"; return {}; }
    const key = $response.bodyBytes != null && typeof $response.bodyBytes !== "string" ? "bodyBytes" : "body";
    const body = $response[key];
    if (body == null) return {};
    if (typeof body === "string") {
      format = "text";
      if (body.length > limit) { reason = "超限"; return {}; }
      if (!/^\s*[\[{]/.test(body)) { reason = "非 JSON 文本"; return {}; }
      format = "JSON";
      reason = "无匹配";
      const text = cleanJSON(body);
      return text === body ? {} : {body: text};
    }
    const buffer = Object.prototype.toString.call(body) === "[object ArrayBuffer]";
    const array = Array.isArray(body);
    const view = ArrayBuffer.isView(body) && body.BYTES_PER_ELEMENT === 1;
    if (!array && !buffer && !view) { reason = "未知类型"; return {}; }
    format = key + "/" + (array ? "array" : buffer ? "buffer" : "bytes");
    if ((array ? body.length : body.byteLength) > limit) { reason = "超限"; return {}; }
    if (array && !body.every(x => Number.isInteger(x) && x >= 0 && x <= 255)) {
      reason = "无效字节"; return {};
    }
    const bytes = view ? new Uint8Array(body.buffer, body.byteOffset, body.byteLength) : new Uint8Array(body);
    let result;
    reason = "无匹配";
    // Binary mode may deliver JSON in a byte buffer. Never reinterpret arbitrary
    // protobuf as UTF-8 or convert a lossy string back to protobuf.
    if ((bytes[0] === 123 || bytes[0] === 91) &&
        typeof TextDecoder !== "undefined" && typeof TextEncoder !== "undefined") {
      format += "/JSON";
      const text = new TextDecoder("utf-8", {fatal:true}).decode(bytes);
      const changed = cleanJSON(text);
      if (changed === text) return {};
      result = new TextEncoder().encode(changed);
    } else {
      format += "/proto";
      result = rewrite(bytes, schemas[endpoint]);
    }
    if (result === bytes) return {};
    return {[key]: buffer ? result.buffer : array ? Array.from(result) : result};
  }
  let patch = {};
  try { patch = filter(); } catch (_) { reason = "解析失败"; }
  if (typeof $argument !== "undefined" && $argument === "debug") {
    const message = format + " / " + (Object.keys(patch).length ?
      "已过滤" + (removed ? " " + removed : "") : "已放行 " + reason);
    console.log("YouTube " + (schemas[endpoint] ? endpoint : "unknown") + " / " + message);
    // Keep each endpoint separate so later browse responses cannot mask playback results.
    if (endpoint === "player" || endpoint === "get_watch") {
      try {
        $persistentStore.write(JSON.stringify([Date.now(),message]), "faguomarry.yt21."+endpoint);
      } catch (_) { /* A diagnostic failure must not drop the response. */ }
    }
  }
  $done(patch);
})();
