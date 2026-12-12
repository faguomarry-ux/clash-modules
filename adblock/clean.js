// SPDX-License-Identifier: GPL-3.0-only
// 2026-12-12: JSON-only adaptation. See adblock/README.md for sources.
(() => {
  function clean() {
    const {body, status, statusCode} = $response;
    if (Number(status ?? statusCode) !== 200 || typeof body !== "string" ||
        body.length > 2097152 || !/^\s*\{/.test(body)) return {};
    // Avoid rounding long integer IDs when serializing responses.
    if (/(?:[:\[,]\s*)-?\d{16,}\s*[,}\]]/.test(body)) return {};
    const path = $request.url.split(/[?#]/)[0];
    const obj = JSON.parse(body);
    let changed = false;
    function empty(target, keys) {
      for (const k of keys) {
        if (Array.isArray(target?.[k]) && target[k].length) {
          target[k] = [];
          changed = true;
        }
      }
    }
    if (path.endsWith("/ws/valueadded/alimama/splash_screen")) {
      empty(obj.data, ["ad"]);
    } else if (path.endsWith("/ws/promotion-web/resource")) {
      empty(obj.data, ["banner", "popup"]);
    } else if (path.endsWith("/v4/client/getsplashscreen")) {
      empty(obj.Data, ["List"]);
      if (obj.Data?.EnableGDT === 1) {
        obj.Data.EnableGDT = 0;
        changed = true;
      }
    } else if (path.endsWith("/v1/bookshelf/getHoverAdv")) {
      empty(obj.Data, ["ItemList"]);
    } else if (path.endsWith("/tiebaads/commonbatch") && obj.error_code === 0) {
      empty(obj.res, ["ad"]);
    }
    return changed ? {body: JSON.stringify(obj)} : {};
  }
  let result = {};
  try { result = clean(); } catch (_) { /* Unknown format: pass through. */ }
  $done(result);
})();
