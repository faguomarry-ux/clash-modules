# YouTube 去广告增强 · Clash iOS

[查看模块](YouTube.sgmodule) · [本地处理脚本](scripts/youtube.js) · [Clash 模块与 HTTPS 解密](https://clash.md/zh/guide/modules)

## iPhone 安装

适用于 Clash iOS 1.0.13 及以上版本。先关闭其他 YouTube 重写模块，避免重复处理。

1. 在 Clash 首页点左上角配置名 → 配置中心 → 模块 → 右上角 ⊕ → 链接。
2. 粘贴下方地址并点“添加”。确认模块开启、HTTPS 解密开启、证书显示“已就绪”。
3. 重连 Clash，完全退出后重新打开 YouTube。分别测试首页、普通视频、拖动进度和 Shorts。

```text
https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/YouTube.sgmodule
```

模块对所有配置生效。长按模块选择“更新”可获取新版。脚本链接固定到 Git 提交，随模块版本更新。

## 处理范围

- 限制指定 YouTube 和 Google Video 域名的 UDP 443，促使客户端回退到 TCP。可能影响首帧速度。
- 对部分广告上报及带 oad 参数的辅助请求返回拒绝。保留 videoplayback、initplayback 和 dclk_video_ads 的原始链接，不改签名参数。
- 尝试删除 player 与 get_watch 中的广告位，按已知标识过滤部分首页、搜索和相关推荐卡片，按 isAd 标记过滤 Shorts 广告。网页版只处理匹配的 API 响应，不修改初始 HTML。
- 解密范围见模块末尾的 MITM 段。脚本在本机运行，不主动联网，不保存观看记录，不将播放请求转发给第三方。保留上传和 Shorts 入口。

## 验证与排查

在模块详情查看“网站”“脚本”和“已跳过”。预期有两个响应脚本。将设置里的“日志”改为 debug，打开 Clash 日志记录并重新播放。看到“已过滤”表示脚本修改了响应，“已放行”表示原样返回。测试后改回 off。

Clash 文档未明确保证 binary-body-mode 支持。若 App 只收到不可解析的字符串或脚本被跳过，二进制过滤可能不生效。脚本支持 Uint8Array、ArrayBuffer 和 JSON 文本。超过 4 MiB 的二进制或超过 4194304 个 UTF-16 代码单元的文本直接放行。服务端拼接广告、缓存、接口变化和地区差异都可能导致漏拦。误拦或播放异常时关闭模块并重连。

本地执行 `node test.cjs` 可检查合成响应、异常放行与网址匹配。尚未经过 iPhone 真机验证。

## 参考与致谢

- [akiralereal / shadowrocket-toolkit](https://raw.githubusercontent.com/akiralereal/shadowrocket-toolkit/main/dist/youtube.module) 的 QUIC 限制、广告上报范围和[响应脚本中的字段定义](https://github.com/akiralereal/shadowrocket-toolkit/blob/0936bba72921a671409a162895147aba320c5c02/scripts/youtube-response.js)。
- [iab0x00 / ProxyRules](https://raw.githubusercontent.com/iab0x00/ProxyRules/main/Rewrite/YouTubeNoAd.sgmodule) 及其引用的 [Maasea / sgmodule](https://github.com/Maasea/sgmodule/tree/65075cdb388fc5e3094afd7e7314c67b243f3525/Script/Youtube) 的接口选择与 Protobuf 处理思路。这里独立实现了字段过滤，未引入上游请求脚本、密钥缓存或外部 Worker。
- [Clash 路由规则](https://clash.md/zh/guide/config/rules)
