// SPDX-License-Identifier: GPL-3.0-only
// Build from exact upstream Git objects, never execute upstream code.
const {execFileSync} = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const repo = process.argv[2];
if (!repo) throw Error("node adblock/build.cjs <path-to-shadowrocket-toolkit> [--check]");
const rev = "f45de28fe932249503bf4d50a285884bc643ca94";
const scriptRev = "688de824beaedb290d540d680aca745f373b1902";
const source = name => execFileSync("git",["-C",repo,"show",rev+":dist/"+name+".module"],
  {encoding:"utf8"}).split(/\r?\n/);
const ad = source("adblock");
const hg = source("hongguo-loading-experimental");
function domains(lines) {
  return lines.filter(x=>x.startsWith("DOMAIN,")).map(x=>{
    assert.match(x,/^DOMAIN,[a-z0-9.-]+,REJECT,extended-matching$/);
    return x.split(",")[1];
  });
}
const base = [...new Set(domains(ad))].sort();
assert.equal(base.length,260);
const paths = ad.filter(l=>l.startsWith("^"));
assert.equal(paths.length,78);
const allowed = ad.find(l=>l.startsWith("hostname")).split("%APPEND% ")[1].split(",");
const dictionary = 'data-type=text data="{}" status-code=200 header="Content-Type:application/json"';
const empty = 'data-type=text data="" status-code=200';
const group = () => ({Rule:[], "URL Rewrite":[], "Map Local":[], Script:[], hosts:new Set()});
const lite = group();
lite.Rule = base.map(h=>"DOMAIN,"+h+",REJECT");
const sdk = group(), social = group(), shop = group(), travel = group(), red = group();

// One-based positions in the pinned URL Rewrite section. Omit generic init,
// home feeds, search suggestions, app configuration and non-ad navigation.
function include(g, ids) {
  for (const n of ids) {
    let [pattern, action] = paths[n-1].split(" ");
    if (n===45) pattern=pattern.replace("(?:start|queryMaterialAdverts|home_launchConfig)","queryMaterialAdverts");
    if (n===66) pattern=pattern.replace("adsBlacklist|","");
    if ([11,12,15].includes(n)) pattern+="(?:[/?#]|$)";
    // Only the query-free Tieba endpoint is unambiguously a text endpoint.
    if (n===27) pattern=pattern.split("(?:")[0]+"$";
    if (n===53) pattern=pattern.replace("adunion|display|midas","adunion|midas");
    if (n===55) pattern+="(?:[?#]|$)";
    if (n===74) pattern=pattern.replace("[^/]+","[a-zA-Z0-9.-]+");
    // Resolve every retained HTTPS expression against the upstream host list.
    if (!pattern.startsWith("^http://")) {
      const hostPart = pattern.split("://")[1].split("/")[0].replace(/\(\?:$/, "");
      const match = new RegExp("^"+hostPart+"$");
      const hosts = [4,5,6,7].includes(n) ? ["*.amap.com"] :
        n===73 ? ["*.ximalaya.com"] : n===55 ? ["p*.meituan.net"] :
        allowed.filter(h=>match.test(h.replace("*","api")));
      assert(hosts.length, "missing MITM host for "+pattern);
      for (const h of hosts) g.hosts.add(h);
    }
    if (["reject","reject-img"].includes(action)) g["URL Rewrite"].push(pattern+" - reject");
    else {
      assert(["reject-200","reject-dict"].includes(action));
      g["Map Local"].push(pattern+" "+(action==="reject-200"?empty:dictionary));
    }
  }
}
include(sdk,[10,11,12,14,15,16]);
include(social,[3,19,27,29,30,31,34,35,39,40,56,66,67,68,69,70,71,73,74,76]);
include(shop,[17,18,20,22,24,25,26,45,46,47,50,51,53,55,58,59,60,61]);
include(travel,[4,5,6,7,33,62,63,64,65]);
function addScript(g,name,pattern,hosts) {
  for (const h of hosts) g.hosts.add(h);
  g.Script.push(name+" = type=http-response, pattern="+pattern+
    ", requires-body=true, timeout=5, script-path=https://raw.githubusercontent.com/faguomarry-ux/clash-modules/"+scriptRev+"/adblock/clean.js");
}
addScript(travel,"AMapAds",String.raw`^https://(?:[A-Za-z0-9-]+\.)+amap\.com/ws/(?:valueadded/alimama/splash_screen|promotion-web/resource)(?:[?#]|$)`,["*.amap.com"]);
addScript(social,"QidianAds",String.raw`^https://magev6\.if\.qidian\.com/argus/api/(?:v4/client/getsplashscreen|v1/bookshelf/getHoverAdv)(?:[?#]|$)`,["magev6.if.qidian.com"]);
addScript(social,"TiebaAds",String.raw`^https://(?:tiebac|c\.tieba)\.baidu\.com/tiebaads/commonbatch(?:[?#]|$)`,["tiebac.baidu.com","c.tieba.baidu.com"]);

// Incremental Hongguo variant, with no duplicate SDK/domain rules.
red.Rule=domains(hg).filter(h=>!base.includes(h)&&!sdk.hosts.has(h)).map(h=>"DOMAIN,"+h+",REJECT");
for (const h of ["ads3-normal-lf.zijieapi.com","ads5-normal-lf.zijieapi.com"]) {
  red.hosts.add(h);
  red.Rule.push("AND,((NETWORK,UDP),(DST-PORT,443),(DOMAIN,"+h+")),REJECT");
}
red["Map Local"].push(hg.find(x=>x.startsWith("^https://")).split(" ")[0]+" "+dictionary);

function emit(file,title,description,...groups) {
  const lines=["#!name=去广告 · "+title,"#!desc="+description,"#!author=faguomarry-ux",
    "#!homepage=https://github.com/faguomarry-ux/clash-modules/tree/main/adblock",
    "# SPDX-License-Identifier: GPL-3.0-only",
    "# Adapted 2026-12-12 from akiralereal/shadowrocket-toolkit "+rev,
    "# Sources and notices: https://github.com/faguomarry-ux/clash-modules/tree/main/adblock"];
  const hosts = [...new Set(groups.flatMap(g=>[...g.hosts]))].sort();
  for (const key of ["Rule","URL Rewrite","Map Local","Script"]) {
    const entries = groups.flatMap(g=>g[key]);
    if (entries.length) lines.push("","["+key+"]",...entries);
  }
  if (hosts.length) lines.push("","[MITM]","hostname = %APPEND% "+hosts.join(","));
  const out = path.join(__dirname,file+".sgmodule");
  const text = lines.join("\n")+"\n";
  if (process.argv.includes("--check")) assert.equal(fs.readFileSync(out,"utf8").replaceAll("\r",""),text);
  else fs.writeFileSync(out,text);
  console.log(file,hosts.length,"MITM entries");
}
emit("Lite","基础版","260 个精确域名，无需 HTTPS 解密。已安装合并版时不要重复添加。",lite);
emit("SDK","广告 SDK","广告竞价和广告素材请求。需要 HTTPS 解密。",sdk);
emit("Social","影音与社区","微博、贴吧、网易云音乐、小红书、起点等。需解密，含两个 JSON 脚本。",social);
emit("Shopping","购物与生活","淘宝、京东、顺丰、拼多多等。需要 HTTPS 解密。",shop);
emit("Travel","地图与出行","高德、百度地图、携程、去哪儿。需解密，含高德 JSON 脚本。",travel);
emit("AdBlock","通用合并版","已含基础、SDK、影音社区、购物生活、地图出行。需 HTTPS 解密，不含红果和 YouTube。",lite,sdk,social,shop,travel);
emit("Hongguo","红果短剧补充包（实验）","搭配通用合并版或基础版加 SDK。需要 HTTPS 解密，若黑屏或续播异常请先停用本包。",red);
