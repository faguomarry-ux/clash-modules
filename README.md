# Clash iPhone 模块指南

适用于 **Clash iOS 1.0.13 及以上版本**。每个应用都可以单独订阅。已有 YouTube 模块的用户可继续使用原地址。

**[48 个独立订阅](adblock/apps/README.md)** · [YouTube 安装](#install) · [通用去广告](#bundles) · [VPN 兼容](#vpn)

<a id="contents"></a>

## 目录

| 主题 | 章节 |
| --- | --- |
| 选择模块 | [01 独立订阅](#apps) · [02 通用合并版与分包](#bundles) · [03 VPN 提示优化](#vpn) |
| 安装与排查 | [04 HTTPS 解密与证书](#https) · [05 验证与排错](#check) |
| 开发教程 | [06 自己写模块](#write) · [07 发布到 GitHub](#publish) |
| 仓库说明 | [08 文件结构与测试](#repo) · [09 参考与致谢](#credits) |

<a id="apps"></a>

## 01 · 独立订阅与安装

### 按应用查找

| 分类 | 应用示例 |
| --- | --- |
| [视频](adblock/apps/README.md#video) | YouTube、红果短剧 |
| [影音与社区](adblock/apps/README.md#social) | 微博、小红书、网易云音乐、起点读书 |
| [购物与生活](adblock/apps/README.md#shopping) | 淘宝、京东、美团、顺丰速运 |
| [地图与出行](adblock/apps/README.md#travel) | 高德地图、百度地图、携程、飞猪 |
| [仅域名拦截](adblock/apps/README.md#domains) | 铁路 12306、优酷、酷狗音乐、TikTok |

在[完整清单](adblock/apps/README.md)中长按“复制链接”获取订阅地址。每个独立模块都能单独使用，无需安装其他分包。

若从合并版切换到独立版，先停用规则重叠的合并版、基础版、分类包和红果补充包。域名规则也可能影响访问相同主机的其他应用。VPN 兼容模块仍可独立使用。

<a id="install"></a>

### 在 iPhone 上安装，以 YouTube 为例

App 和网页版共用一个订阅，Clash 会自动加载对应脚本。其他应用也可以按相同步骤添加，只需换用各自的订阅地址。

复制下面的 **Raw 文件地址**，不要复制 GitHub 仓库首页地址。

```text
https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/YouTube.sgmodule
```

1. 打开 Clash，点首页左上角的**当前配置名**，进入**配置中心**。在配置列表下方点**模块**。
2. 先停用其他会改写 YouTube 的模块，避免多个脚本处理同一个响应。
3. 点右上角 **⊕ → 链接**，粘贴地址，点**添加**。从链接添加后，长按模块即可更新。
4. 点模块右侧的 **ⓘ**，确认开关已打开。YouTube 2.2 包含 `YouTubeInit`、`YouTubePlayback`、`YouTubeApp`、`YouTubeWeb` 和诊断面板 `YouTubePanel`。已有订阅请长按模块选择“更新”，无需重装证书。
5. 如果证书已显示“已就绪”且 HTTPS 解密已打开，直接[验证效果](#check)。首次使用请先[设置 HTTPS 解密](#https)。仅域名拦截的模块无需证书。

> 模块对所有配置生效。切换节点或配置后，原来的模块仍会运行。只想暂停过滤时，关闭这个模块即可。

<details>
<summary>YouTube 过滤范围、性能影响与兼容性</summary>

- 限制指定 YouTube 和 Google Video 域名的 UDP 443，促使客户端回退到 TCP。可能影响首帧速度。
- 对部分广告上报及带 oad 参数的辅助请求返回拒绝。保留 videoplayback 和 dclk_video_ads 的原始链接，不改签名参数。
- [播放初始化脚本](scripts/youtube-init.js)检查 Google Video 的 initplayback 请求。遇到参数名以 ack 开头的请求时默认返回本地空响应，尝试让客户端改走可过滤的 player 或 get_watch 请求。该回退由 YouTube 客户端决定。脚本不保存密钥、不转发播放请求。把“播放回退”改成 `off` 可单独停用。
- 2.2 将 App 的 `get_watch` 和 `player` 请求单独交给 `YouTubePlayback`，通过 `max-size=8388608` 申请 8 MiB 的正文上限。其他请求不扩大缓冲范围。恢复排除 `redirector*.googlevideo.com`，其余 Google Video 子域名仍在解密范围内。
- 尝试删除 player 与 get_watch 中的广告位，按已知标识过滤部分首页、搜索和相关推荐卡片，按 isAd 标记过滤 Shorts 广告。网页版只处理匹配的 API 响应，不修改初始 HTML。
- 解密范围见模块末尾的 MITM 段。脚本在本机运行，不主动联网，不保存观看记录，不将播放请求转发给第三方。保留上传和 Shorts 入口。

[响应脚本](scripts/youtube.js) 支持 `Uint8Array`、`ArrayBuffer` 和 JSON 文本。脚本对 player 和 get_watch 的二进制上限为 8 MiB，其他接口为 4 MiB，文本按相同数值的 UTF-16 代码单元计。Clash 可能在脚本执行前施加更低的限制，文档未明确保证 `max-size` 和 `binary-body-mode` 的兼容性。服务端拼接广告、缓存、接口变化和地区差异都可能导致漏拦。

在仓库根目录运行 `node test.cjs` 可检查合成响应、异常放行与网址匹配。尚未经过 iPhone 真机验证。

</details>

[↑ 返回目录](#contents)

<a id="bundles"></a>

## 02 · 通用合并版与分包

**已经开启 HTTPS 解密**，希望一次安装，可直接复制通用合并版地址。

```text
https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/AdBlock.sgmodule
```

**只要域名拦截**，或先观察对常用 App 的影响，选基础版。它无需证书或脚本。

```text
https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Lite.sgmodule
```

在 **Clash → 配置中心 → 模块 → ⊕ → 链接** 中粘贴地址。合并版与基础版二选一。合并版含 260 条精确域名、53 条网址规则和 3 个 JSON 脚本入口，涉及 52 项解密主机设置（含通配符）。不会自动安装到手机。

| 安装方式 | 组合 |
| --- | --- |
| 一次安装 | [通用合并版](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/AdBlock.sgmodule) |
| 按需组合 | [基础版](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Lite.sgmodule) 加任意 [广告 SDK](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/SDK.sgmodule)、[影音与社区](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Social.sgmodule)、[购物与生活](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Shopping.sgmodule)、[地图与出行](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Travel.sgmodule) |
| 红果短剧 | 在合并版或“基础版 + 广告 SDK”上另加[红果补充包](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Hongguo.sgmodule)，实验功能 |
| YouTube | 继续使用原来的 [YouTube 模块](YouTube.sgmodule)，不包含在合并版内 |

[查看应用清单、解密范围、误拦排查与来源](adblock/README.md)

[↑ 返回目录](#contents)

<a id="vpn"></a>

## 03 · VPN 提示优化

**先单独试用基础版。** 这组模块用于排查系统代理设置、Fake IP 或网络出口导致的兼容性提示。无需安装证书，也不会改变 iOS 的 VPN 状态。如果应用明确要求关闭 VPN，请按应用要求操作。此时只换节点或改 DNS 通常解决不了问题。

| 何时使用 | 下载链接（长按复制链接） | 改动 |
| --- | --- | --- |
| 开启 Clash 后部分应用提示使用代理 | [应用兼容](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/VPN-Compat.sgmodule) | 请求追加 10 个主机的系统代理例外，保留原有路由选择 |
| 使用 Fake IP 后登录异常 | [真实 IP](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/VPN-RealIP.sgmodule) | 请求对 3 个登录主机返回真实解析结果，不强制直连 |
| 运营商一键登录仍失败，且允许直连 | [运营商登录直连](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/VPN-Carrier.sgmodule) | 用精确的 `DOMAIN` 规则将 3 个主机指定为 `DIRECT`，会暴露当前网络出口 IP |

**基础版订阅地址**

```text
https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/VPN-Compat.sgmodule
```

### 在 iPhone 上验证

1. 先停用同类模块，保持节点、网络和测试应用不变，记录原来的提示。不要同时导入三个模块。
2. 打开 **Clash → 首页左上角配置名 → 配置中心 → 模块 → ⊕ → 链接**，粘贴基础版地址并添加。
3. 点 **ⓘ → 常规** 和 **已跳过**，检查 `skip-proxy` 是否被接受。检查原来的例外是否保留，以及是否出现未展开的模板或字面量 `%APPEND%`。若列表异常，停用该模块。Clash 对常规设置只提供部分兼容，应用自身设置优先。
4. 重连 Clash，完全退出目标应用后再打开。对比原提示、登录及页面加载。问题解决就无需添加其他模块。若无改善，关闭无效项，再按上表一次测试一个选项。
5. 运营商登录请在对应 SIM 卡的蜂窝数据网络上测试。启用直连版后，在“活动 → 连接”里核对主机和实际出口。直连不会替你从 Wi-Fi 切到蜂窝数据。若公司网络要求统一代理，请勿使用直连版。
6. 回退时关闭本组模块并重连。模块对所有配置生效，切换配置不会自动关闭它们。若还手动改过 DNS，需另行恢复原配置。

### 主机范围与自定义

| 用途（据上游记录，可能随版本变化） | 主机 |
| --- | --- |
| 多个应用使用的通用站点、交管相关 | `www.baidu.com`、`www.163.com` |
| 拉勾、扇贝、沃小号 | `gate.lagou.com`、`www.shanbay.com`、`wxh.wo.cn` |
| 建行生活、农行、邮储 | `yunbusiness.ccb.com`、`www.abchina.com.cn`、`login-service.mobile-bank.psbc.com`、`mobile-bank.psbc.com` |
| 基础版及两个可选版共有 | `id6.me` |
| 两个可选版另外包含 | `open.e.189.cn`、`easy-login.10099.com.cn` |

- **按主机生效。** 所有访问同一主机的应用都会受到影响。基础版没有强制直连规则。跳过系统代理后，连接仍可能由隧道接管。真实 IP 仅涉及 DNS 结果，也不决定出口。
- **自定义。** 在基础版详情的“设置”里编辑“通用主机”或“补充主机”。比如把后者改为 `www.163.com,api.example.com`，再用自己的主机替换示例值。只填主机名，避免空条目与宽泛通配符。若要删减固定项，复制[模块原文](VPN-Compat.sgmodule)到“手动”，修改列表并停用原版。手动副本不会跟随链接更新。
- **保守默认值。** 没有加入上游注释中出现的 Google 域名，没有拒绝银行接口，也没有改写 HTTPS、替换 DNS 服务器或加载远程脚本。游戏更新通配符 `*-update.xoyocdn.com` 默认关闭，需要时可在真实 IP 版“补充主机”原值后追加英文逗号及该项，随后检查客户端是否接受。

### 如果真实 IP 选项被跳过

[Clash 模块文档](https://clash.md/zh/guide/modules)未明确保证 `always-real-ip` 或常规段的 `%APPEND%` 可用。请以设备的“常规”和“已跳过”为准。若只需真实 DNS，且当前配置允许编辑，可按[官方 DNS 文档](https://clash.md/zh/guide/config/dns)检查以下条件。

- `enhanced-mode: redir-host` 已使用真实解析结果，可省略此项。
- 仅当 `enhanced-mode: fake-ip` 且 `fake-ip-filter-mode: blacklist` 时，将下面三条**合并到现有** `dns.fake-ip-filter` 列表。先备份，不要重复创建 `dns` 键或覆盖已有条目。以下为配置文件 YAML，不能粘贴进模块页。
- 如果是 `whitelist`，命中的域名才使用 Fake IP。不要照抄下面的列表，也不要为此切换整个过滤模式。

```yaml
dns:
  fake-ip-filter:
    - 'id6.me'
    - 'open.e.189.cn'
    - 'easy-login.10099.com.cn'
```

参考 [mieqq 的跳过代理与真实 IP 列表](https://raw.githubusercontent.com/mieqq/mieqq/master/skip-proxy-lists.sgmodule) 和 [LOWERTOP 的参数化模块](https://raw.githubusercontent.com/LOWERTOP/Shadowrocket-First/main/VPNdetected.sgmodule)。本仓库用 `node test-vpn.cjs` 检查配置范围和参数示例，尚未验证 iPhone 上的实际提示变化。

[↑ 返回目录](#contents)

<a id="https"></a>

## 04 · HTTPS 解密与证书

普通域名规则只需知道连接的目标。要读取 HTTPS 请求的路径或修改加密响应的正文，Clash 还需要在本机隧道内解密对应网站的流量。证书由 Clash 在本机生成，本仓库不提供证书或私钥。

### 第一步 · 下载并安装描述文件

1. 确保需要解密的模块（如 YouTube）已开启。开启的模块中有需要解密的网站时，Clash 才会在证书未就绪时显示安装入口。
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

[↑ 返回目录](#contents)

<a id="check"></a>

## 05 · 验证与排错

### 先用 Safari 检查 HTTPS 解密

如果想确认脚本确实能读写 HTTPS 正文，可按[安装步骤](#install)中的“链接”方式临时导入本仓库的练习模块。

```text
https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/examples/status.sgmodule
```

保持 Clash 已连接，用 Safari 打开 [Clash 官方测试页](https://clash.md/modules/examples/try)。页面原本显示“还没有被模块改写”，启用练习模块后应显示 **我的模块已生效**。在模块详情的设置中将“语言”改为 `en`，刷新后应显示 **Module active**。

这个测试只验证该页面的文本改写。**测试完请删除练习模块**，它会将整个 `clash.md` 主机加入解密范围，即使脚本只匹配测试页。

### YouTube 片头广告排查

以下针对正片前带倒计时或跳过按钮的广告。创作者直接录进视频的口播不在此范围内。

**先查正文上限。** 如果 Clash 全局日志出现 `body skipped`、`get_watch` 和 `1048576-byte limit`，说明解压后的响应在进入脚本前被跳过。即使初始化已经返回 200，广告字段也可能原样送入播放器。更新后，查看是否出现 `YouTubePlayback` 的执行记录。若仍报告 1048576，请检查模块是否更新、参数是否在“已跳过”中。仅修改脚本内的上限无法解决客户端硬限制。

1. 长按原订阅更新，确认详情出现 **YouTube 2.2 · 播放诊断** 面板。“播放回退”填 `on`，开启 HTTPS 解密。检查“已跳过”中有无脚本或参数被忽略。
2. 将“日志”设为 `debug`。重连后彻底退出并重新打开 YouTube，选择一条未缓存的普通视频。出现片头广告时，回到 Clash 模块详情，点面板的刷新按钮。面板无需打开全局日志记录。
3. 面板显示近 5 分钟内每类请求最近一次的状态，可能来自不同视频或预加载。仅在 debug 模式下把状态和时间写入本机，刷新时清除过期项。测试后把日志改回 `off` 并刷新清空。若出现黑屏、缓冲或画中画异常，先将“播放回退”改为 `off`，重开应用对比。

| 日志片段 | 含义 |
| --- | --- |
| init 显示“请求回退” | 脚本尝试返回本地空响应。继续对照 player 或 get_watch 的时间和状态 |
| init 显示“无 ack，已放行” | 这次初始化请求不含匹配参数，未触发本地回退 |
| 近 5 分钟未记录 | 检查 debug 设置、是否连接、脚本下载和 HTTPS 解密。面板空白无法证明视频无广告 |
| `player` 或 `get_watch` 出现“已过滤” | 修改了该响应。数字是删掉的字段或条目数，不代表广告条数 |
| `已放行 非 JSON 文本` 或 `未知类型` | 检查客户端是否提供可处理的二进制正文，并查看“已跳过”中的具体原因 |
| `已放行 无匹配` | 这次响应没有命中已知字段，可能是正常无广告响应 |
| 只有初始化日志 | 先在全局日志搜索 body skipped，再检查回退、脚本下载和匹配情况 |

反馈时仅需 Clash、YouTube 版本和上述面板截图，请勿提供完整播放地址、请求正文或账号信息。

[Maasea 原版](https://github.com/Maasea/sgmodule/blob/65075cdb388fc5e3094afd7e7314c67b243f3525/YouTube.Enhance.sgmodule)与 iab0x00 版本引用相同的请求、响应脚本。上游还会从 config 和 log_event 更新密钥，匹配时将播放请求重定向至外部 Worker。本模块只实现本机回退及过滤，不提供外部处理路径。请勿叠加多个 YouTube 模块做对照。

### 其他常见问题

| 现象 | 如何判断和处理 |
| --- | --- |
| 找不到“安装证书” | 先看证书是否已经就绪，再检查是否启用了含 `[MITM]` 的模块 |
| Safari 测试页没有变化 | 确认练习模块开启，检查“网站”“脚本”和“已跳过”。关闭其他改写该页的示例，再刷新 |
| “已跳过”里出现内容 | 展开看具体原因。可能只是某个选项被忽略，也可能是整条脚本没有生效 |
| Safari 正常，YouTube 仍有广告 | 检查 App 脚本是否命中。文本测试通过无法证明二进制响应也能被处理 |
| 视频黑屏、卡顿或无法加载 | 先停用 YouTube 模块并重连，对比同一视频。若恢复正常，检查重复模块及版本，长按更新后再试 |

反馈时请注明 iOS、Clash 和 YouTube 版本、复现步骤及相关日志。请遮盖账号、Cookie、令牌、订阅链接和带签名的完整播放地址。

[↑ 返回目录](#contents)

<a id="write"></a>

## 06 · 自己写模块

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

先停用[验证与排错](#check)中的教学模块，避免两条规则同时改同一行。手动添加下面的模块，刷新[测试页](https://clash.md/modules/examples/try)，观察中文部分是否变为“正文规则已生效”。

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

下面是[验证与排错](#check)中的[完整模块](examples/status.sgmodule)。已通过链接安装过的读者可以直接对照源码，无需重复安装。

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

[↑ 返回目录](#contents)

<a id="publish"></a>

## 07 · 发布到 GitHub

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

[↑ 返回目录](#contents)

<a id="repo"></a>

## 08 · 文件结构与测试

| 路径 | 内容 |
| --- | --- |
| [YouTube.sgmodule](YouTube.sgmodule) · [scripts/](scripts/) | YouTube 独立模块及其响应脚本 |
| [adblock/apps/](adblock/apps/) | 其他 47 个独立模块与完整订阅目录 |
| [adblock/](adblock/) | 通用合并版、分类包、构建工具与上游许可证 |
| [VPN-Compat](VPN-Compat.sgmodule) · [VPN-RealIP](VPN-RealIP.sgmodule) · [VPN-Carrier](VPN-Carrier.sgmodule) | 代理例外、真实 IP 和运营商直连 |
| [examples/](examples/) | HTTPS 解密练习模块和示例脚本 |

在完整克隆的仓库根目录用 Node.js 运行以下检查。它们分别检查 YouTube 响应、VPN 配置和去广告订阅。实际效果仍需在 iPhone 上验证。

~~~sh
node test.cjs
node test-vpn.cjs
node adblock/test.cjs
~~~

维护独立订阅目录时请修改 [应用配置](adblock/apps.cjs) 或[生成器](adblock/build.cjs)，然后按[构建说明](adblock/README.md#build)重新生成。

[↑ 返回目录](#contents)

<a id="credits"></a>

## 09 · 参考与致谢

- [Clash 官方指南 · 模块与 HTTPS 解密](https://clash.md/zh/guide/modules) 与[官方测试页](https://clash.md/modules/examples/try)。
- [akiralereal / shadowrocket-toolkit](https://raw.githubusercontent.com/akiralereal/shadowrocket-toolkit/main/dist/youtube.module) 的 QUIC 限制、广告上报范围和[响应脚本中的字段定义](https://github.com/akiralereal/shadowrocket-toolkit/blob/0936bba72921a671409a162895147aba320c5c02/scripts/youtube-response.js)。
- [iab0x00 / ProxyRules](https://raw.githubusercontent.com/iab0x00/ProxyRules/main/Rewrite/YouTubeNoAd.sgmodule) 及其引用的 [Maasea / sgmodule](https://github.com/Maasea/sgmodule/tree/65075cdb388fc5e3094afd7e7314c67b243f3525/Script/Youtube) 的接口选择与 Protobuf 处理思路。这里独立实现了字段过滤，未引入上游请求脚本、密钥缓存或外部 Worker。
- [Clash 路由规则](https://clash.md/zh/guide/config/rules)
- [通用去广告规则、脚本来源和许可证](adblock/README.md#build)

[↑ 返回目录](#contents)
