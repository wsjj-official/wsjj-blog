# 网笙久久的博客（Hugo 版）

这是 [www.wsjj.top](https://www.wsjj.top) 的 Hugo 重制版：结构、站点名、文章标题、分类/标签全部沿用旧站 Halo 的数据，
**所有文章访问地址与旧站一模一样**，搜索引擎已收录的链接不需要改。

```
文章：   https://www.wsjj.top/archives/<slug>      ->  content/archives/<slug>.md
分类：   https://www.wsjj.top/categories/<slug>    ->  Hugo term 页面（文章 front matter 里写 slug）
标签：   https://www.wsjj.top/tags/<slug>          ->  同上
归档：   https://www.wsjj.top/archives/  /archives/page/2/
首页：   https://www.wsjj.top/  /page/2/
RSS：    https://www.wsjj.top/rss.xml
```

## 一、本地预览

```powershell
# E:\hugo\hugo.exe 就在仓库上两级目录，也可以自己装一个 hugo
..\..\hugo.exe server --buildFuture --disableFastRender   # 或用已安装的 hugo
# 打开 http://localhost:1313/
```

只构建静态文件：

```powershell
..\..\hugo.exe --gc --minify --baseURL "https://www.wsjj.top/"
# 产物在 public/
```

> 注意：`hugo.toml` 里开启了 `buildFuture`，否则日期晚于构建机时间的文章不会生成。

## 二、部署：GitHub 存源码 + 腾讯云 EdgeOne Pages 发布

GitHub 只当代码仓库用（**不需要开 GitHub Pages**，仓库里也没有 Pages 工作流了）；
真正对外提供访问的是 **腾讯云 EdgeOne Makers / Pages**，国内节点加速，每次 push 自动构建 + 刷新缓存。

### 本地推送（已完成首次）

```powershell
cd E:\hugo\project\wsjj-blog
git add -A
git commit -m "更新内容"
git push
```

> 国内直连 GitHub 会 reset，本机已配好：
> `git config --global http.https://github.com.proxy http://127.0.0.1:7897`（Clash 端口）
> `git config --global http.sslBackend openssl`（schannel 走代理会 handshake 失败）

### EdgeOne Pages 配置

仓库根目录的 `edgeone.json` 已经写好，EdgeOne 会自动识别这是 Hugo 项目并采用：

```json
{
  "buildCommand": "hugo --gc --minify --cleanDestinationDir",
  "outputDirectory": "public",
  "hugoVersion": "0.170.1"
}
```

控制台操作：

1. **EdgeOne 控制台 → Makers/Pages → 新建项目 → 导入 Git 仓库**，选 `wsjj-official/wsjj-blog`，分支 `main`；
2. 构建配置保持默认即可（它已能识别 `hugo.toml`，并用预装的 Hugo Extended 构建；
   `edgeone.json` 里 `hugoVersion` 会把版本钉到 0.170.1，和本地一致）；
3. **加速区域**选「中国大陆」（域名 `wsjj.top` 已有备案：蒙ICP备2022001904号-2）；
4. 首次部署完会给一个 `xxx.edgeone.app` 的预览域名，先在预览域名上验收；
5. **自定义域名**里绑定 `www.wsjj.top`，按提示把 DNS 的 `www` 改成 EdgeOne 给的 CNAME 记录；
   证书由 EdgeOne 自动签发，开启强制 HTTPS；裸域 `wsjj.top` 可以再做 301 到 www。

> 为什么不用 GitHub Pages：国内访问 `*.github.io` 不稳定，且 Pages 不能绑国内加速；
> EdgeOne Pages 每次构建完会自动刷新边缘缓存，文章更新即时生效。

### 上线后

- 在百度搜索资源平台 / Google Search Console 重新提交 `https://www.wsjj.top/sitemap.xml`
  （地址没变，一般不需要改收录规则）；
- 旧 Halo 服务器先别关，确认新站正常后再停；
- 需要回滚时直接 `git revert` / `git reset` 后 push，EdgeOne 会重新构建上一版。

## 三、目录说明

```
hugo.toml                 站点配置（baseURL、菜单、每页 10 篇、RSS 输出到 /rss.xml）
edgeone.json              EdgeOne Pages 构建配置（构建命令 / 输出目录 / Hugo 版本）
content/archives/         220 篇在架文章 + 1 篇草稿，文件名 = URL 里的 slug
content/categories/       161 个分类的标题（目录名 = 分类 slug）
content/tags/             271 个标签的标题（目录名 = 标签 slug）
content/about.md          关于（正文取自 Halo 数据库的「关于我」单页）
content/message-board.md  留言板（/message-board/）
content/tages.md          旧站少写一个 g 的 /tages 地址，保留不 404
content/moments.md        日志 /moments/（渲染 data/moments.yaml）
content/links.md          友链 /links/（渲染 data/friendlinks.yaml）
content/photos.md         图库 /photos/（渲染 data/photos.yaml）
data/                     slug → 显示名、分类标签总览、评论、日志、友链、图库
layouts/                  手写主题（无第三方主题依赖）
assets/css/               样式 + 代码高亮（Hugo Pipes 压缩并加指纹）
assets/images/touxiang.png 作者头像源图（1200x1200，构建时自动缩到 176px，输出 ~30KB）
tools/import_halo.py      从 Halo 导出的 Markdown 生成 content/archives + 分类/标签页
tools/extract_halo_db.py  从 Halo 备份 extensions.data 导出 JSON
tools/import_halo_extras.py  导入评论 / 日志 / 友链 / 图库 / 关于页 / 附件
tools/check_urls.py       对比旧站 sitemap，验证 URL 没有变化
static/lib/aplayer/       APlayer 1.10.1（从旧主题备份里取的，随机音乐用）
static/js/music.js        随机音乐播放器逻辑（Meting 接口 + 多接口回退）
layouts/partials/music.html  音乐播放器挂载点（配置在 hugo.toml 的 [params.music]）
static/live2d/            Live2D 看板娘：waifu.css / waifu-tips.js / live2d.min.js / chunk/（live2d-widgets 1.0.1）
static/live2d/models/     自托管模型（fghrsh 结构：model_list.json + model/<名字>/）
tools/fetch_live2d_models.py  从上游拉模型到 static/live2d/models/（可只下指定模型）
layouts/partials/live2d.html 看板娘挂载点（配置在 hugo.toml 的 [params.live2d]）
layouts/partials/comments.html Twikoo 评论挂载点（envId 在 [params.twikoo]）
layouts/partials/favicon.html 浏览器标签图标（touxiang.png → 32/64/192/180）
layouts/index.json        站内搜索索引（/index.json，220 篇，约 145KB）
static/js/search.js       站内搜索前端（/ 或 Ctrl+K 唤出）
static/js/twikoo.all.min.js  Twikoo 客户端（自托管，1.6.44）
static/CNAME              GitHub Pages 自定义域名
static/upload/            备份里留存的本地图片（头像、字体等）
.github/workflows/        GitHub Actions 自动部署
```

## 四、以后写新文章

```powershell
hugo new archives/my-new-post.md
# 生成 content/archives/my-new-post.md -> 访问地址 /archives/my-new-post/
```

想沿用旧站的数字编号地址，把文件名改成 `177.md` 即可，地址就是 `/archives/177/`。

分类和标签要写 **slug**（不是中文名），例如：

```yaml
categories: ["linux教程", "centos"]
tags: ["linux", "nginx"]
```

完整的 slug 列表见 `data/category_names.yaml`、`data/tag_names.yaml`（slug: 显示名）。
新建一个旧站没有的分类时，Hugo 会自动生成 `/categories/<slug>/` 页面，不需要额外文件。

## 五、从 Halo 数据库备份里补全的内容

除了文章，旧站的评论、日志、友链、图库、关于页都在备份里，已经一并迁移过来了：

| 内容 | 来源 | 落地位置 |
| --- | --- | --- |
| 220 篇在架文章 / 1 篇未发布草稿 | `content.halo.run/posts` | `content/archives/*.md`（草稿带 `draft: true`） |
| 历史评论 65 条 + 回复 49 条 | `content.halo.run/comments`、`replies` | `data/comments.yaml`，直接渲染在文章页底部 |
| 日志 8 条 | `moment.halo.run/moments` | `data/moments.yaml` → `/moments/` |
| 友链 34 个 / 2 个分组 | `core.halo.run/links` | `data/friendlinks.yaml` → `/links/` |
| 图库 1 张 | `core.halo.run/photos` | `data/photos.yaml` → `/photos/` |
| 关于我正文 | `content.halo.run/singlepages`（slug=about） | `content/about.md`（原样 HTML） |
| 本地图片 / 字体 | `workdir/attachments/upload` | `static/upload/` |

备份目录形态（Halo 2 的备份包）：

```
20261130162259-backup-ocqyfcpt/
├── extensions.data          全部内容（一个 300MB 的 JSON 数组，元素为 base64 编码的扩展对象）
└── workdir/
    ├── attachments/upload/  附件实体文件
    ├── themes/              theme-dream2-plus、theme-earth
    └── plugins/             插件 jar 与配置
```

重新导入：

```powershell
python tools\extract_halo_db.py --src "<备份目录>\extensions.data" --out E:\hugo\_halo_extract
python tools\import_halo_extras.py --src E:\hugo\_halo_extract --attachments "<备份目录>\workdir\attachments\upload"
hugo --gc --minify
```

> `extensions.data` 里被删除的两篇文章（《2025款拯救者Y9000P黑苹果EFI分享》《未命名文章》）正文已不存在，
> 只剩索引记录，无法迁移；未发布的《原神服务器搭建教程》同样只有元数据。

## 六、随机音乐（歌单可见版）

旧站 Dream2 Plus 的「音乐模块」配置（备份 `configmaps/theme-dream2-plus-configMap` → `sidebar`）：

```json
{ "music_mode": "playlist", "netease_playlist_id": "8043180114", "music_config": "" }
```

### 为什么之前「不显示歌单」

用的是 APlayer 的 `fixed: true`。APlayer 1.10 的 fixed 模式会把 `.aplayer-info` 内侧直接写成
`style="display:none"`，只留封面和一个折叠箭头——看起来就是一个空白播放条，歌单要点那个小箭头才出来。
（浏览器里实测：`info display=none w=0`，`list li=217` 其实已经在 DOM 里。）

现在改成 **APlayer 普通模式 + 自己把容器 fixed 到左下角**：封面 / 标题 / 作者 / 进度 / 按钮 / 歌单都是正常渲染，
页面里实际跑出来是 `info display=block w=324`、`list display=block li=217`。

### 位置与外观

- 左下角，默认 **66×66 的专辑封面**（上面是播放按钮），只露这一小块；
- 展开/收回**由 CSS `:hover` 控制**，没有 JS 延时：鼠标移入立刻变 340px 完整播放条，移出立刻收回（宽度过渡 0.16s）；
- 歌单默认收着（`listFolded = true`），鼠标移入后点播放条右侧的 `≡` 展开/收起；
- 右侧那个 `.aplayer-miniswitcher` 小箭头已隐藏；
- 配色全用 APlayer 默认，不覆盖。

> 之前收回慢是因为 JS 里写了 `mouseleave` 后等 800ms 再 `setMode('mini')`，再叠加 APlayer 自己的动画；
> 现在改用纯 CSS 的 `.is-mini:hover`，移出即时收回，也不会有 setMode 反复切换导致的卡顿。

### 配置（`hugo.toml`）

```toml
[params.music]
  enable = true
  server = 'netease'
  type = 'playlist'
  id = '8043180114'     # 歌单 ID
  order = 'random'
  volume = 0.6
  lyric = false         # 关歌词（true 则显示滚动歌词）
  listFolded = true     # 默认不展开歌单
  mini = true           # 窄条模式：只显示专辑封面 + 播放按钮（移入展开）
  themeColor = '#2b7a78'
  api = 'https://api.injahow.cn/meting/?server=:server&type=:type&id=:id'
  # playlist = 'music/playlist.json'   # 用本站歌单快照，见下
```

### 关于「完全不请求外站」

歌单接口可以换成本站文件，音频做不到（除非自己托管 mp3）：

```powershell
python tools\gen_music_playlist.py        # 抓 217 首 -> static/music/playlist.json（51KB）
# 然后 hugo.toml 里打开：playlist = 'music/playlist.json'
```

- 开启后前台**不再请求 Meging 接口**，歌单名/歌手直接从本站 JSON 读；
- 音频 URL 用网易云官方直链 `music.163.com/song/media/outer/url?id=<songId>.mp3`（实测 200 / audio-mpeg），
  也就是只向网易云 CDN 要音频，不再经过第三方代理；
- 想让封面也不外链：`python tools\gen_music_playlist.py --cover none`；
- 真要做到 0 外链，得把 mp3 放进 `static/music/` 再把 JSON 里的 `url` 改成本地路径（每首歌几 MB，仓库会很大）。

### 其他

- 播放器是点击后才加载音频，不会自动播放，也不预载；
- 接口挂了会自动回退到 `qijieya.cn`；再挂就只在控制台报错，不影响页面。

## 七、Live2D 看板娘（自托管模型 + live2d-widgets 1.0.1）

旧站是 Halo 插件 **PluginLive2d 2.2.0**（作者 LIlGG，仓库 `LIlGG/plugin-live2d`）。
我查了上游：**2.2.0 已经是最新 release**（2026-07-28），备份里装的就是最新版，作者 2026-11 还在更新仓库，但没有比 2.2.0 更新的版本。

那个插件是 Halo 的 Java 插件（后端 + 前端打包），静态站跑不了，所以前端换成它同一生态的
**live2d-widget（stevenjoezhang/live2d-widget）**，并已从备份里那版 **v0 升级到 v1.0.1**（npm `live2d-widgets@1.0.1`）：

- v0 → v1 的变化：ES module 化、`apiPath` 标记废弃改用 `cdnPath`、新增 `models` 内联模型表、`cubism5Path`（支持 Cubism 3/4/5 模型）、`drag`、`showToggleAfterQuit`、`logLevel`。
- 位置、外观、工具、台词、默认形象都与旧站对齐；**模型文件改成本站自托管**，不再请求 `api.fghrsh.net`。

### 配置（`hugo.toml`）

```toml
[params.live2d]
  enable = true
  cdnPath = 'live2d/models/'   # 本站模型目录（static/live2d/models/）
  modelId = 0                  # 0 = Potion-Maker/Pio（旧站的「模型 1」）
  modelTexturesId = 52         # 旧站的「材质 53」= school-2017-costume-yellow（api 是 1 基，这里 0 基）
  tools = ['asteroids', 'switch-model', 'switch-texture', 'photo', 'info', 'quit']
  drag = true
  mobile = false               # 手机上不加载
  # cubism5Path = 'https://cubism.live2d.com/sdk-web/cubismcore/live2dcubismcore.min.js'  # 加 Cubism3+ 模型时才需要
```

位置：

- **看板娘：右下角贴底**，`html body #waifu { right: 0 }` + `bottom: 0`（原样式是左下角，这里提权覆盖），可拖动；
- **工具菜单：画布左侧**，`html body #waifu #waifu-tool { left: -10px }`（原样式在右侧）；
- **折叠标签「看板娘」：贴右边**，`margin-right: -100px` 滑出 / 悬停露 30px（原样式贴左边）；
- **随机音乐：左下角**（APlayer 原生位置）。

各占一角，互不遮挡，所以看板娘不需要上抬。

> 为什么音乐改不到右下：APlayer fixed 模式真正定位的是它内部生成的 `.aplayer-body`
> （`position:fixed; left:0; right:0; max-width:400px; z-index:99`），外面容器的 `left/right` 不影响视觉，
> 强行改还会让「播放列表」和播放条错位。真要放右下，得同时覆盖 body：
> `html body .aplayer.aplayer-fixed .aplayer-body { left: auto; right: 16px; }`
> ——但那样就和右下角的看板娘叠在一起了。

### 模型（本站文件，46.6 MB / 234 个文件）

结构完全按 fghrsh/live2d_api 来，所以换模型 = 换目录：

```
static/live2d/models/
├── model_list.json                     模型清单（顺序 = modelId）
└── model/
    ├── Potion-Maker/Pio/               modelId 0（默认，87 套衣服）
    ├── bilibili-live/22/               modelId 1
    ├── bilibili-live/33/               modelId 2
    └── KantaiCollection/murakumo/      modelId 3
```

加/换模型：

```powershell
python tools\fetch_live2d_models.py --list                       # 看上游有哪些模型、多大
python tools\fetch_live2d_models.py --models "Potion-Maker/Tia"   # 只下指定模型（含 textures/motions/贴图）
```

脚本会自动重写 `model_list.json`（模型顺序即 `modelId`）。也可以直接把任意符合 Cubism 2 规范的模型目录丢进
`static/live2d/models/model/<名字>/`，并在 `model_list.json` 的 `models`/`messages` 里补一行。
想瘦身：删掉不用的 `model/<名字>` 目录后重跑脚本，或只留 Pio（约 40 MB，其中 87 张衣服贴图占大头）。

> 旧站访客的「换过模型」选择存在 `localStorage`（同域名会沿用）。因为旧站是 api 1 基、本站是 0 基，
> 首次加载时 `autoload.js` 会把 `modelId 1 → 0`、材质 `53 → 52` 迁移一次，观感不变。

### 上游支持、但我们没用的东西

- **AI 聊天**（旧插件 `isAiChat: true`，接 Halo AI Foundation + qwen3-235b，人格「小久久」）：需要后端代理 + API Key，静态站没有，未迁。
- **hitokoto 工具**：旧站配置里没开，这里也没开；想要就在 `tools` 里加 `'hitokoto'`。
- **Cubism 3/4/5 模型**：填上 `cubism5Path` 即可，模型换成 `.model3.json` 那类。
- 旧插件的前端是 PixiJS 重写版（带 AI 聊天面板），本仓库用的是官方 live2d-widget v1，工具和数据格式一致。

## 八、迁移说明 / 已知差异

- **URL 完全对齐**：`tools/check_urls.py` 对比旧站 sitemap，文章、分类、标签地址一条不差；
  新增的只是分页页 `/archives/page/N/`、`/categories/x/page/N/`（旧站也有，只是不写进 sitemap）。
- **`/archives/1` 保持草稿**：数据库里这篇《利用docker在Linux或Windows上部署原神私服》是未发布状态，
  所以在 `content/archives/1.md` 里标了 `draft: true`，想发布把它删掉即可。
- **图片**：文章里 1000 多处图片指向对象存储 `cos.wsjj.top`，原样保留，不受切流影响。
  另有 13 处 `/upload/...` 本地图片在旧站上就已经 404（那批文件不在备份里），需要的话自行换成 COS 链接。
- **评论**：历史评论是静态归档渲染（不依赖数据库），页面底部会注明「旧站历史评论」。
  如果想恢复可提交的新评论，在 `hugo.toml` 的 `[params.twikoo]` 填 `envId`、`enable = true` 即可挂上 Twikoo。
- **`/tages`**：旧站这个拼错的地址存在过，这里保留为标签总览页，避免老链接 404。

## 九、重新导入文章（换了文章夹/改了标题时）

```powershell
python tools\import_halo.py --src "E:\hugo\博客所有文章" --dry-run   # 先看报告
python tools\import_halo.py --src "E:\hugo\博客所有文章"             # 正式生成
python tools\check_urls.py                                           # 校验 URL 有没有变
```

脚本会读取每篇文章 front matter 里的 `permalink` 作为 slug，并按 `data/*.yaml` 把分类/标签名换成旧站 slug。

## 十、评论（Twikoo，自建）

服务器上用的是 Docker 版 Twikoo，反代地址 `https://twikoo.wsjj.top`。

### 容器改成开机自启

```bash
# 查看状态（原来 RestartPolicy 是 no，所以重启后要手动起）
docker inspect -f '{{.HostConfig.RestartPolicy.Name}}' twikoo

# 改成 unless-stopped（不会影响正在跑的容器和数据）
docker update --restart unless-stopped twikoo
```

实测结果：

```
容器 twikoo (imaegoo/twikoo)  →  restart=unless-stopped
数据目录 /root/data ←→ /app/data（bind mount，重启/重建都不丢）
反代 POST https://twikoo.wsjj.top → 200，客户端版本 1.6.44
```

> `unless-stopped` 和 `always` 的区别：手动 `docker stop` 之后，`unless-stopped` 不会在重启时把它拉起来，
> 更适合"我自己停的时候别自动起"的场景。同机其它容器（openresty / mysql / halo）本来就是 `always`。

### 博客侧配置

```toml
[params.twikoo]
  enable = true
  envId = 'https://twikoo.wsjj.top'
  jsUrl = 'js/twikoo.all.min.js'   # 客户端自托管，不依赖 jsdelivr
```

- `path` 用**完整地址**分组：`window.location.origin + pathname`（`https://www.wsjj.top/archives/5`）。
  同一个 Twikoo 实例还给 `sbmihoyo.com` 用时，两边即使都有 `/archives/5` 也不会串评论；
- **旧站 Halo 的 114 条评论（65 条评论 + 49 条回复）已经通过 Twikoo 接口导入**，`url` 统一为
  `https://www.wsjj.top/archives/<slug>`，`created` 保留原始时间，博主回复带 `wsjj-blog@qq.com` 所以显示「站长」标签；
- 导入后静态「历史评论」块默认关闭（`[params.twikoo] showStaticComments = false`），想同时显示改 `true`；
- 另外那 21 条挂在 `path="/"` 上的评论是 **sbmihoyo.com** 的（内容都在聊米哈游），跟本站无关，保留原样不动；
- 历史评论（Halo 导出的）仍以静态块显示在 Twikoo 上方，标题是「历史评论」，新的在「发表评论」；
- openresty 那边把 `Access-Control-Allow-Origin` 回显成请求来源，所以 http://localhost 也能本地联调；
  想收紧的话可以在反代里改成白名单（只放 `https://www.wsjj.top`）。

## 十一、站内搜索

纯前端实现，不依赖第三方搜索服务：

- 构建时生成 `/index.json`（`layouts/index.json`）：220 篇文章的标题、链接、日期、分类、标签、正文前 240 字，约 145KB；
- 右上角放大镜按钮，点开是搜索面板；快捷键 `/` 或 `Ctrl/Cmd + K` 唤出，`↑`/`↓` 选择，`Enter` 打开，`Esc` 关闭；
- 匹配规则：按空格分词，要求**每个词都命中**（标题/标签/分类/正文），标题命中权重最高，最多显示 12 条，命中词高亮。

想换索引字段：改 `layouts/index.json`；想改样式：`.search-*` 那一段 CSS。

## 十二、页脚访问统计

`[params] stats = true` 控制开关，页脚显示：

```
总访问 N 次 · 访客 N 人 · 本页阅读 N 次
```

用的还是旧站那套 **busuanzi**（不蒜子）：`https://busuanzi.ibruce.info/busuanzi/2.3/busuanzi.pure.mini.js`，
数值按域名统计，域名还是 `www.wsjj.top`，所以会接着旧站的累计数往下走，不会从 0 开始。
脚本 3 秒内没拿到数据就保持隐藏，不会在页脚留一排 `0`。

> 本地 `hugo server` 下看到的是 `localhost` 这个公共计数器（数字很大），以线上为准。
> 想要更准的自建统计（UV/PV/来源）可以换 Umami / Plausible，需要单独部署，这里先用零依赖的方案。
