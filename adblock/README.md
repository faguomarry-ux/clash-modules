# 通用去广告模块

[← 仓库首页](../README.md) · [独立订阅清单](apps/README.md) · [HTTPS 解密](../README.md#https)

<a id="contents"></a>

## 目录

[选择安装方案](#options) · [解密范围与验证](#verify) · [适配取舍](#scope) · [来源、授权与复现](#build)

**优先按应用安装**，请查看 [48 个独立订阅](apps/README.md)。YouTube 使用原地址。红果独立版已自带相关 SDK 规则，不需要下表中的补充包。以下合并版和分包供希望批量启用的用户选择。

按 [Clash 官方模块文档](https://clash.md/zh/guide/modules)适配。点下表中的模块名称可查看原文，长按 **订阅** 复制 Raw 地址。打开 Clash 首页左上角配置名 → 配置中心 → 模块 → ⊕ → 链接。添加后重连并重新打开目标应用。

<a id="options"></a>

## 选一个安装方案

| 模块 | 订阅 | 处理范围 | HTTPS 解密 |
| --- | --- | --- | --- |
| [通用合并版](AdBlock.sgmodule) | [订阅](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/AdBlock.sgmodule) | 下列五个分包的并集 | 52 项 |
| [基础版](Lite.sgmodule) | [订阅](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Lite.sgmodule) | 260 个精确广告主机，包括微博、腾讯广告、部分穿山甲和 Google 广告主机 | 无需 |
| [广告 SDK](SDK.sgmodule) | [订阅](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/SDK.sgmodule) | 部分穿山甲、百度、腾讯、AnyThink 等广告请求 | 8 项 |
| [影音与社区](Social.sgmodule) | [订阅](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Social.sgmodule) | 微博、小红书、豆瓣、网易云音乐、AcFun、起点、贴吧、知乎、喜马拉雅、哔哩哔哩漫画等 | 21 项 |
| [购物与生活](Shopping.sgmodule) | [订阅](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Shopping.sgmodule) | 淘宝、京东、飞猪、大麦、顺丰、菜鸟、美团、肯德基、58、拼多多等 | 17 项 |
| [地图与出行](Travel.sgmodule) | [订阅](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Travel.sgmodule) | 高德、百度地图、去哪儿、携程 | 6 项 |
| [红果短剧补充包](Hongguo.sgmodule) | [订阅](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/Hongguo.sgmodule) | 实验版，另加 5 个精确域名、2 条 UDP 443 规则和 1 条空 JSON 映射 | 2 项 |

**合并版与五个分包不要叠加。** 如只想减少部分应用的开屏，先试基础版，再按需要加分包。已有 [YouTube](../YouTube.sgmodule) 和 VPN 兼容模块可独立开关。红果包已移除与基础版和 SDK 重叠的项，建议配合合并版或“基础版 + 广告 SDK”。不要同时启用上游同类模块。

这里列出的应用只覆盖部分广告接口。比如哔哩哔哩漫画的开屏规则不覆盖整个哔哩哔哩客户端。域名规则按主机生效，共享同一广告 SDK 的其他应用也可能受到影响，包括激励视频。

<a id="verify"></a>

## 解密范围与验证

[证书安装和信任步骤](../README.md#https)。在模块详情查看“网站”和“已跳过”。数字是主机列表条目数，通配符可覆盖多个子域名。影音与社区使用 `*.xiaohongshu.com` 和 `*.ximalaya.com`，地图与出行使用 `*.amap.com`，购物与生活包含 `p*.meituan.net`。对应主机上的非广告请求也会进入解密范围。若不接受该范围，选择基础版或仅开启需要的分包。

1. 先记录原来的开屏、登录和加载情况。首次导入确认域名规则、重写、本地映射、脚本是否被接受。合并版有三个响应脚本入口，均指向同一份[固定版本脚本](clean.js)，不主动联网或保存正文。
2. 完全退出并重新打开 App，比较开屏、首页和后续播放。检查高德路线规划、购物订单列表、社区正常帖子是否可用。无需购买或支付来验证。
3. 如果出现加载失败，先停用新增模块并重连。合并版用户可换为基础版，再逐个启用分包定位。红果出现转圈、黑屏或无法续播时，先关红果补充包。若仍有问题，也检查基础版和 SDK。
4. 订阅更新可长按模块选择“更新”。反馈误拦时提供版本、App 名称、主机和脱敏路径即可，避免上传带账户信息的完整日志。

<a id="scope"></a>

## 适配取舍

- 以 [akiralereal/shadowrocket-toolkit 固定快照](https://github.com/akiralereal/shadowrocket-toolkit/tree/f45de28fe932249503bf4d50a285884bc643ca94) 为输入。移除 `extended-matching`，保留精确域名。将部分 `reject-dict` 和 `reject-200` 转为本地空 JSON 和空文本，图片采用拒绝请求。各客户端对空响应的行为可能不同。
- 上游 78 条网址规则中保留 53 条并收窄部分匹配。舍弃当当通用初始化、直播吧整份配置、喜马拉雅首页、部分推荐和搜索等规则。京东只匹配指定广告函数，不拦截普通启动和订单请求。
- [clean.js](clean.js) 仅修改高德、起点、贴吧的指定 JSON 广告字段。非 200、不可解析、超出长度上限或结构不匹配时放行。不移植会调整其他界面、账号权益或依赖未确认二进制支持的脚本。
- 红果选择上游 loading 实验方案并去重。微博开屏包含在通用规则内，上游独立微博模块已停用。Spotify 原脚本还修改账户权益，未引入。YouTube 沿用本仓库实现。
- 只完成本地检查，未在 iPhone 上验证广告命中率、证书兼容性或红果续播。

[↑ 返回目录](#contents)

<a id="build"></a>

## 来源、授权与复现

本目录的适配规则和代码使用 [GPL-3.0-only](licenses/GPL-3.0.txt)，修改日期 2026-12-12。上游作者 Akira Le，原始归属见[第三方说明](https://github.com/akiralereal/shadowrocket-toolkit/blob/f45de28fe932249503bf4d50a285884bc643ca94/third_party/NOTICE.md)。本目录授权不改变仓库其他模块的归属。

- 域名规则包括 [TG-Twilight/AWAvenue-Ads-Rule](https://github.com/TG-Twilight/AWAvenue-Ads-Rule/tree/d77f249050b440989cc9a640eabdb18573dc7c90) 的筛选内容。
- 红果部分域名来自 [hongguo-lite](https://github.com/k6nfmm7dbr-commits/hongguo-lite/tree/1a51ba09a6fdfb99ac763b8a3cf9eeaa412c1231)，保留 [MIT 许可](licenses/hongguo-lite-LICENSE.txt)。
- 字段处理参考 [ofwh/Profiles](https://github.com/ofwh/Profiles/tree/1fbd9181bd2b743aeec239b6f661febdca31b320) 和 [app2smile/rules](https://github.com/app2smile/rules/tree/df6366a7024e0b3f0aa3510c5b791eea6f3cba89)，保留 [ofwh 许可](licenses/ofwh-profiles-LICENSE.md)及 [app2smile 许可](licenses/app2smile-LICENSE.md)。

从本仓库根目录运行。需要 Git 和 Node.js，测试固定脚本时需要包含该脚本提交的 Git 历史。

```sh
git clone https://github.com/akiralereal/shadowrocket-toolkit.git ../shadowrocket-toolkit
node adblock/build.cjs ../shadowrocket-toolkit --check
node adblock/test.cjs
```

去掉 `--check` 会重新生成本目录的七个模块，并按 [apps.cjs](apps.cjs) 和红果规则生成 47 个独立模块及订阅目录。YouTube 单独维护。更新快照前先审核上游网址规则的顺序，生成器按固定快照的行序挑选规则。修改脚本后先提交脚本，再更新生成器中的 `scriptRev` 并重新生成。
