# Clash iPhone 模块与 HTTPS 解密指南

这里提供 [YouTube 去广告增强](YouTube.sgmodule) 和一个可动手修改的[教学模块](examples/status.sgmodule)。适用于 **Clash iOS 1.0.13 及以上版本**。以下菜单路径以 iPhone 为例。

[安装 YouTube 模块](#install) · [设置 HTTPS 解密](#https) · [验证与排错](#check) · [自己写模块](#write) · [发布到 GitHub](#publish)

<a id="install"></a>
## 1. 安装 YouTube 去广告增强

复制下面的 **Raw 文件地址**，不要复制 GitHub 仓库首页地址。

```text
https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/YouTube.sgmodule
```

1. 打开 Clash，点首页左上角的**当前配置名**，进入**配置中心**。在配置列表下方点**模块**。
2. 先停用其他会改写 YouTube 的模块，避免多个脚本处理同一个响应。
3. 点右上角 **⊕ → 链接**，粘贴地址，点**添加**。从链接添加后，长按模块即可更新。
4. 点模块右侧的 **ⓘ**，确认开关已打开。在“网站”中查看解密范围，在“脚本”中查找 `YouTubeApp` 和 `YouTubeWeb`。
5. 如果证书已显示“已就绪”且 HTTPS 解密已打开，直接[验证效果](#check)。首次使用请继续下一节。

> 模块对所有配置生效。切换节点或配置后，原来的模块仍会运行。只想暂停过滤时，关闭这个模块即可。

<a id="https"></a>
## 2. 在 iPhone 上设置 HTTPS 解密

普通域名规则只需知道连接的目标。要读取 HTTPS 请求的路径或修改加密响应的正文，Clash 还需要在本机隧道内解密对应网站的流量。证书由 Clash 在本机生成，本仓库不提供证书或私钥。

### 第一步 · 下载并安装描述文件

1. 确保上面的 YouTube 模块已开启。开启的模块中有需要解密的网站时，Clash 才会在证书未就绪时显示安装入口。
2. 在 **Clash → 配置中心 → 模块** 点**安装证书**，按系统提示允许下载描述文件。
3. 打开 iPhone **设置 → 通用 → VPN 与设备管理**，找到刚下载的 **Clash 模块证书**。
4. 核对名称和来源，按系统提示点**安装**。如系统要求，输入设备密码并确认安装。

### 第二步 · 单独开启证书信任

1. 回到 iPhone **设置 → 通用 → 关于本机**，向下找到**证书信任设置**。
2. 在根证书列表中找到 **Clash 模块证书**，打开对应开关并确认。
3. 回到 Clash 的**模块**页，检查以下三项。

- [ ] 模块已启用，且“网站”中包含目标域名。
- [ ] 证书状态为**已就绪**。
- [ ] 顶部的 **HTTPS 解密**总开关已打开。如果之前手动关闭过，请重新打开。

| Clash 显示的状态 | 下一步 |
| --- | --- |
| 未生成 | 启用需要解密的模块，点“安装证书”开始生成 |
| 未安装 | 在“VPN 与设备管理”中完成描述文件安装 |
| 未信任 | 在“关于本机 → 证书信任设置”中开启信任 |
| 已就绪 | 检查 HTTPS 解密总开关和具体模块的开关 |

**隐私与停用。** 只安装自己发起下载且来源可信的证书。模块脚本可以读取匹配的请求或响应，也可以主动联网。添加前请核对 `[MITM]` 和 `script-path`。不再使用解密时，关闭总开关，并在“证书信任设置”中关闭该证书的信任。如需彻底移除，可在“VPN 与设备管理”中选择对应描述文件并移除。关闭总开关会影响其他依赖解密的模块，普通分流规则仍可工作。

<a id="check"></a>
## 3. 验证与排错

### 先用 Safari 检查 HTTPS 解密

如果想确认脚本确实能读写 HTTPS 正文，可按第 1 节的“链接”方式临时导入本仓库的练习模块。

```text
https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/examples/status.sgmodule
```

保持 Clash 已连接，用 Safari 打开 [Clash 官方测试页](https://clash.md/modules/examples/try)。页面原本显示“还没有被模块改写”，启用练习模块后应显示 **我的模块已生效**。在模块详情的设置中将“语言”改为 `en`，刷新后应显示 **Module active**。

这个测试只验证该页面的文本改写。**测试完请删除练习模块**，它会将整个 `clash.md` 主机加入解密范围，即使脚本只匹配测试页。

### 再检查 YouTube

重连 Clash，完全退出后重新打开 YouTube。依次测试首页、搜索、普通视频、拖动进度和 Shorts。在模块详情的设置中将“日志”改为 `debug`，开启 Clash 日志记录，再播放新视频。排查完改回 `off`。

| 现象 | 如何判断和处理 |
| --- | --- |
| 找不到“安装证书” | 先看证书是否已经就绪，再检查是否启用了含 `[MITM]` 的模块 |
| Safari 测试页没有变化 | 确认练习模块开启，检查“网站”“脚本”和“已跳过”。关闭其他改写该页的示例，再刷新 |
| “已跳过”里出现内容 | 展开看具体原因。可能只是某个选项被忽略，也可能是整条脚本没有生效 |
| 出现“已过滤” | 脚本修改了当前响应。仍可能存在其他来源的广告 |
| 出现“已放行” | 没找到目标字段、格式不支持或响应超过处理上限等情况都会原样返回 |
| Safari 正常，YouTube 仍有广告 | 检查 App 脚本是否命中。文本测试通过无法证明二进制响应也能被处理 |
| 视频黑屏、卡顿或无法加载 | 先停用 YouTube 模块并重连，对比同一视频。若恢复正常，检查重复模块及版本，长按更新后再试 |

反馈时请注明 iOS、Clash 和 YouTube 版本、复现步骤及相关日志。请遮盖账号、Cookie、令牌、订阅链接和带签名的完整播放地址。

<a id="write"></a>
## 4. 自己写一个模块

模块是 UTF-8 纯文本。先在 **模块 → ⊕ → 手动** 中粘贴一个完整示例，点“添加”。手动创建的模块可在详情里点“编辑”。每次只改一项，再观察效果。

### 练习一 · 用一条域名规则验证模块加载

```ini
#!name=练习 · 示例域名直连
#!desc=仅让 example.com 走直连。

[Rule]
DOMAIN,example.com,DIRECT
```

这个例子无需解密。打开 [example.com](https://example.com/)，在 Clash 的“活动 → 连接”里查看该连接是否命中规则。`DOMAIN` 精确匹配主机，`DOMAIN-SUFFIX` 还会覆盖子域名。模块规则排在配置自身的规则之前，练习完成后关闭或删除它。

### 练习二 · 不写脚本也能改网页

先停用第 3 节的教学模块，避免两条规则同时改同一行。手动添加下面的模块，刷新[测试页](https://clash.md/modules/examples/try)，观察中文部分是否变为“正文规则已生效”。

```ini
#!name=练习 · 替换网页文字

[Body Rewrite]
http-response ^https://clash\.md/modules/examples/try(?:[?#]|$) 还没有被模块改写 正文规则已生效

[MITM]
hostname = %APPEND% clash.md
```

- `http-response` 表示在收到响应后替换文字。后面依次是网址正则、待匹配内容和替换内容。
- `^https://` 限定网址开头，`\.` 匹配域名中的点，`(?:[?#]|$)` 限定路径边界，避免误匹配 `try-other`。
- `%APPEND%` 将主机追加到已有解密范围。省略它会替换先前的主机列表。这里填主机名，不填协议和路径。
- 测试完成后删除此模块，再进行下一个练习。

### 练习三 · 给脚本添加可修改的设置

下面是第 3 节的[完整模块](examples/status.sgmodule)。已通过链接安装过的读者可以直接对照源码，无需重复安装。

```ini
#!name=练习 · 改写测试页
#!desc=只修改 Clash 官方测试页的状态文字。练习结束后请删除。
#!arguments=语言:zh
#!arguments-desc=填 zh 显示中文，填 en 显示英文。

[Script]
测试页 = type=http-response, pattern=^https://clash\.md/modules/examples/try(?:[?#]|$), requires-body=true, timeout=5, script-path=https://raw.githubusercontent.com/faguomarry-ux/clash-modules/62b201aad745938172e9e69704666e97f3745a1c/examples/status.js, argument={{{语言}}}

[MITM]
hostname = %APPEND% clash.md
```

`#!arguments` 定义设置项和默认值。用户修改“语言”后，`{{{语言}}}` 将设置值传给脚本的 `$argument`。`pattern` 决定哪些请求会触发脚本，`requires-body=true` 允许读取和修改正文，`timeout=5` 将单次执行限制为 5 秒。

[examples/status.js](examples/status.js) 的完整内容如下。

```js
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
```

脚本先检查正文类型，只替换状态段落中的文字。每条执行路径都调用一次 `$done`。`$done({})` 原样放行，`$done({ body: changed })` 返回修改后的正文。练习时可以改动两句固定文字，按下一节发布自己的脚本，并更新 `script-path`。

### 常用段落速查

| 段落 | 用途 | 何时使用 |
| --- | --- | --- |
| `[Rule]` | 按域名、端口或协议分流 | 整个域名需要直连或拒绝 |
| `[URL Rewrite]` | 重定向或拒绝特定网址 | 只处理某个路径，保留其他请求 |
| `[Header Rewrite]` | 修改请求头或响应头 | 调整特定接口的头字段 |
| `[Body Rewrite]` | 替换正文内容 | 字段固定，简单替换即可完成 |
| `[Map Local]` | 用预设内容直接回应请求 | 为自己的测试接口模拟响应 |
| `[Script]` | 执行 JavaScript | 需要解析 JSON、判断条件或操作多处字段 |
| `[MITM]` | 声明解密主机 | 对 HTTPS 路径、头或正文进行处理 |

<a id="publish"></a>
## 5. 把自己的模块发布到 GitHub

1. 在自己的仓库中用 **Add file → Create new file** 创建 `scripts/demo.js`，填入修改后的脚本并提交。只含规则的模块可以跳过脚本步骤。
2. 打开脚本文件，点 **Raw**，复制能直接显示 JavaScript 源码的 HTTPS 地址。若要固定版本，把地址中的分支名换成该次提交的完整 SHA，并重新打开确认。
3. 创建 `Demo.sgmodule`，写入模块内容。把 `script-path=` 后面的地址换成自己的脚本 Raw 地址。Clash 要求使用完整的 HTTP 或 HTTPS 地址，不能写相对路径或把 JavaScript 直接放进模块段落。
4. 提交模块，打开它的 **Raw** 页面。用未登录 GitHub 的浏览器确认两个链接都能访问，且返回的是文件正文。不要在公开仓库里放入证书、私钥、登录凭据或个人订阅。
5. 将**模块**的 Raw 地址粘贴到 Clash。后续发布新脚本时，先提交脚本，再更新模块里的固定版本地址，最后在 Clash 中长按模块选择“更新”。

以默认分支 `main` 为例，把下面的占位符换成实际值。

```text
https://raw.githubusercontent.com/<用户名>/<仓库名>/main/Demo.sgmodule
https://raw.githubusercontent.com/<用户名>/<仓库名>/<脚本提交SHA>/scripts/demo.js
```

## 6. YouTube 模块的处理范围与限制

- 限制指定 YouTube 和 Google Video 域名的 UDP 443，促使客户端回退到 TCP。可能影响首帧速度。
- 对部分广告上报及带 oad 参数的辅助请求返回拒绝。保留 videoplayback、initplayback 和 dclk_video_ads 的原始链接，不改签名参数。
- 尝试删除 player 与 get_watch 中的广告位，按已知标识过滤部分首页、搜索和相关推荐卡片，按 isAd 标记过滤 Shorts 广告。网页版只处理匹配的 API 响应，不修改初始 HTML。
- 解密范围见模块末尾的 MITM 段。脚本在本机运行，不主动联网，不保存观看记录，不将播放请求转发给第三方。保留上传和 Shorts 入口。

[响应脚本](scripts/youtube.js) 支持 `Uint8Array`、`ArrayBuffer` 和 JSON 文本。超过 4 MiB 的二进制或超过 4,194,304 个 UTF-16 代码单元的文本会直接放行。Clash 文档未明确保证 `binary-body-mode` 支持。服务端拼接广告、缓存、接口变化和地区差异都可能导致漏拦。

在仓库根目录运行 `node test.cjs` 可检查合成响应、异常放行与网址匹配。尚未经过 iPhone 真机验证。

## 参考与致谢

- [Clash 官方指南 · 模块与 HTTPS 解密](https://clash.md/zh/guide/modules) 与[官方测试页](https://clash.md/modules/examples/try)。
- [akiralereal / shadowrocket-toolkit](https://raw.githubusercontent.com/akiralereal/shadowrocket-toolkit/main/dist/youtube.module) 的 QUIC 限制、广告上报范围和[响应脚本中的字段定义](https://github.com/akiralereal/shadowrocket-toolkit/blob/0936bba72921a671409a162895147aba320c5c02/scripts/youtube-response.js)。
- [iab0x00 / ProxyRules](https://raw.githubusercontent.com/iab0x00/ProxyRules/main/Rewrite/YouTubeNoAd.sgmodule) 及其引用的 [Maasea / sgmodule](https://github.com/Maasea/sgmodule/tree/65075cdb388fc5e3094afd7e7314c67b243f3525/Script/Youtube) 的接口选择与 Protobuf 处理思路。这里独立实现了字段过滤，未引入上游请求脚本、密钥缓存或外部 Worker。
- [Clash 路由规则](https://clash.md/zh/guide/config/rules)
