// SPDX-License-Identifier: GPL-3.0-only
const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const {execFileSync} = require("node:child_process");
process.chdir(__dirname);
const read = f=>fs.readFileSync(f,"utf8").replaceAll("\r","");
function parse(name) {
  const out = {rules:[],patterns:[],scripts:[],hosts:[]};
  let section;
  for (const line of read(name+".sgmodule").split("\n")) {
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("[")) {section=line;continue}
    assert.doesNotMatch(line,/extended-matching|reject-dict|reject-img|reject-200|PROTOCOL,/);
    switch(section) {
      case "[Rule]": out.rules.push(line);break;
      case "[Map Local]": case "[URL Rewrite]":
        assert.match(line,section==="[Map Local]"?/ data-type=text data="(?:\{\})?" status-code=200/ : / - reject$/);
        new RegExp(line.split(" ")[0]);
        out.patterns.push(line);break;
      case "[Script]": out.scripts.push(line);break;
      case "[MITM]":
        assert(line.startsWith("hostname = %APPEND% "));
        out.hosts.push(...line.split("%APPEND% ")[1].split(","));break;
      default: assert.fail(line);
    }
  }
  return out;
}
const all=parse("AdBlock"), hg=parse("Hongguo");
const parts=["Lite","SDK","Social","Shopping","Travel"].map(parse);
for (const k of Object.keys(all)) {
  assert.deepEqual([...all[k]].sort(), parts.flatMap(p=>p[k]).sort());
  assert.equal(new Set([...all[k],...hg[k]]).size,all[k].length+hg[k].length);
}
assert.deepEqual(Object.values(all).map(a=>a.length),[260,53,3,52]);
assert.deepEqual(Object.values(hg).map(a=>a.length),[7,1,0,2]);
assert.deepEqual(Object.values(parts[0]).map(a=>a.length),[260,0,0,0]);
for (const r of all.rules) assert.match(r,/^DOMAIN,[a-z0-9.-]+,REJECT$/);
for (const file of ["YouTube","VPN-Compat","VPN-RealIP","VPN-Carrier"]) {
  const text=read("../"+file+".sgmodule");
  for(const r of all.rules) assert(!text.includes(r.split(",")[1]),r);
}
const patterns=[...all.patterns,...hg.patterns].map(l=>new RegExp(l.split(" ")[0]));
const hosts=[...all.hosts,...hg.hosts].map(h=>new RegExp("^"+h.replaceAll(".","\\.").replaceAll("*",".*")+"$"));
function matches(url) {
  return patterns.some(p=>p.test(url)) && hosts.some(h=>h.test(new URL(url).hostname));
}
for(const u of ["api.weibo.cn/2/ad/preload","api.m.jd.com/client.action?functionId=queryMaterialAdverts",
  "edith.xiaohongshu.com/api/sns/v2/system_service/splash","ads5-normal-lf.zijieapi.com/ad",
  "api.amap.com/ws/aos/alimama/splash_screen","sdk.1rtb.net/sdk/req_ad?app=1",
  "homefront.qunar.com/front/splash/ad","interface3.music.163.com/eapi/ad/loading/get",
  "api.douban.com/v2/app_ads/splash","p1.meituan.net/bizad/123.jpg"]) assert(matches("https://"+u),u);
for(const u of ["api.m.jd.com/client.action?functionId=start","api.m.jd.com/client.action?functionId=order",
  "api.weibo.cn/2/statuses/home_timeline","api.amap.com/ws/map/route","api.douban.com.evil/v2/app_ads/splash",
  "tiebac.baidu.com/c/f/ad/getFeedAd?cmd=1","ads5-normal-lf.zijieapi.com.evil/ad",
  "edith.xiaohongshu.com/api/sns/v2/search/notes/recommend_info?q=1","www.youtube.com/watch?v=x"])
  assert(!patterns.some(p=>p.test("https://"+u)),u);
const src=read("clean.js");
const scripts=all.scripts.map(line=>{
  const rev=line.match(/clash-modules\/([a-f0-9]{40})\/adblock\/clean.js/)[1];
  assert.equal(execFileSync("git",["show",rev+":adblock/clean.js"],{encoding:"utf8"}),src);
  return new RegExp(line.match(/pattern=([^,]+)/)[1]);
});
function run(path,body,status=200) {
  const url="https://"+path;
  assert.equal(scripts.filter(p=>p.test(url)).length,1);
  assert(hosts.some(h=>h.test(new URL(url).hostname)));
  const results=[];
  vm.runInNewContext(src,{$request:{url},$response:{status,body},$done:x=>results.push(x)},{timeout:1000});
  assert.equal(results.length,1);
  return results[0].body;
}
for(const [p,b,expected] of [
  ["api.amap.com/ws/valueadded/alimama/splash_screen",{data:{ad:[1],keep:2}},{data:{ad:[],keep:2}}],
  ["api.amap.com/ws/promotion-web/resource",{data:{banner:[1],popup:[2],icon:[3]}},{data:{banner:[],popup:[],icon:[3]}}],
  ["magev6.if.qidian.com/argus/api/v4/client/getsplashscreen",{Data:{List:[1],EnableGDT:1}},{Data:{List:[],EnableGDT:0}}],
  ["magev6.if.qidian.com/argus/api/v1/bookshelf/getHoverAdv",{Data:{ItemList:[1]}},{Data:{ItemList:[]}}],
  ["c.tieba.baidu.com/tiebaads/commonbatch?adcmd=x",{error_code:0,res:{ad:[1],posts:[2]}},{error_code:0,res:{ad:[],posts:[2]}}]
]) {
  assert.deepEqual(JSON.parse(run(p,JSON.stringify(b))),expected);
  assert.equal(run(p,JSON.stringify(b),500),undefined);
  for (const v of [null,"{",new Uint8Array(2),"{}",JSON.stringify(expected)," ".repeat(2097153)])
    assert.equal(run(p,v),undefined);
}
console.log("AdBlock: merged/split parity, routing, URLs, pinned JS, JSON and pass-through checks passed");

const catalog=read("apps/README.md");
const subscriptions=[...catalog.matchAll(/https:\/\/raw\.githubusercontent\.com\/faguomarry-ux\/clash-modules\/main\/([^\s)]+\.sgmodule)/g)].map(m=>m[1]);
assert.equal(subscriptions.length,48);
assert.equal(new Set(subscriptions).size,48);
assert(subscriptions.includes("YouTube.sgmodule"));
const names=fs.readdirSync("apps").filter(x=>x.endsWith(".sgmodule"));
assert.equal(names.length,47);
const individual=[];
for(const name of names) {
  assert(subscriptions.includes("adblock/apps/"+name),name);
  const text=read("apps/"+name);
  assert.doesNotMatch(text,/youtube|googlevideo|\.sgmodule|skip-proxy/i);
  const app=parse("apps/"+name.slice(0,-9));
  assert(app.rules.length+app.patterns.length+app.scripts.length>0,name);
  assert.equal(app.hosts.length>0,app.scripts.length>0||app.patterns.some(p=>!p.startsWith("^http://")),name);
  for(const k of Object.keys(app)) for(const item of app[k]) {
    assert(all[k].includes(item)||hg[k].includes(item),name+" "+item);
  }
  if(name!=="Hongguo.sgmodule") individual.push(app);
}
const hong=parse("apps/Hongguo");
for(const k of Object.keys(hg)) for(const item of hg[k]) assert(hong[k].includes(item));
assert.equal(hong.rules.length,15);
assert.equal(hong.patterns.length,2);
for(const key of ["patterns","scripts"]) {
  const expected=all[key].filter(line=>!parts[1][key].includes(line));
  assert.deepEqual(individual.flatMap(app=>app[key]).sort(),expected.sort());
}
assert.deepEqual(parse("apps/Xiaohongshu").hosts,["*.xiaohongshu.com"]);
assert.deepEqual(parse("apps/AMap").hosts,["*.amap.com"]);
assert.deepEqual(parse("apps/Taobao").hosts,["acs.m.taobao.com","guide-acs.m.taobao.com"]);
console.log("48 standalone subscriptions verified");
