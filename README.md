# 盛京 · 沈阳 —— 原生多页静态站

> 一朝发祥地 · 两代帝王都
> 一宫两陵，百年工业，半城烟火

一个用 **原生 HTML / CSS / JavaScript** 写成的多页城市主题网站（零框架、零依赖、无构建工具、可离线 `file://` 直接打开），用于高校课程作业。
全站配色为「红墙 + 琉璃金 + 冬夜蓝」。首页采用 Apple 式**整屏视频首屏**：打开即是一屏铺满到边的沈阳故宫大雪实拍视频，无边框、无装帧；向下滚动，正文自下而上把视频盖住。

---

## 一、快速开始

1. 双击打开 `native/index.html`（推荐 Chrome / Edge，支持 `<video>` 自动播放与全部动效）。
2. 无需服务器、无需联网；所有脚本、样式、字体均来自本机。
3. 18 张配图已全部放入 `native/assets/img/`（1600×900 JPG，单张 ≤ 395KB；`login.jpg` 为 1200×1800 竖图），打开即是完整效果。想替换成自己的照片时，按下方「三、图片素材清单」同名覆盖即可；**万一某张缺失，会自动显示带文件名的渐变占位框，页面不会破版。**

已放入的素材：

| 文件 | 说明 |
| --- | --- |
| `assets/video/hero-snow.mp4` | 首页背景视频（由 `沈阳大雪_故宫_小红书.mp4` 剪裁压缩而来：1280×640、25.48s、6.2MB，见下方说明） |
| `assets/img/hero-poster.jpg` | 首页视频海报（取自视频第 1.2 秒的大政殿镜头，1280×640） |
| `assets/img/favicon.svg` | 站点图标（红底「盛」字印） |
| `assets/img/*.jpg`（18 张） | 景点与氛围配图：`palace / tiexi / indmuseum / zhongjie / shuaifu / beiling / hunhe / dongling / liaobo / cip1905 / xita / laobeishi / caidian / qipanshan / fenghuanglou / wensuge / login / wish`；另有洗浴页专用的 `bath-*.jpg` 5 张，来源见「素材来源与版权」 |
| `assets/img/cursor-snow.png` | 雪花形鼠标指针（128×128 透明 PNG，从实拍雪晶照片抠出；`js/snow.js` 以 40px 图层跟随鼠标，样式在 `css/base.css` 的 `#snow-pointer`） |

---

## 二、目录结构

```
native/
├─ index.html            首页（整屏视频首屏 + 共和国长子 / coverflow / 年轮 / 四门导览）
├─ palace.html           盛京宫阙（大政殿 · 凤凰楼 · 文溯阁）
├─ industry.html         工业记忆（铁西 · 中国工业博物馆 · 1905 文创园 · 工业年轮）
├─ street.html           街巷烟火（中街 · 西塔 · 老北市 · 洗浴文化入口 · 沈阳味道）
├─ bath.html             洗浴文化（四步洗大澡 · 搓澡小抄生成器 · 入场礼仪清单）
├─ snow.html             冰雪沈阳（北陵 · 浑河 · 东陵 · 冬日打卡清单）
├─ map.html              沈阳地图（手绘轮廓 + 11 个金色热点 + 侧滑面板）
├─ gallery.html          宫阙合集（六宫格 + 分类筛选 + 灯箱）
├─ login.html            登录（本地演示的「盛京通关文牒」）
├─ css/
│  ├─ base.css           设计变量 / 重置 / 导航 / 页脚 / 首屏模板 / 按钮 / 搜索层
│  ├─ home.css           首页专属：整屏视频首屏（sticky 揭幕）、长子宣言、coverflow、年轮、四门导览
│  ├─ pages.css          子页面：章节头、图文条目、年轮、美食墙、清单、六宫格灯箱、登录页
│  ├─ map.css            地图页：手绘地图、热点、侧滑面板
│  └─ bath.css           洗浴文化页：流程切换、沟通小抄票据、入场清单
├─ js/
│  ├─ nav.js             动态注入导航 / 页脚 / 搜索索引 / 移动端抽屉 / 登录态 / 雪开关
│  ├─ snow.js            Canvas 落雪（全站细雪 + 鼠标尾迹雪晶；实拍雪晶鼠标指针 #snow-pointer；预留 #snow-wall 大雪花画布）
│  ├─ ui.js              标题逐字入场 / 滚动进场 / 首屏滚动进度 / 数字滚动 / 视频控制 / 清单时钟等
│  ├─ coverflow.js       首页 3D coverflow 轮播（拖拽 / 圆点 / 方向键 / 自动播放）
│  ├─ map.js             地图热点与侧滑面板
│  ├─ gallery.js         六宫格筛选与灯箱
│  ├─ login.js           登录校验与本地登录态
│  └─ bath.js            洗浴流程 Tab、小抄生成复制、清单 localStorage
├─ assets/
│  ├─ video/hero-snow.mp4
│  └─ img/（见下表）
└─ README.md
```

---

## 三、图片素材清单（已全部放入 `assets/img/`）

当前成品规格：**JPG，1600×900（16:9），渐进式，单张 185–390KB**；`login.jpg` 为竖构图 1200×1800，`bath-*.jpg` 为洗浴页自带素材。手机端由 CSS `object-fit: cover` 裁切，无需单独出图。
命名必须与下表一致（区分大小写）。把文件直接放进 `native/assets/img/` 即可，无需改代码。

### 必选（8 张，覆盖全部页面主图）

| 文件名 | 建议内容 | 用在哪里 |
| --- | --- | --- |
| `palace.jpg` | 雪后的沈阳故宫 / 大政殿，红墙金瓦 | 首页卡片「盛京故宫」、`palace.html` 首屏与 01 大政殿、`gallery.html` 故宫格、地图「故宫」 |
| `tiexi.jpg` | 铁西老厂房 / 天车 / 工业风 | 首页「共和国长子」配图、四门导览「工业记忆」预览、`industry.html` 首屏与 01 铁西 |
| `indmuseum.jpg` | 中国工业博物馆（铸造馆内景最佳） | 首页卡片「中国工业博物馆」、`industry.html` 02、`gallery.html` 工业博物馆格、地图「工业博物馆」 |
| `zhongjie.jpg` | 沈阳中街夜景（红灯笼 / 老字号招牌） | 首页卡片「中街夜」、`street.html` 首屏与 01 中街、地图「中街」 |
| `shuaifu.jpg` | 张氏帅府大青楼（青砖 + 罗马柱） | 首页卡片「张氏帅府」、`gallery.html` 首屏与帅府格、地图「帅府」 |
| `beiling.jpg` | 北陵（昭陵）雪景，石象生 / 古松 | 首页卡片「北陵雪」、`snow.html` 首屏与 01 北陵、`gallery.html` 北陵格、地图「北陵」 |
| `hunhe.jpg` | 浑河冬景 / 雾凇 / 城市天际线 | `map.html` 首屏、`snow.html` 02 浑河、地图「浑河」、`wish.jpg` 缺省时的替代图 |
| `dongling.jpg` | 东陵（福陵）雪景，一百零八磴 / 松林 | `snow.html` 03 东陵、`gallery.html` 东陵格、地图「东陵」 |

### 推荐补充（5 张，补齐地图与细节）

| 文件名 | 建议内容 | 用在哪里 |
| --- | --- | --- |
| `liaobo.jpg` | 辽宁省博物馆新馆外景 / 夜景 | `gallery.html` 辽博格、地图「辽博」 |
| `cip1905.jpg` | 1905 文创园（红砖 / 钢架 / 市集） | `industry.html` 03、地图「1905 文创园」 |
| `xita.jpg` | 西塔街夜景（朝鲜族招牌 / 烤肉） | `street.html` 02 西塔 |
| `laobeishi.jpg` | 老北市（红灯笼 / 皇寺庙会） | `street.html` 03 老北市 |
| `caidian.jpg` | 辽宁广播电视塔（彩电塔）夜景 | 地图「彩电塔」 |

### 可选（5 张，提升细节；不放会显示占位框）

| 文件名 | 建议内容 | 用在哪里 |
| --- | --- | --- |
| `qipanshan.jpg` | 棋盘山雪景 / 松林湖面 | 地图「棋盘山」 |
| `fenghuanglou.jpg` | 沈阳故宫凤凰楼 | `palace.html` 02 凤凰楼 |
| `wensuge.jpg` | 沈阳故宫文溯阁（黑瓦绿剪边） | `palace.html` 03 文溯阁 |
| `login.jpg` | 雪中故宫红墙 / 屋檐（竖构图亦可） | `login.html` 左侧大图 |
| `wish.jpg` | 冬日氛围图（浑河雾凇 / 雪中街景） | `snow.html` 冬日清单左侧（缺省自动用 `hunhe.jpg`） |

> 占位机制：每个图片容器都有 `data-file="xxx.jpg"`，`<img onerror>` 载入失败时给容器加 `.is-missing`，CSS 显示「待放入素材 · xxx.jpg」的渐变框。补上图片后自动消失，不需要删任何代码。

---

### 洗浴文化页新增素材

- `bath-hero.jpg`：沈阳洗浴公开介绍文章场景图（暖光汤泉泡池）。
- `bath-rub.jpg`：沈阳网 / 沈阳晚报《到底搓几面？沉浸式解锁沈阳搓澡的 ABCD 面》（2024-11-05，记者金丹摄）配图。
- `bath-pool.jpg`、`bath-sauna.jpg`、`bath-lounge.jpg`：公开汤泉与汗蒸空间参考图，页面已标注为场景示意，均下载压缩至本地 `assets/img/`，不依赖外链。

## 四、首页背景视频说明

- 来源：你提供的 `沈阳大雪_故宫_小红书.mp4`（27.26s，1280×720，25fps，带音轨）。
- 已做的处理（输出 `assets/video/hero-snow.mp4`，25.48s / 1280×640 / 6.2MB）：
  1. **剪掉 14.24s–16.0s 的竖图黑边镜头**，其余镜头按原顺序拼接，成片 25.48s；
  2. **裁掉画面底部 80px**（1280×720 → 1280×640，约 2:1），去掉最下方的摄影署名水印，全屏播放时画面满铺到边、不露水印；
  3. **去掉音轨**（背景视频静音自动播放，符合浏览器自动播放策略）；
  4. H.264 High / yuv420p / CRF 24 / `-movflags +faststart`，`file://` 双击即可边下边播、各端兼容；
  5. 同比例另存海报 `assets/img/hero-poster.jpg`（1280×640）。
- 播放逻辑（`js/ui.js → initHeroVideo`）：默认静音循环自动播放；右下角玻璃圆钮切换「暂停 / 播放」；因为首屏是 sticky 整屏封面，滚动超过一屏（正文完全盖住视频）时自动暂停，滚回顶部再继续；系统开启「减少动态效果」时不自动播放；文件缺失时自动隐藏控制钮并回退到 SVG 剪影兜底画面。
- 替换成你自己的视频：覆盖 `assets/video/hero-snow.mp4` 即可（建议 8–20 秒、1080p 以内、H.264 mp4、去音轨、≤ 10MB；底图比例 16:9 或 2:1 都行，页面用 `object-fit: cover` 铺满）。参考命令：

```bash
ffmpeg -i 你的视频.mp4 -an -vf "scale=1280:-2" -c:v libx264 -preset slow -crf 24 \
  -profile:v high -pix_fmt yuv420p -movflags +faststart assets/video/hero-snow.mp4
```

---

## 五、改文案 / 改样式 / 改数据

| 想改什么 | 改哪里 |
| --- | --- |
| 导航栏目、下拉子项、页脚链接 | `js/nav.js` 顶部 `NAV` 数组（全站只改这一处） |
| 站内搜索内容 | `js/nav.js` 的 `SEARCH_INDEX` 与 `HOT_WORDS` |
| 配色、字体、圆角、导航高度 | `css/base.css` 顶部 `:root` 变量（`--red / --gold / --bg / --ink` 等） |
| 首页首屏文案 | `index.html` 中 `.hero-content`（小标签、标题、副标题、说明、按钮）；其余页面同理 |
| 首页首屏滚动效果（淡出距离、视频推近幅度） | `css/home.css` 顶部 `--cover-p` 相关几条规则；进度在 `js/ui.js → initScroll()` 里按 `scrollY / (innerHeight * 0.75)` 写入 |
| 首页 5 张轮播卡片 | `index.html` 的 `#coverflowStage` 内 5 个 `<a class="card">`（改图、标签、标题、副标题、跳转链接） |
| 首页「长子宣言」数字与年轮 | `index.html` 的 `.stats`（`data-count` 控制滚动目标值）与 `.era-list` |
| 地图热点（增删地点、坐标、文案、图片） | `js/map.js` 顶部 `SPOTS` 数组；`vx/vy` 是 900×760 画布坐标，`side` 控制标签朝向 |
| 六宫格卡片与灯箱内容 | `gallery.html` 每个 `.g-card` 的 `data-title / data-desc / data-meta / data-tags / data-img` |
| 美食墙、冬日清单条目 | `street.html` 的 `.food-wall`、`snow.html` 的 `.wish-item[data-wish]` |
| 落雪密度 / 大小 / 速度 | `js/snow.js → init()` 里两处 `createScene(...)` 参数（`area` 越大越稀，`rMin/rMax` 为半径） |
| 鼠标跟随雪花（数量 / 大小 / 存活时间） | `js/snow.js → initCursorSnow()`：`spawn()` 里的 `r / life / a`、`MAX`（上限 150 片）、`steps`（轨迹补点间距 22px）、尾迹雪晶直径系数 `3.4`、自转 `spin`；画布样式在 `css/base.css` 的 `#snow-cursor` |
| 雪花鼠标指针 | 图片：替换 `native/assets/img/cursor-snow.png`（建议 128×128 透明 PNG，雪晶居中、四周留白）；显示尺寸：`css/base.css` 的 `#snow-pointer`（宽高 40px，`margin: -20px 0 0 -20px` 让热点居中）；启用逻辑：`js/snow.js → initSnowPointer()` |

> 说明：`nav.js` 注入的导航与页脚采用根目录相对路径，因此所有 HTML 页面需保持在 `native/` 根目录下；若要放到子目录，请在 `<body data-root="../">` 上补根路径。

---

## 六、功能与交互清单（答辩讲解用）

1. **Apple 式整屏视频首屏**：打开首页即是一屏（`100svh`、无边框、无装帧）铺满到边的沈阳故宫大雪视频，居中依次浮现一行小字「一朝发祥地 · 两代帝王都」、逐字入场的金色衬线大标题「盛京」、副标题、一句说明与两个按钮；底部居中「向下滑动」鼠标滚轮提示，右下角是 `此刻 · 雪落沈阳故宫` 状态与玻璃圆形暂停钮。首屏 `position: sticky` 钉在视口，正文（长子宣言）带圆角与顶部投影自下而上把视频盖住；滚动进度写入 `--cover-p`，文字上移淡出、视频从 1.02 缓缓推近到 1.12。这就是封面页与内页的分界：第一屏就是全部，往下才翻开内容。改文案/按钮只动 `index.html` 的 `.hero-content`，首屏样式在 `css/home.css` 顶部。
2. **3D coverflow**（`coverflow.js`）：`perspective: 1400px` + 环形索引；中间卡片正视放大、两侧 `rotateY(±26deg) translateZ(-150px) scale(.82)` 变暗虚化；`pointerdown → pointermove → pointerup` 拖拽超过 62px 切页；点击两侧卡片先居中、点击中间卡片才跳转；圆点、箭头、`←/→` 方向键；**每 4.5s 自动切下一张**——鼠标停在轮播上也不停（只有拖拽中、页面切到后台、轮播滚出视口时暂停），手动点过箭头 / 圆点 / 卡片后重置计时 0.6s 再继续，不会刚点完就被自动切走。
3. **地图热点 + 侧滑面板**（`map.js`）：SVG 手绘轮廓（`feTurbulence + feDisplacementMap` 抖动滤镜）、金色虚线连线、浑河曲线、脉冲金点；点击热点或左侧地名，右侧面板 `translateX(100%) → 0` 滑出（手机端改为底部抽屉）；支持 `←/→` 切换、`Esc` 关闭、`map.html#shuaifu` 这类锚点直达。
4. **六宫格 + 灯箱**（`gallery.js`）：分类筛选（全部 / 世界遗产 / 城市记忆）、hover 图片放大 + 阴影加深、灯箱支持 `←/→/Esc`、点击遮罩关闭、`gallery.html#shuaifu` 锚点自动打开对应大图。
5. **滚动动效**（`ui.js`）：`IntersectionObserver` 进场（透明度 + 上移 / 左右位移，`--d` 做错峰）；首屏图片与 `[data-parallax]` 视差；顶部 3px 滚动进度条；导航滚动后切换毛玻璃态；首页年轮进度线随滚动生长；数字滚动计数。
6. **落雪系统**（`snow.js`）：全站共三层——① 全站固定层细雪（`#snow-ambient`，离屏径向渐变贴图，穿过首屏与所有内页）；② 预留的红墙大雪花画布（`#snow-wall`，当前未用）；③ **鼠标跟随尾迹**（`#snow-cursor`，桌面鼠标专用）：光标划过时沿轨迹补撒小雪花（每 22px 补点、每点 1–2 片），尾迹同样使用实拍雪晶贴图（`cursor-snow.png`，加载前回退为柔和白点），每片随机朝向并缓慢自转，带轻微重力与左右摆动、约 0.9–1.7s 内淡出缩小“融化”；按下鼠标在光标处爆一小团 12 片；鼠标移出窗口/失焦自动断开轨迹；同时最多 150 片，静止后自动停掉 rAF；触屏与「减少动态效果」不创建该画布；随右上角 ❄ 一键开关一起启停。另含 `ResizeObserver` 自适应、`visibilitychange` 自动暂停、`localStorage` 记住开关。
7. **雪花鼠标指针**（`js/snow.js → initSnowPointer()` + `css/base.css` 的 `#snow-pointer` + `assets/img/cursor-snow.png`）：进入网页后系统指针隐藏，改由一张从实拍雪晶照片抠出的 128×128 透明 PNG（六出晶枝、天然冰晶纹理）以 40px 跟着鼠标；图层带两重 `drop-shadow`（1px 深色描边晕 + 5px 柔和投影），因此在深色页面、红墙和很亮的雪景照片上都看得清；点击时雪晶轻微缩小（`.84`）作反馈，松开恢复；鼠标移出窗口或窗口失焦时淡出。为什么不用 CSS `cursor: url(...)`：Windows 浏览器只支持 32×32 光标图，晶枝细节会糊掉。仅 `any-pointer: fine` 设备启用（手机 / 平板不创建、系统指针保持默认）；图片加载成功后才加 `html.has-snow-pointer` 隐藏系统指针，失败自动回退系统指针；不受 ❄ 落雪开关影响（是指针不是特效），「减少动态效果」下也保留（仅去掉过渡动画）；输入框内同样显示雪晶，点击聚焦后输入光标（caret）正常闪烁。
10. **四门导览**：四行大标题 + 鼠标跟随的小尺寸悬浮预览图（桌面端，宽 `clamp(140px, 11vw, 176px)`、4:3，`transform: translate(-50%,-50%)` + lerp 跟随，左右自动翻转并随预览图宽度留间距，不遮挡标题）。
11. **细节**：跑马灯无缝循环、城市脉搏条实时显示沈阳时间（固定东八区）、回到顶部、跳转主内容链接、`prefers-reduced-motion` 降级、`focus-visible` 描边、`aria-*` 标注。

---

## 七、兼容性与性能

- 目标浏览器：Chrome / Edge 90+、Firefox 90+、Safari 15+（均支持 `aspect-ratio`、`clamp()`、`backdrop-filter`、`:focus-visible`）。
- 无任何第三方库、CDN、在线字体；字体使用系统衬线栈（宋体 / 思源宋体 / 华文中宋 → 雅黑 / 苹方）。
- 图片统一 `loading="lazy"`（首屏除外），视频 `preload="auto"` + `poster`，首屏滚出即暂停解码。
- 响应式断点：1080 / 980 / 900 / 720px，另有按高度触发的矮屏适配（`max-height: 640px` 隐藏说明行、缩小标题，保证 1366×600 这类窗口仍是一整屏）；手机端 coverflow 卡片改为 4:5 竖构图、年轮改纵向时间轴、地图面板改底部抽屉、导航改全屏抽屉。
- 已用 Playwright 驱动 Chrome 在 1440×900、1366×768、1280×600、768×1024、390×844 下验证：首屏恰好一屏且无横向溢出、正文圆角揭幕、滚动淡出/推近、视频滚过一屏自动暂停并在回到顶部时恢复、播放/暂停按钮状态、`探索盛京` 锚点贴顶落位；另含 coverflow 切换、站内搜索、落雪开关、深链 `index.html#gate` 与全部 8 页的加载 / 溢出检查，均无控制台报错（缺图时的占位提示除外）。

---

## 八、素材来源与版权

- 鼠标指针 `assets/img/cursor-snow.png`：由你提供的实拍雪晶参考图（黑底雪花特写）抠图而来——按亮度转透明度、径向蒙版去掉背景碎点与边缘邻片，统一成冰白色后缩到 128×128 透明 PNG。
- 首页视频与海报：来自你提供的 `沈阳大雪_故宫_小红书.mp4`。原片最下方约 80px 有作者署名水印（`SHAN WENFEI ORIGINAL WORKS…`），成片已裁去该条带以保持满屏观感；版权仍归原作者所有（页脚已注明素材来源于公开网络）。
- 其余 18 张景点与氛围照片：2026-12-28 通过公开图片搜索（百度图片）按关键词检索高清原图，挑选无叠加文字的画面后统一裁切为 16:9 并压缩，已全部放入 `assets/img/`（详见「三、图片素材清单」）；版权归各原作者所有，仅用于课程作业展示，若站点对外公开建议登记具体来源或替换为自己拍摄 / 已获授权的照片。
- 洗浴文化页的 `bath-*.jpg`：沿用你此前整理的公开介绍文章场景图与示意素材（见「洗浴文化页新增素材」）。
- 本站仅用于高校课程作业与学习交流，不用于任何商业用途；图片与视频版权归原作者所有。如站点对外展示，建议在页脚或 README 中登记每张图片的来源链接与作者。
- 文中数据（1625 年故宫始建、1636 年盛京定名、1782 年文溯阁落成、2004 年列入世界遗产、“一五”156 项中 6 项落子沈阳、1955 年第一台普通车床、1956 年歼-5 首飞、1986 年第一家破产国有企业等）据公开资料整理，仅作展示；如用于正式发表请再行核对。
