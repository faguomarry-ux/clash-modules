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
