// Clash iOS. Only edit recognized fields. Never decode arbitrary bytes as text.
(() => {
  const limit = 4 * 1024 * 1024;
  const remove = Symbol("remove");
  const player = { 7: remove, 68: remove };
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
            if (result === remove) chunks.push(data.subarray(start, tagPos));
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
    const endpoint = $request.url.split(/[?#]/)[0].replace(/\/$/, "").split("/").pop();
    const body = $response.body;
    if (!schemas[endpoint] || !body || Number($response.status || 200) !== 200) return {};
    if (typeof body === "string") {
      if (body.length > limit || !/^\s*[\[{]/.test(body)) return {};
      const text = cleanJSON(body);
      return text === body ? {} : {body: text};
    }
    const buffer = body instanceof ArrayBuffer;
    if (!buffer && !(body instanceof Uint8Array)) return {};
    if (body.byteLength > limit) return {};
    const bytes = buffer ? new Uint8Array(body) : body;
    const result = rewrite(bytes, schemas[endpoint]);
    return result === bytes ? {} : {body: buffer ? result.buffer : result};
  }
  let patch = {};
  try { patch = filter(); } catch (_) { /* Leave incompatible responses alone. */ }
  if (typeof $argument !== "undefined" && $argument === "debug")
    console.log("YouTube " + (patch.body !== undefined ? "已过滤" : "已放行") + " / " + typeof $response.body);
  $done(patch);
})();
