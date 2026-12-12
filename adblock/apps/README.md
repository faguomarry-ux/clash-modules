# 独立去广告模块 · 每个应用一条订阅

[← 仓库首页](../../README.md) · [安装步骤](../../README.md#install) · [HTTPS 解密](../../README.md#https)

<a id="contents"></a>

## 订阅目录

[视频](#video) · [影音与社区](#social) · [购物与生活](#shopping) · [地图与出行](#travel) · [仅域名拦截](#domains)

长按表中的 **复制链接** 取得 Raw 地址，粘贴到 Clash → 配置中心 → 模块 → ⊕ → 链接。每行都能单独安装、更新或停用，无需另装基础版、分类包或脚本。点应用名可读源码。

**从合并版切换** 时先停用覆盖相同规则的合并版、分类包和基础版，再按需要添加。已有 YouTube 订阅保持开启即可。若使用原来的红果补充包，请先停用它。

单独订阅按目标主机和网址匹配，无法限定发起请求的 App。仅域名版只能拦截列出的主机，不能过滤同一视频流中插入的广告。解密列为主机列表项数，通配符可能覆盖多个子域名。详见[证书步骤](../../README.md#https)和[来源与授权](../README.md)。尚未完成 iPhone 真机验证。

<a id="video"></a>

## 视频

| 应用源码 | 独立订阅 | HTTPS 解密 |
| --- | --- | --- |
| [YouTube](../../YouTube.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/YouTube.sgmodule) | 需要 |
| [红果短剧（实验）](Hongguo.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Hongguo.sgmodule) | 4 项 |

红果独立版含共享广告 SDK 规则，可能影响其他应用。黑屏或无法续播时先停用。

[↑ 返回订阅目录](#contents)

<a id="social"></a>

## 影音与社区

| 应用源码 | 独立订阅 | HTTPS 解密 |
| --- | --- | --- |
| [微博](Weibo.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Weibo.sgmodule) | 5 项 |
| [小红书](Xiaohongshu.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Xiaohongshu.sgmodule) | 1 项 |
| [网易云音乐](NetEaseMusic.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/NetEaseMusic.sgmodule) | 2 项 |
| [百度贴吧](Tieba.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Tieba.sgmodule) | 2 项 |
| [起点读书](Qidian.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Qidian.sgmodule) | 1 项 |
| [知乎](Zhihu.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Zhihu.sgmodule) | 1 项 |
| [豆瓣](Douban.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Douban.sgmodule) | 1 项 |
| [喜马拉雅](Ximalaya.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Ximalaya.sgmodule) | 1 项 |
| [哔哩哔哩漫画](BiliManga.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/BiliManga.sgmodule) | 1 项 |
| [AcFun](AcFun.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/AcFun.sgmodule) | 1 项 |
| [直播吧](Zhibo8.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Zhibo8.sgmodule) | 无需 |
| [腾讯新闻](TencentNews.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/TencentNews.sgmodule) | 1 项 |
| [百度](Baidu.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Baidu.sgmodule) | 1 项 |
| [百度文库](Wenku.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Wenku.sgmodule) | 1 项 |
| [百度网盘](BaiduPan.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/BaiduPan.sgmodule) | 1 项 |
| [CSDN](CSDN.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/CSDN.sgmodule) | 1 项 |

[↑ 返回订阅目录](#contents)

<a id="shopping"></a>

## 购物与生活

| 应用源码 | 独立订阅 | HTTPS 解密 |
| --- | --- | --- |
| [淘宝](Taobao.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Taobao.sgmodule) | 2 项 |
| [京东](JD.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/JD.sgmodule) | 3 项 |
| [拼多多](Pinduoduo.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Pinduoduo.sgmodule) | 2 项 |
| [美团](Meituan.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Meituan.sgmodule) | 2 项 |
| [顺丰速运](SFExpress.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/SFExpress.sgmodule) | 3 项 |
| [菜鸟](Cainiao.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Cainiao.sgmodule) | 1 项 |
| [大麦](Damai.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Damai.sgmodule) | 1 项 |
| [肯德基](KFC.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/KFC.sgmodule) | 2 项 |
| [58 同城](Wuba.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Wuba.sgmodule) | 1 项 |
| [京东云路由器](JDRouter.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/JDRouter.sgmodule) | 1 项 |

[↑ 返回订阅目录](#contents)

<a id="travel"></a>

## 地图与出行

| 应用源码 | 独立订阅 | HTTPS 解密 |
| --- | --- | --- |
| [高德地图](AMap.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/AMap.sgmodule) | 1 项 |
| [百度地图](BaiduMap.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/BaiduMap.sgmodule) | 1 项 |
| [携程](Ctrip.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Ctrip.sgmodule) | 2 项 |
| [去哪儿](Qunar.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Qunar.sgmodule) | 2 项 |
| [飞猪](Fliggy.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Fliggy.sgmodule) | 1 项 |

[↑ 返回订阅目录](#contents)

<a id="domains"></a>

## 仅含精确域名的独立模块

| 应用源码 | 独立订阅 | HTTPS 解密 |
| --- | --- | --- |
| [铁路 12306](Rail12306.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Rail12306.sgmodule) | 无需 |
| [优酷](Youku.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Youku.sgmodule) | 无需 |
| [酷狗音乐](Kugou.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Kugou.sgmodule) | 无需 |
| [蜻蜓 FM](Qingting.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Qingting.sgmodule) | 无需 |
| [央视](CCTV.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/CCTV.sgmodule) | 无需 |
| [迅雷](Xunlei.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Xunlei.sgmodule) | 无需 |
| [虎嗅](Huxiu.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Huxiu.sgmodule) | 无需 |
| [掌阅](Zhangyue.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Zhangyue.sgmodule) | 无需 |
| [最右](Zuiyou.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Zuiyou.sgmodule) | 无需 |
| [HKTVmall](HKTVmall.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/HKTVmall.sgmodule) | 无需 |
| [TikTok](TikTok.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/TikTok.sgmodule) | 无需 |
| [X（Twitter）](Twitter.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Twitter.sgmodule) | 无需 |
| [LinkedIn](LinkedIn.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/LinkedIn.sgmodule) | 无需 |
| [Pinterest](Pinterest.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Pinterest.sgmodule) | 无需 |
| [Twitch](Twitch.sgmodule) | [复制链接](https://raw.githubusercontent.com/faguomarry-ux/clash-modules/main/adblock/apps/Twitch.sgmodule) | 无需 |

[↑ 返回订阅目录](#contents)
