# 盛京 · 沈阳 —— 原生多页静态站

> 一朝发祥地 · 两代帝王都
> 一宫两陵，百年工业，半城烟火

一个用 **原生 HTML / CSS / JavaScript** 写成的多页城市主题网站（零框架、零依赖、无构建工具、可离线 `file://` 直接打开），用于高校课程作业。
全站配色为「红墙 + 琉璃金 + 冬夜蓝」。首页采用 Apple 式**整屏视频首屏**：打开即是一屏铺满到边的沈阳故宫大雪实拍视频，无边框、无装帧；向下滚动，正文自下而上把视频盖住。

---

## 一、快速开始

1. 双击打开 `native/index.html`（推荐 Chrome / Edge，支持 `<video>` 自动播放与全部动效）。
2. 无需服务器、无需联网；所有脚本、样式、字体均来自本机。
3. 景点与氛围配图已全部放入 `native/assets/img/`（1600×900 JPG，单张 ≤ 395KB；`login.jpg` 为 1200×1800 竖图，`j5.jpg` 为 1280×732 历史黑白照片），打开即是完整效果。想替换成自己的照片时，按下方「三、图片素材清单」同名覆盖即可；**万一某张缺失，会自动显示带文件名的渐变占位框，页面不会破版。**

已放入的素材：

| 文件 | 说明 |
| --- | --- |
| `assets/video/hero-snow.mp4` | 首页背景视频（由 `沈阳大雪_故宫_小红书.mp4` 剪裁压缩而来：1280×640、25.48s、6.2MB，见下方说明） |
| `assets/img/hero-poster.jpg` | 首页视频海报（取自视频第 1.2 秒的大政殿镜头，1280×640） |
| `assets/img/favicon.svg` | 站点图标（红底「盛」字印） |
| `assets/img/*.jpg`（19 张） | 景点与氛围配图：`palace / tiexi / indmuseum / zhongjie / shuaifu / beiling / hunhe / dongling / liaobo / cip1905 / xita / laobeishi / caidian / qipanshan / fenghuanglou / wensuge / login / wish / j5`；另有洗浴页专用的 `bath-*.jpg` 5 张，来源见「素材来源与版权」；`j5.jpg` 为 1956 年歼-5 历史黑白照片（首页年轮 1956 卡片） |
| `assets/img/cursor-snow.png` | 雪花形鼠标指针（128×128 透明 PNG，从实拍雪晶照片抠出；`js/snow.js` 以 40px 图层跟随鼠标，样式在 `css/base.css` 的 `#snow-pointer`） |

---

## 二、目录结构

```
native/
├─ index.html            首页（开场动画「盛京 · 启幕」+ 整屏视频首屏 + 共和国长子 / coverflow / 长子年轮横向画廊 / 四门导览）
├─ palace.html           盛京宫阙（大政殿 · 凤凰楼 · 文溯阁）
├─ industry.html         工业记忆（铁西 · 中国工业博物馆 · 1905 文创园 · 工业年轮）
├─ street.html           街巷烟火（中街 · 西塔 · 老北市 · 洗浴文化入口 · 沈阳味道）
├─ bath.html             洗浴文化（四步洗大澡 · 搓澡小抄生成器 · 入场礼仪清单）
├─ snow.html             冰雪沈阳（北陵 · 浑河 · 东陵 · 冬日打卡清单）
├─ fortune.html          古风抽签 · 盛京食签（24 道沈阳风味 · 分类摇签 · 签筒音效 · 今日签运）
├─ map.html              沈阳地图与交通图（真实轮廓 13 区县 + 区县「这里有什么」+ 盛京交通图）
├─ gallery.html          宫阙合集（六宫格 + 分类筛选 + 灯箱）
├─ login.html            登录（本地演示的「盛京通关文牒」）
├─ css/
│  ├─ base.css           设计变量 / 重置 / 导航 / 页脚 / 首屏模板 / 按钮 / 搜索层
│  ├─ home.css           首页专属：整屏视频首屏（sticky 揭幕 + 四层视差）、长子宣言、coverflow、长子年轮横向画廊、四门导览
│  ├─ intro.css          首页开场动画「盛京 · 启幕」：近黑留白、微光、渐变大字、细线、两行联句、朱印、静态降级版
│  ├─ pages.css          子页面：章节头、图文条目、年轮、美食墙、清单、六宫格灯箱、登录页
│  ├─ map.css            地图页：真实轮廓、13 区县色彩、悬停提示、详情侧滑面板
│  ├─ traffic.css        盛京交通图：轨道示意图、图例、信息条、三张说明卡
│  ├─ bath.css           洗浴文化页：流程切换、沟通小抄票据、入场清单
│  ├─ fortune-tw.css     古风抽签页的 Tailwind 工具类（本地编译，不含在线 CDN）
│  └─ fortune.css        古风抽签页：月弧/纹理背景、SVG 签筒、六类标签、三组弹窗
├─ js/
│  ├─ nav.js             动态注入导航 / 页脚 / 搜索索引 / 移动端抽屉 / 登录态 / 雪开关
│  ├─ snow.js            Canvas 落雪（全站细雪 + 鼠标尾迹雪晶；实拍雪晶鼠标指针 #snow-pointer）
│  ├─ intro.js           开场动画的 Motion 时间线：逐字落定 / 金线 / 联句 / 朱印、任意点击/按键/滚轮跳过、减动效时静态定格后淡出
│  ├─ ui.js              标题逐字入场 / 滚动进场 / 首屏滚动进度 / 数字滚动 / 视频懒加载与延时起播
│  ├─ era-scroll.js      长子年轮横向画廊：钉住一屏、竖向滚动→横向胶片、年份跳转、卡片倾角与光斑
│  ├─ coverflow.js       首页 3D coverflow 轮播（拖拽 / 圆点 / 方向键 / 自动播放）
│  ├─ map-data.js        自动生成：13 个区县市的真实边界 SVG 路径与标签坐标（DataV GeoJSON）
│  ├─ map.js             真实轮廓地图：区县内容、悬停提示、侧滑面板、地标详情、深链
│  ├─ traffic.js         盛京交通图：线路/换乘站数据、SVG 生成、高亮交互、入场动画
│  ├─ gallery.js         六宫格筛选与灯箱
│  ├─ login.js           登录校验与本地登录态
│  ├─ bath.js            洗浴流程 Tab、小抄生成复制、清单 localStorage
│  ├─ fortune.js         古风抽签：24 道食签、分类筛选、摇筒动画、签筒音效、图鉴/历史弹窗
│  ├─ motion-buttons.js  按钮弹簧反馈：悬停 y 上浮 / 按压 scale 回弹，按需加载 Motion 运行时
│  └─ vendor/motion.min.js  Motion v15.0.3 官方 Vanilla 运行时（MIT，本地化）
├─ assets/
│  ├─ video/hero-snow.webm / hero-snow.mp4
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

- 来源：你提供的 `沈阳大雪_故宫_小红书.mp4`（27.26s，1280×720，25fps）。
- 为「进入网站不卡」和「画质不能糊」做的优化：从原片重新转码（剪掉 14.24–16.0s 竖图黑边镜头、裁掉底部 80px 水印、轻度锐化 `unsharp`、去音轨），输出两套同分辨率（**1280×640 / 25.48s**）片源：
  1. **`assets/video/hero-snow.webm`（2.44MB）**：AV1（libaom-av1，CRF 40，Main Profile 8-bit），Chrome / Edge / Firefox 优先加载，画质清晰、体积比原来 5.9MB 减小约 59%；
  2. **`assets/video/hero-snow.mp4`（2.78MB）**：H.264 High / yuv420p / CRF 29.5 / veryslow / faststart，给不支持 AV1 的浏览器（如部分 Safari）回退，体积比原来减小约 53%；
  3. 海报 `assets/img/hero-poster.jpg`（约 131KB）同步用第 1.2 秒画面重新导出。
- **懒加载与省流**（`js/ui.js → initHeroVideo`）：`<video preload="none">` 不写 `autoplay`，`<source>` 用 `data-src` 占位；首屏先只加载 131KB 海报，页面 `load` 后再延迟约 280ms 才真正拉视频并自动播放，因此进入网站时不会让视频与 HTML/CSS/JS 抢带宽。开启 `saveData` 或 `effectiveType` 为 2G 慢网时**不自动加载**，点右下角播放钮才下载；「减少动态效果」也不自动播；被正文盖住大半（滚动超过约 0.72 屏）自动暂停解码，滚回约 0.62 屏以内继续；加载失败回退到 SVG 剪影兜底画面。
- 替换成你自己的视频：覆盖 `assets/video/hero-snow.webm` 与 `hero-snow.mp4` 即可（建议 8–20 秒、1280×640 左右、H.264 + AV1 双份，≤ 3MB/份）。参考命令：

```bash
ffmpeg -i 你的视频.mp4 -an -vf "crop=1280:640:0:0,unsharp=5:5:0.45:5:5:0.0" \
  -c:v libx264 -preset veryslow -crf 29.5 -tune film -profile:v high -pix_fmt yuv420p \
  -movflags +faststart assets/video/hero-snow.mp4

ffmpeg -i 你的视频.mp4 -an -vf "crop=1280:640:0:0,unsharp=5:5:0.45:5:5:0.0" \
  -c:v libaom-av1 -crf 40 -b:v 0 -cpu-used 6 -row-mt 1 -g 240 -pix_fmt yuv420p \
  assets/video/hero-snow.webm
```

---

## 五、改文案 / 改样式 / 改数据

| 想改什么 | 改哪里 |
| --- | --- |
| 导航栏目、下拉子项、页脚链接 | `js/nav.js` 顶部 `NAV` 数组（全站只改这一处） |
| 站内搜索内容 | `js/nav.js` 的 `SEARCH_INDEX` 与 `HOT_WORDS` |
| 配色、字体、圆角、导航高度 | `css/base.css` 顶部 `:root` 变量（`--red / --gold / --bg / --ink` 等） |
| 首页开场动画（文字、时序、配色） | 文案在 `index.html` 的 `#intro`（两行联句 `.intro__line`、朱印 `.intro__seal`）；画面与初始态在 `css/intro.css`（`html.intro-motion` 下的起点 + `--intro-gold` 渐变字），时间线与退场在 `js/intro.js`（`play()` 里的 delay / spring 参数）；不想要开场动画时，删掉 `index.html` 里的 `#intro` 整块、`intro.css` 与 `intro.js` 引用（以及 head 里加 `intro-*` 类的内联脚本）即可 |
| 系统开了「减少动态效果」时的显示 | 自动降级为静态定格版（`html.intro-calm`，规则在 `css/intro.css` 末尾）；想强制看完整动效在地址后加 `?motion=1` |
| 首页首屏文案 | `index.html` 中 `.hero-content`（小标签、标题、副标题、说明、按钮）；其余页面同理 |
| 首页首屏滚动效果（分层视差幅度、淡出距离、雪雾、近景雪花） | `css/home.css` 顶部 `--cover-p` 相关规则：`.hero-media` 的 7vh / 1.05→1.16、`::after` 雪雾的 3vh、`#snow-wall` 的 -11vh、`.hero-content` 的 -72px；进度在 `js/ui.js → initScroll()` 的 `updateCover()`（`scrollY / innerHeight`，0.16 阻尼逼近） |
| 首页 5 张轮播卡片 | `index.html` 的 `#coverflowStage` 内 5 个 `<a class="card">`（改图、标签、标题、副标题、跳转链接） |
| 首页「长子宣言」数字与年轮 | 数字：`index.html` 的 `.stats`（`data-count` 控制滚动目标值）；年轮：`#era` 内 6 张 `.era-card`（照片、年代、标题、说明）与底部 `.era-years` 年份按钮；样式在 `css/home.css` 的「长子年轮：横向滚动时间画廊」段，滚动映射 / 年份跳转 / 悬停倾角在 `js/era-scroll.js` |
| 地图区县（名称、简介、这里有什么、代表味道） | `js/map.js` 顶部 `DISTRICTS` 数组（13 个区县市，按 `adcode` 与 `js/map-data.js` 的真实边界对应）；地标详情在 `SPOTS` 数组（`districtId` 指向所属区县，`img` / `desc` / `tags` 控制面板内容） |
| 地图真实轮廓与标签位置 | 重新运行 `python .workbuddy/build_map.py` 生成 `js/map-data.js`（数据源：阿里云 DataV.GeoAtlas `210100_full.json`）；标签微调在脚本的 `STYLE` 里 |
| 古风抽签（24 道食签、分类、签诗、食法、去处） | `js/fortune.js` 顶部 `FORTUNES`（`id / num / level / name / category / poem / tip / place`）与 `CATEGORIES`；弹窗与签筒结构在 `fortune.html`，样式在 `css/fortune.css` |
| 古风抽签的 Tailwind 工具类 | 修改 `fortune.html` / `js/fortune.js` 的 class 后重新编译：`npx tailwindcss@3.4.17 -c .workbuddy/tmp/tailwind.config.js -i .workbuddy/tmp/tw-in.css -o native/css/fortune-tw.css --minify`（`preflight: false`，不引 CDN） |
| 首页视频懒加载 / 省流开关 | `js/ui.js → initHeroVideo`：`scheduleLoad()` 的 280ms 延时、`slowNet` 判定（`saveData` / 2G）、`loadTimer` 12s 超时；片源在 `index.html` 的 `<source data-src>` |
| 盛京交通图（线路、站点、坐标、文案） | `js/traffic.js` 顶部：`LINES`（每条线的 `color / from / to / d / stops / dots / desc / meta`）、`INTER`（15 座换乘站的坐标 `x,y` 与标签 `tx,ty,anchor`）；`d` 是 1200×800 画布上的 SVG 路径。改线色改 `color`；图面尺寸随容器自适应（SVG 按 `viewBox` 缩放），手机端横向滑动的最小宽度在 `css/traffic.css` 的 `@media (max-width: 720px) .traffic-map` 里调 |
| 六宫格卡片与灯箱内容 | `gallery.html` 每个 `.g-card` 的 `data-title / data-desc / data-meta / data-tags / data-img` |
| 美食墙、冬日清单条目 | `street.html` 的 `.food-wall`、`snow.html` 的 `.wish-item[data-wish]` |
| 落雪密度 / 大小 / 速度 | `js/snow.js → init()` 里两处 `createScene(...)` 参数（`area` 越大越稀，`rMin/rMax` 为半径） |
| 鼠标跟随雪花（数量 / 大小 / 存活时间） | `js/snow.js → initCursorSnow()`：`spawn()` 里的 `r / life / a`、`MAX`（上限 150 片）、`steps`（轨迹补点间距 22px）、尾迹雪晶直径系数 `3.4`、自转 `spin`；画布样式在 `css/base.css` 的 `#snow-cursor` |
| 雪花鼠标指针 | 图片：替换 `native/assets/img/cursor-snow.png`（建议 128×128 透明 PNG，雪晶居中、四周留白）；显示尺寸：`css/base.css` 的 `#snow-pointer`（宽高 40px，`margin: -20px 0 0 -20px` 让热点居中）；启用逻辑：`js/snow.js → initSnowPointer()` |

> 说明：`nav.js` 注入的导航与页脚采用根目录相对路径，因此所有 HTML 页面需保持在 `native/` 根目录下；若要放到子目录，请在 `<body data-root="../">` 上补根路径。

---

## 六、功能与交互清单（答辩讲解用）

1. **开场动画「盛京 · 启幕」**（`index.html` + `css/intro.css` + `js/intro.js`，Motion 驱动）：Apple 式极简黑底留白——只有一团极淡的暖光、一行无衬线小字「盛京 · 沈阳」、宋体衬线（`--serif`）且白到暖金渐变的大字「盛京」、一条细金线、两行宋体宽字距联句（上联「山海有情　天辽地宁」、下联「沈水之阳　我心向往」）和一方朱印落款；开场时全站落雪落在画面之上。动效由 `js/vendor/motion.min.js`（Motion v15.0.3 Vanilla，本地化）驱动，借鉴 React Bits 的 SplitText / FadeContent / GradientText：0.28s 起「盛」「京」逐字以克制弹簧落定（bounce 0.1），0.92s 金线自中心展开（expo-out），1.05s / 1.21s 两行联句逐行浮现，1.62s 朱印轻弹落款；2.75s 整体上移 12px、放大 1.5%、微模糊淡出（约 0.9s），同时移除 `html.intro-on` 放行首屏文字入场动画（开场期间首屏文字被按住，避免在幕布后偷偷播完）。全程约 3.7s，**任意点击 / 触摸 / 滚轮 / 按键即可跳过**（退场加速到 0.28s）；脚本失效时 CSS 4.6s 兜底淡出。**系统「减少动态效果」时自动降级为静态定格版**（`html.intro-calm`，完整构图呈现约 2.2s 后淡出，仍可跳过），地址加 `?motion=1` 可强制播放完整动效；Motion 运行时缺失则撤回动画起点、静态呈现约 3s 后淡出。
2. **Apple 式整屏视频首屏**：打开首页即是一屏（`100svh`、无边框、无装帧）铺满到边的沈阳故宫大雪视频，居中依次浮现一行小字「一朝发祥地 · 两代帝王都」、逐字入场的金色衬线大标题「盛京」、副标题、一句说明与两个按钮；底部居中「向下滑动」鼠标滚轮提示，右下角是 `此刻 · 雪落沈阳故宫` 状态与玻璃圆形暂停钮。首屏 `position: sticky` 钉在视口，正文（长子宣言）带圆角与顶部投影自下而上把视频盖住；滚动进度带阻尼写进 `--cover-p`，形成四层视差：远景视频/海报下沉 7vh 并从 1.05 缓推到 1.16、中景雪雾（`::after` 纯 CSS 径向渐变）下沉 3vh 渐渐浮现、前景文案上浮 72px 并缩放淡出、近景失焦大雪片（`#snow-wall`，`snow.js` 的 wall 画布）更快上浮 11vh；右下角状态与底部滚动提示在开始滚动后先于文案退场。这就是封面页与内页的分界：第一屏就是全部，往下才翻开内容。改文案/按钮只动 `index.html` 的 `.hero-content`，首屏样式在 `css/home.css` 顶部。
3. **3D coverflow**（`coverflow.js`）：`perspective: 1400px` + 环形索引；中间卡片正视放大、两侧 `rotateY(±26deg) translateZ(-150px) scale(.82)` 变暗虚化；`pointerdown → pointermove → pointerup` 拖拽超过 62px 切页；点击两侧卡片先居中、点击中间卡片才跳转；圆点、箭头、`←/→` 方向键；**每 4.5s 自动切下一张**——鼠标停在轮播上也不停（只有拖拽中、页面切到后台、轮播滚出视口时暂停），手动点过箭头 / 圆点 / 卡片后重置计时 0.6s 再继续，不会刚点完就被自动切走。
4. **真实轮廓地图 + 十三区县**（`map.html` + `js/map-data.js` + `js/map.js`）：底图改用阿里云 DataV.GeoAtlas 的沈阳市 `210100_full` 行政区划 GeoJSON，经 `build_map.py` 做等距投影与 RDP 简化（容差 0.55px），得到 13 个区县市的真实边界（10 区 + 2 县 + 1 县级市），按 1—13 编号、一区一色。映射到 760×920 竖版画布，贴合沈阳南北狭长的轮廓。桌面端悬停区县/标签出现名称与一句话定位；点击多边形、文字或左侧 13 个色块列表，右侧滑出面板（手机端底部抽屉）：区县模式展示「这里有什么」——5–6 个地标/去处（故宫、帅府、中街、彩电塔、北陵、工业博物馆、东陵、辽博、棋盘山等可继续点开成地标详情，并带「查看所在区县」返回）、代表味道与气质标签；地标模式沿用原有 11 处热点详情。支持 `←/→` 在区县或地标间切换、`Esc` 关闭、键盘 Enter 打开、深链 `map.html#shenhe` / `map.html#gugong`。
5. **六宫格 + 灯箱**（`gallery.js`）：分类筛选（全部 / 世界遗产 / 城市记忆）、hover 图片放大 + 阴影加深、灯箱支持 `←/→/Esc`、点击遮罩关闭、`gallery.html#shuaifu` 锚点自动打开对应大图。
6. **滚动动效**（`ui.js` + `era-scroll.js` + `home.css`）：首页首屏四层视差（见第 2 条）由 `--cover-p` 驱动，进度用 0.16 阻尼逐帧逼近目标，松手后余势收尾、丢帧也不生硬（`prefers-reduced-motion` 下不启用）；**长子年轮横向时间画廊**：桌面端把 `#era` 撑高、内部 `.era-sticky` 钉住一屏，用 Motion 的 `scroll()` 追踪竖向滚动进度（`offset: ['start start','end end']`），1:1 映射为 `.era-track` 的横向位移，六张 16:10 实拍卡片依次居中通过（当前卡片满亮满缩放并亮金边，两侧卡片按 `--near` 降到 94% / 50% 亮度），底部进度线与「01/06」计数同步、计数切换用 Motion 弹簧轻弹，六个年份按钮可平滑跳到对应卡片；卡片悬停参考 React Bits 的 TiltedCard / SpotlightCard——指针倾角（`rotateX/rotateY`）、图片内反向视差、径向高光与内描边，全部走 CSS 变量；手机 / 窄屏 / 减动效 / 矮屏退回原生横向滑动（`scroll-snap` + 年份按钮跳转），不劫持竖向滚动；Motion 不可用时同样自动降级为横向滑动。`IntersectionObserver` 进场（透明度 + 上移 / 左右位移，`--d` 做错峰）；内页首屏图片与 `[data-parallax]` 视差；顶部 3px 滚动进度条；导航滚动后切换毛玻璃态；数字滚动计数。
7. **落雪系统**（`snow.js`）：全站共三层——① 全站固定层细雪（`#snow-ambient`，离屏径向渐变贴图，穿过首屏与所有内页）；② 首页首屏近景失焦大雪片（`#snow-wall`，放在 `.hero-cover` 内，模糊半径 3px、更大更慢，随 `--cover-p` 更快上浮形成前景视差，`prefers-reduced-motion` 下隐藏）；③ **鼠标跟随尾迹**（`#snow-cursor`，桌面鼠标专用）：光标划过时沿轨迹补撒小雪花（每 22px 补点、每点 1–2 片），尾迹同样使用实拍雪晶贴图（`cursor-snow.png`，加载前回退为柔和白点），每片随机朝向并缓慢自转，带轻微重力与左右摆动、约 0.9–1.7s 内淡出缩小“融化”；按下鼠标在光标处爆一小团 12 片；鼠标移出窗口/失焦自动断开轨迹；同时最多 150 片，静止后自动停掉 rAF；触屏与「减少动态效果」不创建该画布；随右上角 ❄ 一键开关一起启停。另含 `ResizeObserver` 自适应、`visibilitychange` 自动暂停、`localStorage` 记住开关。
8. **雪花鼠标指针**（`js/snow.js → initSnowPointer()` + `css/base.css` 的 `#snow-pointer` + `assets/img/cursor-snow.png`）：进入网页后系统指针隐藏，改由一张从实拍雪晶照片抠出的 128×128 透明 PNG（六出晶枝、天然冰晶纹理）以 40px 跟着鼠标；图层带两重 `drop-shadow`（1px 深色描边晕 + 5px 柔和投影），因此在深色页面、红墙和很亮的雪景照片上都看得清；点击时雪晶轻微缩小（`.84`）作反馈，松开恢复；鼠标移出窗口或窗口失焦时淡出。为什么不用 CSS `cursor: url(...)`：Windows 浏览器只支持 32×32 光标图，晶枝细节会糊掉。仅 `any-pointer: fine` 设备启用（手机 / 平板不创建、系统指针保持默认）；图片加载成功后才加 `html.has-snow-pointer` 隐藏系统指针，失败自动回退系统指针；不受 ❄ 落雪开关影响（是指针不是特效），「减少动态效果」下也保留（仅去掉过渡动画）；输入框内同样显示雪晶，点击聚焦后输入光标（caret）正常闪烁。
9. **四门导览**：四行大标题 + 鼠标跟随的悬浮预览图（桌面端，宽 `290px`、4:3，`transform: translate(-50%,-50%)` + lerp 跟随，左右自动翻转并随预览图宽度留间距，不遮挡标题；大小在 `css/home.css` 的 `#gatePreview` 里调）。
10. **盛京交通图**（`map.html#traffic` + `css/traffic.css` + `js/traffic.js`）：地图页下半部分。`js/traffic.js` 用一份数据生成 1200×800 的 SVG——6 条地铁线（1 红 / 2 橙 / 3 粉 / 4 紫 / 9 海之蓝 / 10 苹果绿）、全部 15 座换乘站（两线换乘双环标记）、三座火车站（“铁”字徽标）与桃仙机场，另有浑河、二环 / 三环虚线、盛京故宫金色标记与少量片区地名。入场时线路用 `pathLength="1"` + `stroke-dashoffset` 依次“画”出来，站点与文字随后浮现；悬停图例或线路可单独高亮一条线（其余线路、换乘站变暗），点击图例 / 线路可锁定、再点一次恢复全图；底部信息条同步显示该线起终点、站数、开通时间与一句看点，`aria-pressed` / `aria-live` 同步给读屏。手机端图面横向滑动（`min-width: 820px`），图例横向滚动，信息条改为纵向堆叠。上方 4 个数字（6 条线路 / 218 公里 / 15 座换乘站 / 三站一场）与下方三张卡（三站一场、环线快速路、乘车小贴士）为静态文案，直接改 `map.html` 的 `#traffic` 即可。导航「盛京宫阙」下拉与页脚「更多」、站内搜索都已加入“盛京交通 / 盛京交通图”入口。
11. **古风抽签 · 盛京食签**（`fortune.html` + `css/fortune.css` + `css/fortune-tw.css` + `js/fortune.js`）：在用户提供的「盛京食签」参考稿基础上移植并改良，成为站内独立栏目（导航、页脚、搜索、街巷页味道区入口均已接入）。保留参考稿的视觉与交互骨架：深红宣纸纹理背景、右上弦月弧光、渐变金色大标题、SVG 红漆金纹签筒（5 支露头竹签 + 摇动时升起的「盛京食签」金签）、六类筛选标签、三个主按钮、结果卡片弹窗、24 道食签图鉴、历史记录弹窗与底部 Toast。改良点：① 用本地编译的 Tailwind 工具类（`fortune-tw.css`，关闭 preflight）替换 `cdn.tailwindcss.com`，去掉 Google Fonts 外链，`file://` 离线可用；② 接入站内导航/页脚/全站落雪/雪晶指针；③ 24 道签文数据保留原 `num / level / name / category / poem / tip / place`，分类签加上数量，选中分类后只从该分类里抽；④ 竹签碰撞音效继续用 Web Audio 实时合成（8 次摇筒 + 1 次落签），新增 `localStorage` 记住静音偏好；⑤ 历史记录（最多 30 条）可点击复看签文；⑥ 弹窗焦点陷阱、Esc/遮罩关闭、关闭后焦点还原、`aria-modal` / `aria-pressed` / `aria-live` 完整；⑦ `#lot-08` 深链直达单签，按 `/` 打开站内搜索也能搜到 24 道菜；⑧ 空格键仅在无弹窗且非输入/按钮焦点时触发摇签；⑨ 长菜名（如「八王寺汽水配炸串」）自动降字号防止撑破卡片；⑩ 手机端标题与音效开关不再重叠，主按钮整行、次按钮并排。
12. **按钮弹簧反馈（Motion）**（`js/motion-buttons.js` + `js/vendor/motion.min.js`）：全站主按钮（`.btn` 金 / 描边 / 红、抽签页 `.btn-primary-gold` / `.btn-secondary-gold`）接入 Motion 官方 Vanilla 运行时（v15.0.3，MIT，本地 vendor 无 CDN）。悬停：`y: -5px` 弹簧上浮（stiffness 420 / damping 15 / mass 0.65，实测约 0.6px 过冲后回稳）；按压：`scale: 0.93` 快速下压（520 / 26 / 0.55），松开：弹簧回弹至 1（380 / 9.5 / 0.55，实测峰值约 1.016 后收稳）；`hover()` / `press()` 为 Motion 原生手势，动画可被随时打断并由速度续接。运行时 209KB（gzip 约 72KB）不阻塞首屏：DOM 就绪后 `requestIdleCallback` 空闲加载（1.6s 超时），指针提前落到按钮上会立即加载；`prefers-reduced-motion`、`saveData` 与 2G 网络下整段跳过，退回原有 CSS 过渡；`html.motion-btns` 生效后 `base.css` 把按钮的 CSS 过渡限定为阴影 / 底色 / 文字 / 描边，避免与 Motion 逐帧 transform 双重动画打架；按钮 disabled 时不响应。
13. **细节**：跑马灯无缝循环、城市脉搏条实时显示沈阳时间（固定东八区）、回到顶部、跳转主内容链接、`prefers-reduced-motion` 降级、`focus-visible` 描边、`aria-*` 标注。

---

## 七、兼容性与性能

- 目标浏览器：Chrome / Edge 90+、Firefox 90+、Safari 15+（均支持 `aspect-ratio`、`clamp()`、`backdrop-filter`、`:focus-visible`）。
- 无 CDN、无在线字体、无在线请求：字体使用系统衬线栈（宋体 / 思源宋体 / 华文中宋 → 雅黑 / 苹方）；唯一第三方脚本是本地化的 Motion v15.0.3（`js/vendor/motion.min.js`，MIT），只用于按钮弹簧且按需懒加载。
- 图片统一 `loading="lazy"`（首屏除外），视频 `preload="auto"` + `poster`，被正文盖住大半（约 0.72 屏）即暂停解码；首屏视差只改 `transform` / `opacity` 且由单一 rAF 驱动，进度收敛后自动停止，无布局读写。
- 响应式断点：1080 / 980 / 900 / 720px，另有按高度触发的矮屏适配（`max-height: 640px` 隐藏说明行、缩小标题，保证 1366×600 这类窗口仍是一整屏）；手机端 coverflow 卡片改为 4:5 竖构图、年轮改为原生横向滑动（桌面端才是钉住一屏的竖向滚动驱动）、地图面板改底部抽屉、导航改全屏抽屉。
- 已用 Playwright 驱动 Chrome 在 1440×900、1366×768、1366×600、1280×600、768×1024、390×844、360×740、320×568 下验证：首屏恰好一屏且无横向溢出、正文圆角揭幕、四层视差（`--cover-p` 0→1 时 `.hero-media` 位移 0→63px / 缩放 1.05→1.16、文案上移 0→-72px、雪雾与雪幕按比例联动）、减动效下视差不启用并隐藏雪雾与近景雪、视频滚过约 0.72 屏自动暂停并在回到顶部时恢复、播放/暂停按钮状态、`探索盛京` 锚点贴顶落位；年轮画廊在 1440×900 下为钉住模式（行程 3950px，六张卡片依次精准居中、进度条与 01–06 计数同步、年份按钮跳转、悬停倾角与光斑生效），1366×600 仍能一屏装下，820 / 768 / 390 / 320 与减动效下自动退回原生横向滑动且文字不溢出；另含 coverflow 切换、站内搜索、落雪开关、深链 `index.html#gate` 与全部 10 页的加载 / 溢出检查，均无控制台报错（缺图时的占位提示除外）。

---

## 八、素材来源与版权

- 鼠标指针 `assets/img/cursor-snow.png`：由你提供的实拍雪晶参考图（黑底雪花特写）抠图而来——按亮度转透明度、径向蒙版去掉背景碎点与边缘邻片，统一成冰白色后缩到 128×128 透明 PNG。
- 1956 年歼-5 历史照片 `assets/img/j5.jpg`：2026-12-29 经公开图片搜索获得（快懂百科「歼-5」词条配图），裁切压缩为 1280×732，仅用于课程作业展示。
- 首页视频与海报：来自你提供的 `沈阳大雪_故宫_小红书.mp4`。原片最下方约 80px 有作者署名水印（`SHAN WENFEI ORIGINAL WORKS…`），成片已裁去该条带以保持满屏观感；版权仍归原作者所有（页脚已注明素材来源于公开网络）。
- 其余 18 张景点与氛围照片：2026-12-28 通过公开图片搜索（百度图片）按关键词检索高清原图，挑选无叠加文字的画面后统一裁切为 16:9 并压缩，已全部放入 `assets/img/`（详见「三、图片素材清单」）；版权归各原作者所有，仅用于课程作业展示，若站点对外公开建议登记具体来源或替换为自己拍摄 / 已获授权的照片。
- 洗浴文化页的 `bath-*.jpg`：沿用你此前整理的公开介绍文章场景图与示意素材（见「洗浴文化页新增素材」）。
- 本站仅用于高校课程作业与学习交流，不用于任何商业用途；图片与视频版权归原作者所有。如站点对外展示，建议在页脚或 README 中登记每张图片的来源链接与作者。
- 文中数据（1625 年故宫始建、1636 年盛京定名、1782 年文溯阁落成、2004 年列入世界遗产、“一五”156 项中 6 项落子沈阳、1955 年第一台普通车床、1956 年歼-5 首飞、1986 年第一家破产国有企业等）据公开资料整理，仅作展示；如用于正式发表请再行核对。
- 交通图数据（截至 2026 年 6 月 30 日）：6 条运营线路（1 / 2 / 3 / 4 / 9 / 10 号线）、线网 218 公里、15 座换乘站、“三站一场”，以及各线站数、起终点与开通时间，据沈阳地铁官网新闻（www.symtc.com：3 号线南李官—方家栏段 2026 年 6 月 30 日开通后“线网总里程 218 公里、车站 159 座、换乘站 15 座”）及百度百科、本地宝等公开资料核对整理；票价（2 元起步、7 元封顶）与首末班时间来自公开票务/时刻资料。线路图为手绘式示意，站距、比例与走向不代表真实地理，不作为测绘或出行导航依据；如需权威线路图与实时首末班，请以沈阳地铁官网为准。
