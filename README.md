<h1 align="center">深海电梯</h1>
<p align="center"><strong>从微光层到万米海沟</strong><br><sub>19 个站点　·　4 关实拍寻踪　·　2,155 条影像索引</sub></p>
<p align="center">
  <a href="https://github.com/1379475267-svg/deep-sea-elevator/releases/latest/download/deep-sea-elevator.html"><strong>↓ 下载离线版 · 1.11 MB</strong></a>　·　
  <a href="GUIDE.md">使用指南</a>　·　
  <a href="预览/README.md">运行截图</a>　·　
  <a href="来源.md">数据与署名</a>
</p>

![微光层的冠水母](预览/01-冠水母.png)

## 从 410.8 米的冠水母出发，下一站是管眼鱼。

转动滚轮，水色逐渐变暗。你可以在任意一站停下，查看这条记录来自哪个海域、哪次考察，以及镜头究竟拍到了什么。

**下载并双击 [`deep-sea-elevator.html`](https://github.com/1379475267-svg/deep-sea-elevator/releases/latest/download/deep-sea-elevator.html)**，用 Chrome 或 Edge 打开。首次使用也可以断网。没有账号、安装程序或后台服务，查看外部原始资料时才需要联网。

## 三种玩法

- **自由下潜**　点左上角回到海面，用滚轮、上下键或触屏滑动逐站移动。也可以直接拖动深度标尺，或开启「自动下潜」。
- **实拍寻踪**　找出章鱼朝向镜头的眼睛，或辨认海参的取食端。打开提示、调亮画面，也可以用文字选项作答。
- **收集图鉴**　用书签记下喜欢的站点，制作[个人海报](样例/深海图鉴.png)，或带走[航程 CSV](样例/我的航程.csv)。换设备前可在「图鉴」里保存 JSON 进度。

| 小飞象章鱼 | 白色无鳍章鱼的实拍档案 |
| --- | --- |
| ![小飞象章鱼](预览/03-小飞象章鱼.png) | ![白色无鳍章鱼的实拍档案](预览/04-无鳍章鱼实拍.png) |

| 科考影像寻踪 | 汇集收藏的观测图鉴 |
| --- | --- |
| ![科考影像寻踪](预览/06-寻踪挑战.png) | ![汇集收藏的观测图鉴](预览/07-观测图鉴.png) |

上图无鳍章鱼的档案和挑战画面来自 [NOAA Ocean Exploration, Hohonu Moana 2016](https://oceanexplorer.noaa.gov/multimedia/daily-image-media-20200802/)。

## 121 张图像里有多少条鱼？

在「影像库」选择管眼鱼，切换按日期折叠。当前快照的 [121 条图像记录](样例/管眼鱼影像筛选.csv)只分布在 5 个 UTC 日期。连续画面可能拍到同一条鱼，不能由图像数量推出个体数。

![管眼鱼的影像索引与日期折叠](预览/02-管眼鱼影像库.png)

## 这条路线怎样拼起来

- 19 站按水深排序，跨越多个海域和年份。9,450 米和 10,897 米两站来自[端足类标本采集说明](https://journals.plos.org/plosone/article?id=10.1371%2Fjournal.pone.0206710)。水色、光照和生物插画均为示意。
- **离线实拍共 4 张**，保留 NOAA Ocean Exploration 与 DeepCCZ expedition 的原署名。另含 2,155 条 MBARI / FathomNet 影像元数据，原图仅作外链。132 条记录的目标标注经平台审核。
- 影像索引快照取于 2026-12-24。相关标注为 CC BY-NC 4.0，外链影像为 CC BY-NC-ND 4.0。请查看[逐站出处与许可](来源.md)。

| 万米海沟的端足类采集记录 | 图鉴海报预览 |
| --- | --- |
| ![万米海沟的端足类采集记录](预览/05-万米海沟.png) | ![图鉴海报预览](预览/08-图鉴海报.png) |

## 本地复现

只想使用时，[下载一个 HTML 即可](https://github.com/1379475267-svg/deep-sea-elevator/releases/latest/download/deep-sea-elevator.html)。开发者可克隆本仓库，在仓库根目录用 Python 3.9+ 标准库执行以下检查。

```sh
python -B build.py --check
python -B check.py
python -B build.py --out dist
```

[浏览器测试步骤](GUIDE.md) · [Chrome 测试记录](样例/浏览器验收.json) · [版本与校验值](https://github.com/1379475267-svg/deep-sea-elevator/releases) · [全部运行截图](预览/README.md)

按设备宽度、触摸与本地存储限制做了浏览器模拟。还没有进行真机手机兼容性测试。公开仓库未额外授予原创代码的开源许可，第三方数据和图片按各自条款使用。
