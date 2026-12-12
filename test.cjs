const fs = require("node:fs"), vm = require("node:vm"), assert = require("node:assert/strict");
const script = new vm.Script(fs.readFileSync("scripts/youtube.js","utf8"));
const moduleText = fs.readFileSync("YouTube.sgmodule","utf8");
const patterns = [...moduleText.matchAll(/pattern=([^,]+)/g)].map(m=>new RegExp(m[1]));
const deny = moduleText.split(/\r?\n/).filter(l=>l.endsWith(" - reject")).map(l=>new RegExp(l.split(" ")[0]));
for (const path of ["www.youtube.com/pagead/a","s.youtube.com/api/stats/qoe?a=2&adcontext=1","r1.googlevideo.com/test?a=1&oad=1","www.youtube.com/api/stats/ads"])
  assert(deny.some(r=>r.test("https://"+path)));
for (const path of ["r1.googlevideo.com/videoplayback?a=2&oad=1","r1.googlevideo.com/initplayback?oad=1","s.youtube.com/api/stats/qoe?x=1","www.youtube.com/watch?v=x","www.youtube.com.evil/pagead/"])
  assert(!deny.some(r=>r.test("https://"+path)));
let count=0;
function run(endpoint,body,status=200) {
  const host = typeof body==="string" ? "m.youtube.com" : "youtubei.googleapis.com";
  const url = "https://"+host+"/youtubei/v1/"+endpoint+"?key=test";
  assert.equal(patterns.filter(r=>r.test(url)).length,1);
  const results=[];
  script.runInNewContext({Uint8Array,ArrayBuffer,$request:{url},$response:{body,status},$done:x=>results.push(x)});
  assert.equal(results.length,1);
  count++;
  return results[0].body;
}
const v = n => n<128 ? [n] : [(n&127)|128,...v(Math.floor(n/128))];
const f = (n,b) => [...v(n*8+2),...v(b.length),...b];
const nest = (path,b) => path.reduceRight((x,n)=>f(n,x),b);
const keep = [8,1,...f(23,Array(128).fill(1)),29,1,2,3,4];
const player = [...f(7,[0]),...keep,...f(68,[])];
assert.deepEqual([...run("player",Uint8Array.from(player))],keep);
assert.deepEqual([...new Uint8Array(run("get_watch",Uint8Array.from(nest([1,2],player)).buffer))],nest([1,2],keep));
for(const [name,path] of [["browse",[9,58173949,1,58174010,4,49399797,1,50195462]],["search",[7,50195462]],["next",[8,49399797,1,50195462]]]){
  const ad = f(1,Buffer.from("inline_injection_entrypoint_layout.eml"));
  const good = f(1,keep);
  assert.deepEqual([...run(name,Uint8Array.from(nest(path,[...good,...ad])))],nest(path,good));
}
const reel = flag=>nest([2,1,139608561,16],[8,flag]);
assert.deepEqual([...run("reel/reel_watch_sequence",Uint8Array.from([...reel(1),...reel(0)]))],reel(0));
assert.deepEqual(JSON.parse(run("player",'{"adPlacements":[1],"contents":[{"adSlotRenderer":{}},{"videoId":"ok"}]}')), {contents:[{videoId:"ok"}]});
for(const x of [null,"{bad","abc","{}",Uint8Array.from(keep),Uint8Array.of(58,0,10,255),Uint8Array.of(58,0,9),new Uint8Array(4200000)])
  assert.equal(run("player",x),undefined);
assert.equal(run("player",Uint8Array.from(player),500),undefined);
console.log(count+" response cases and URL checks passed");

// Check pinned script URLs and the exact request selector used by Clash.
const getGit = require("node:child_process").execFileSync;
const pins = [...moduleText.matchAll(/script-path=https:\/\/raw\.githubusercontent\.com\/faguomarry-ux\/clash-modules\/([a-f0-9]{40})\/(scripts\/[\w-]+\.js)/g)];
assert.equal(pins.length,5);
for (const [,rev,file] of pins) assert.equal(getGit("git",["show",rev+":"+file],{encoding:"utf8"}),fs.readFileSync(file,"utf8").replaceAll("\r",""));
const initLine = moduleText.split(/\r?\n/).find(l=>l.startsWith("YouTubeInit = type=http-request"));
const initPattern = new RegExp(initLine.match(/pattern=([^,]+)/)[1]);
assert(initLine.includes("requires-body=true") && initLine.includes("binary-body-mode=true"));
const init = new vm.Script(fs.readFileSync("scripts/youtube-init.js","utf8"));
const prefix="https://rr1---sn-test.googlevideo.com";
function start(url,mode="on",log="debug") {
  const calls=[],logs=[];
  const arg=initLine.split("argument=")[1].replace("{{{播放回退}}}",mode).replace("{{{日志}}}",log);
  init.runInNewContext({$argument:arg,$request:{url},console:{log:x=>logs.push(x)},$done:x=>calls.push(x)});
  assert.equal(calls.length,1);
  assert.equal(logs.length,log==="debug" && initPattern.test(url)?1:0);
  assert(!logs.join("").includes("private"));
  return calls[0];
}
for(const path of ["/initplayback?ack=1","/initplayback?x=private&ack=1&n=3",":443/initplayback/?ack",
  "/initplayback/v2?x=private&ack_token=1","/initplayback?x=1&acknowledge=1"]){
  const url=prefix+path;
  assert(initPattern.test(url));
  const patch=start(url);
  assert.equal(patch.response.status,200);
  assert.equal(patch.response.body,"");
  assert.equal(patch.url,undefined);
  assert.equal(Object.keys(start(url,"off","off")).length,0);
}
for(const path of ["/videoplayback?ack=1","/dclk_video_ads?ack=1",".evil/initplayback?ack=1","/initplaybackExtra?ack=1"]){
  assert(!initPattern.test(prefix+path));
  assert.equal(Object.keys(start(prefix+path)).length,0);
}
for(const path of ["/initplayback?foo=ack","/initplayback?tracking=1","/initplayback?oad=1",
  "/initplayback?url=https://example.com/?ack=1","/initplayback?x=1#x&ack=1"]){
  assert(initPattern.test(prefix+path));
  assert.equal(Object.keys(start(prefix+path)).length,0);
}
const tracking=[...f(1,[8,1]),...f(18,[8,2])];
const withAds=[...player,...f(9,tracking)];
const withoutAds=[...keep,...f(9,f(1,[8,1]))];
for (const [ep,path] of [["player",[]],["get_watch",[1,2]]]) {
  const input=nest(path,withAds),expected=nest(path,withoutAds);
  for(const [key,body] of [["body",input],["bodyBytes",Uint8Array.from(input).buffer],["body",Buffer.from([99,...input,99]).subarray(1,-1)]]) {
    const calls=[],logs=[];
    const url="https://youtubei.googleapis.com:443/youtubei/v1/"+ep+"?key=private";
    assert.equal(patterns.filter(p=>p.test(url)).length,1);
    script.runInNewContext({$argument:"debug",console:{log:x=>logs.push(x)},$request:{url},
      $response:{[key]:body,statusCode:200},$done:x=>calls.push(x)});
    assert.equal(calls.length,1);
    assert.deepEqual([...new Uint8Array(calls[0][key])],expected);
    assert.match(logs[0],/已过滤 3$/);
    assert(!logs[0].includes("private"));
  }
}
const bytes=Buffer.from('{"adPlacements":[1],"videoDetails":{"title":"保留"}}');
const calls=[];
script.runInNewContext({TextDecoder,TextEncoder,$request:{url:"https://youtubei.googleapis.com/youtubei/v1/player"},
  $response:{body:bytes},$done:x=>calls.push(x)});
assert.deepEqual(JSON.parse(Buffer.from(calls[0].body).toString()),{videoDetails:{title:"保留"}});
console.log("Playback bootstrap, bypass, pin, metadata, binary and debug checks passed");
const records=new Map();
const $persistentStore={read:k=>records.get(k),write:(v,k)=>records.set(k,v)};
const panel=new vm.Script(fs.readFileSync("scripts/youtube-panel.js","utf8"));
function invoke(code,opts) {
  const results=[];
  code.runInNewContext({$persistentStore,$argument:"debug",console:{log(){}},...opts,$done:x=>results.push(x)});
  assert.equal(results.length,1);
  return results[0];
}
assert.match(invoke(panel,{}).content,/未记录/);
invoke(init,{$argument:"on|debug",$request:{url:prefix+"/initplayback?x=private&ack=1"}});
assert.match(invoke(panel,{}).content,/body skipped/);
for(const ep of ["player","get_watch","browse"]) {
  invoke(script,{$request:{url:"https://youtubei.googleapis.com/youtubei/v1/"+ep+"?key=private"},
    $response:{body:ep==="player"?Uint8Array.from(player):"private"}});
}
const info=invoke(panel,{}).content;
for(const needle of ["请求回退","已过滤","非 JSON 文本"]) assert(info.includes(needle));
assert.equal(records.size,3);
assert(!JSON.stringify([...records]).includes("private"));
records.set("faguomarry.yt21.init",JSON.stringify([Date.now()-310000,"旧状态"]));
assert(!invoke(panel,{}).content.includes("旧状态"));
invoke(panel,{$argument:"off"});
assert([...records.values()].every(x=>x===""));
console.log("Diagnostic panel, redaction, expiry and reset passed");

// A decoded get_watch body can exceed the host's default limit even when
// the compressed transfer is small. Test the module selector AND the JS guard.
const zlib=require("node:zlib");
const handlers=moduleText.split(/\r?\n/).filter(l=>l.includes("type=http-response"));
const mib=1024*1024;
const field=(n,b)=>Buffer.concat([Buffer.from([...v(n*8+2),...v(b.length)]),b]);
for(const ep of ["player","get_watch"]) {
  const url="https://youtubei.googleapis.com/youtubei/v1/"+ep+"?test=1";
  const selected=handlers.filter(line=>new RegExp(line.match(/pattern=([^,]+)/)[1]).test(url));
  assert.equal(selected.length,1);
  assert.match(selected[0],/^YouTubePlayback = /);
  const cap=Number(selected[0].match(/max-size=(\d+)/)[1]);
  assert.equal(cap,8*mib);
  const wrap=b=>ep==="player"?b:field(1,field(2,b));
  for(const size of [mib+100,4*mib+100,8*mib+100]) {
    const metadata=field(23,Buffer.alloc(size,97));
    const original=wrap(Buffer.concat([metadata,Buffer.from(withAds)]));
    const wire=zlib.gzipSync(original);
    const decoded=zlib.gunzipSync(wire);
    assert(wire.length<mib && decoded.length>mib);
    const got=run(ep,decoded);
    if(decoded.length>cap) assert.equal(got,undefined);
    else assert(Buffer.from(got).equals(wrap(Buffer.concat([metadata,Buffer.from(withoutAds)]))));
  }
}
assert.equal(handlers.filter(l=>l.includes("max-size=")).length,1);
console.log("Compressed player/get_watch fixtures above 1 and 4 MiB filtered, above 8 MiB passed through");
