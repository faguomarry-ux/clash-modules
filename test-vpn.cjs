// Static checks only. This does not emulate Clash's General settings parser.
const fs = require("node:fs");
const assert = require("node:assert/strict");
const read = file => fs.readFileSync(file, "utf8").replace(/\r/g, "");
const docs = read("README.md");
const carrier = ["id6.me", "open.e.189.cn", "easy-login.10099.com.cn"];
const basic = ["www.baidu.com","www.163.com","gate.lagou.com","www.shanbay.com",
  "wxh.wo.cn","id6.me","yunbusiness.ccb.com","www.abchina.com.cn",
  "login-service.mobile-bank.psbc.com","mobile-bank.psbc.com"];

function render(name, overrides = {}) {
  const file = "VPN-" + name + ".sgmodule";
  assert(docs.includes("https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/" + file));
  const text = read(file);
  const args = text.match(/^#!arguments=(.+)$/m);
  const values = args ? Object.fromEntries(args[1].split(",").map(pair => pair.split(":"))) : {};
  const result = text.replace(/\{\{\{([^}]+)\}\}\}/g, (_, key) => {
    assert(Object.hasOwn(values,key));
    return overrides[key] ?? values[key];
  });
  return result.split("\n").map(x=>x.trim()).filter(x=>x && !x.startsWith("#"));
}

function check(name, key, hosts, overrides) {
  const lines = render(name, overrides);
  assert.equal(lines.length,2);
  assert.equal(lines[0],"[General]");
  const prefix = key + " = %APPEND% ";
  assert(lines[1].startsWith(prefix));
  assert.deepEqual(lines[1].slice(prefix.length).split(",").sort(), [...hosts].sort());
  assert.equal(new Set(hosts).size,hosts.length);
}
check("Compat","skip-proxy",basic);
check("RealIP","always-real-ip",carrier);
check("Compat","skip-proxy",[...basic,"api.example.com"],{补充主机:"www.163.com,api.example.com"});
check("RealIP","always-real-ip",[...carrier,"*-update.xoyocdn.com"],
  {补充主机:"easy-login.10099.com.cn,*-update.xoyocdn.com"});
assert.deepEqual(render("Carrier"),["[Rule]",...carrier.map(domain=>"DOMAIN,"+domain+",DIRECT")]);
console.log("VPN module defaults, custom lists, DIRECT scope and README URLs passed");
