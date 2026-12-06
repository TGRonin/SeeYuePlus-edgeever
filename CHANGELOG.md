# 更新日志

本文件记录 SeeYue Plus Skin（EdgeEver 插件）的所有版本改动。

版本号用 `0.MINOR.PATCH`：**PATCH** 修样式细节，**MINOR** 改结构或新增能力。
格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)：每版先写**触发**（哪次实机反馈/什么问题），再按 `新增 / 修复 / 变更 / 移除` 分组。

**版本速览**

| 版本 | 一句话 | 日期 |
|---|---|---|
| **0.2.1** | 作者改为 TGRonin、根目录补 manifest（支持贴仓库地址安装） | 2026-12-06 |
| **0.2.0** | 无序/任务列表层级线对齐符号圆心 | 2026-12-06 |
| **0.1.9** | 表格宽度交回宿主，插件不再插手 | 2026-12-06 |
| **0.1.8** | 宽表不再被压窄、斑马纹错位修正 | 2026-12-06 |
| **0.1.7** | 网格叠到内容之上、底色改合成色 | 2026-12-06 |
| **0.1.6** | 表格改为主题的实色观感 | 2026-12-06 |
| **0.1.5** | 层级线对徽章圆心、表格圆角修好 | 2026-12-06 |
| **0.1.4** | 网格改独立伪元素层 | 2026-12-06 |
| **0.1.3** | 网格固定 20px 瓦片 | 2026-12-06 |
| **0.1.2** | 有序列表改徽章、表格 wrapper 去底 | 2026-12-06 |
| **0.1.1** | 首轮实机反馈的 6 个问题 | 2026-12-06 |
| **0.1.0** | 首个可用版本 | 2026-12-06 |

---

## [未发布]

### 待办

- 马克笔 `==高亮==` 的半高高亮（`box-shadow: 0 -.85em 0 0 inset`）—— 等 EdgeEver 支持 `mark` 节点；令牌 `--sy-mark` 已保留。
- 脚注 `[^1]` 上标与文末脚注区 —— 等宿主支持脚注节点；令牌 `--sy-footnote*` 已保留。
- 标题等级提示改用字形图标 —— 需引入 remixicon 或内联 SVG 字体。
- 代码块行号、当前行底色。
- 表格工具栏（全宽 / 自适应切换），需宿主 UI 钩子。

---

## [0.2.1] — 2026-12-06

> 触发：在客户端「从链接安装」里贴仓库地址报 `Repository manifest request failed with HTTP 404`；装完发现插件列表里的作者显示 `seeyue-edgeever`。

### 修复

- **作者名**：`author` 由 `seeyue-edgeever` 改为 `TGRonin`（客户端插件列表、市场条目显示的就是这个字段）。
- **仓库地址安装 404**：宿主在「贴仓库地址」时只读**仓库根目录**的 `manifest.json`（`github-plugin-distribution.ts:141-157`），本仓库原先只有 `plugin/manifest.json`，三条探测（GitHub contents API + raw HEAD/main/master）全部 404。现在根目录补一份**逐字节相同**的 `manifest.json`，两条安装路径都可用。

### 变更

- 版本 `0.2.0 → 0.2.1`。改 `author` 会改变 manifest 字节，而 `assertReleaseManifest` 要求「根 manifest」与「Release 附件里的 manifest」深度相等，因此必须随新 Release 一起发布；`main.js` / `styles.css` 无改动。
- `tools/scope-audit.mjs` 增加第 4 项检查：根目录与 `plugin/` 两份 manifest 必须逐字节一致，并校验 `entry === "./main.js"`、打印 `author`。
- README「安装」重写为两条路径对照（仓库地址走 Release 附件、manifest 地址走仓库文件），并写明根目录那份 manifest **不能**当 manifest 地址用（根目录没有 `main.js`）。
- README 其余：目录结构补根 manifest、四个成功信号标记 v0.2.1 与作者名。

### 仓库（首次纳入版本管理）

- `plugin/`（清单 + 脚本 + 样式）、`tools/`（本地服务器 + 两个自检）、`README.md`、`CHANGELOG.md`。
- 采用 **MIT** 许可证（`LICENSE`，Copyright © 2026 TGRonin）。上游 SeeYuePlus 未声明许可证、本仓库不含其源码，区别与署名写在 README「许可证」一节。
- 本地开发文档 `docs/`（5 份）保留在仓库目录树中，但已列入 `.gitignore`，不随仓库分发。

---

## [0.2.0] — 2026-12-06

> 触发：无序列表与任务列表的层级线整体偏在符号右侧，不落在图标正下方。

### 修复

- 无序 / 任务列表的层级线 `left: -3px → -0.95em`。实测 `::marker` 由浏览器绘制，圆心在嵌套列表左缘左侧约 **15px**（16px 字号），不是原先假设的 3px；改用 `em` 后随「正文字号」设置等比缩放，18px / 20px 下仍对齐。
- 有序列表的线保持不变（`-18px` / 三级 `-17px` 本就对着徽章圆心，逐像素核对过）。

### 备注

- 自检：138 个选择器全部在编辑器作用域内，`styles.css` 31,422 字节。

---

## [0.1.9] — 2026-12-06

> 触发：决定「表格宽度保持软件默认，不对其做任何更改」。

### 移除

- `.tableWrapper` 的 `width: fit-content`、`min-width: 50%`、`max-width: 100%`、`margin: 1.5rem auto 0`。
- `table` 的 `table-layout`、`width`、`min-width`。
- `th` / `td` 的 `width`、`max-width`、`min-width`。
- `.edgeever-editor` 上的 `--editor-content-max-width: min(1500px, 92%)`（版心回到宿主默认 880px）。
- 三套配色里的 `--sy-table-cell-min` 令牌（已无引用）。

### 保留

- 表格外观：底色、单元格边框、内距（6×12 / 6×12 / 10×16）、表头底色与字色、表头下边线、斑马纹、圆角与外框阴影、`50vh` 框内滚动 + 表头吸顶、表内滚动条。

### 备注

- 宽度、列宽、9 列以上切 `fixed` 还是 `auto`、什么时候出现横向滚动，全部交回 EdgeEver，皮肤不再与宿主算法打架。

---

## [0.1.8] — 2026-12-06

> 触发：宽表明明放得下仍被迫横向滚动；Salt 配色下斑马纹与主题相反。

### 修复

- **宽表被压到 50%**：`.tableWrapper` 是 `width: fit-content`，而表格写的是 `width: 100%`——百分比宽度在父级内在尺寸计算中按 `auto` 处理，wrapper 算不出表格需要多宽，只能退回 `min-width: 50%`。改为 `table { width: auto; min-width: 100% }`（`min-width` 用百分比不参与父级内在尺寸计算，所以窄表仍能填满且不死循环）。
- **斑马纹错位**：ProseMirror 的表头是第一行 `<tr>`，没有独立 `thead`，`tbody tr:nth-child(even)` 会命中第一条数据行。改为 `:nth-child(even of tr:not(:has(th)))`，只数表体行。

### 备注

- `:nth-child(An+B of S)` 需要 Chromium 111+；不支持时表现为「没有斑马纹」，不会错位。
- 0.1.9 随后按需求撤销了本版的宽度改动。

---

## [0.1.7] — 2026-12-06

> 触发：表格里看不到网格；三套配色的编辑器底色与 Typora 不一致；9 列表格被迫滚动。

### 修复

- **网格画在内容之上**：主题的 `#write::before` 是 `z-index: 0` 的绝对定位层，盖在文字、表格、代码块**上面**（8% 透明度）；表格本身是实色，网格线是在它上面画过去的。此前理解成「表格透明 → 网格透出」，方向错了。网格层 `z-index: -1 → 0`，表格恢复实色。
- **编辑器底色改成「毛玻璃合成色」**：此前取的是 `--interface-default-bg-color`（`#fff` / `#e4eddf80` / `#2e3440`），但主题启用了 `frosted-glass.css`——`html` 铺背景色 + 径向渐变，`#write` 再盖一层半透明 + blur，可见色是两层叠加。取截图实测值：Pure `#f5f9fe`、Salt `#eff5f3`、Dark `#242a36`。
- **宽表误判**：宿主对 9 列以上强制 `table-layout: fixed` + 列宽 `clamp(4.5rem, 24cqi, 12rem)`，与内容无关；叠加版心只有 880px。本版改为 `table-layout: auto !important`、清掉单元格宽度 clamp、版心提到 `min(1500px, 92%)`。（后续于 0.1.9 撤销）

---

## [0.1.6] — 2026-12-06

> 触发：要求按 SeeYue 三套主题的表格显示方式完整对齐。

### 变更

- 表格底色改回**实色**（上一版为看网格而做的 30% 透明，偏离主题；参考图里表格内部也没有网格线）。
- 外框从 `table` 移到 `.tableWrapper`：`width: fit-content` + `min-width: 50%` + `max-width: 100%`，圆角 3 / 3 / 8px，阴影按配色（参：`border-collapse: collapse` 的表格不吃 `border-radius`）。
- 表头改实色底并加 `position: sticky; top: 0`（吸顶需要不透明，否则内容透出来）。
- 长表格 `max-height` 按配色 `50vh / 50vh / none`，配合吸顶实现「超高时框内滚动、表头不动」。
- 表内滚动条跟随皮肤（5px，横向纵向都管）。

### 修复

- 暗色配色对齐主题原值：表头底 `#343b49 → #3b4252`、内距 `10px 16px`、偶数行 `rgba(255,255,255,.02)`。

---

## [0.1.5] — 2026-12-06

> 触发：层级线要落在图标正下方；表格观感与主题截图仍有差距。

### 变更

- 有序列表层级线改为对齐徽章圆心：一级→二级 `-18px`（徽章 `left: -26px`、宽 16 → 圆心 -18），二级→三级 `-17px`。
- 表格圆角与外框阴影从 `table` 移到 `.tableWrapper`（`collapse` 下 `border-radius` 不生效）。
- 暗色表头底色改回主题原值 `#3b4252`。

---

## [0.1.4] — 2026-12-06

> 触发：网格在表格行、连续回车处仍然「拉伸过长」。

### 变更

- 网格改为独立伪元素 `.ProseMirror::before`（`position: absolute; inset: 0; z-index: -1`），照主题 `#write::before` 的写法；删除元素自身背景上的 `background-image` / `background-size` / `background-attachment: local`。
- 结果：网格边界由正文块的盒子决定，不再被元素撑高带跑，也不再随滚动位移。

### 保留

- 固定 20px 瓦片、`min-height: 0`、左右各 16px 外扩（包住 `H2` 提示）。

---

## [0.1.3] — 2026-12-06

> 触发：网格仍会被拉伸；列表竖线与图标没对齐。

### 变更

- 网格从 `repeating-linear-gradient` 改为双向 `linear-gradient` + `background-size: 20px 20px` 固定瓦片，瓦片尺寸不再由元素尺寸决定。
- 层级线改用主题原值：有序 `ol ol::before { left: -12px }`、无序 `ul ul::after { left: -11.5px }`（0.2.0 再按实测圆心修正）。

---

## [0.1.2] — 2026-12-06

> 触发：表格下仍看不到网格、网格拉伸到面板外；有序列表显示错误。

### 修复

- **表格挡住网格**：不透明底不在 `table` 上，而在宿主给表格套的 `.tableWrapper`（`background: #fff` / 暗色 `var(--workspace-editor)`）。改为清空 wrapper 的底色、边框、圆角、阴影。
- **网格撑满整个面板**：宿主 `.ProseMirror { min-height: 100% }`，因此网格永远占满面板。覆盖为 `min-height: 0`，网格止于文档末尾；同时左右各 `-16px` 外扩 + `padding` 抵消，把 `H2`–`H6` 提示包进网格。
- **有序列表符号方向错**：Plus 的有序列表不是 `1. / A. / a.`（那是**原版** See Yue 的做法），而是 `counter` + `li::before` 徽章（`list.css:27-129`）。按原值重写：一级实心药丸、二级半透明小圆、三级纯色数字，并隐藏原生 `::marker`。
- 层级线不再用 `border-left`（会压在徽章上），改为绝对定位伪元素。

---

## [0.1.1] — 2026-12-06

> 触发：装进客户端后的 6 个实机问题。

### 修复

- **标题左侧色块过长**：`border-left` 的高度等于行高盒（1.3 行高 ≈ 比字高大一圈），改为背景渐变 `4px × 1.05em`、`background-position: 0 50%`，垂直居中并随字号缩放。
- **等级提示落在网格外**：网格从正文栏挪到编辑器面板，`H2`–`H6` 提示随之落在网格内（0.1.2 又收回正文栏并外扩，因为面板会被撑满）。
- **表格内加粗看不见**：宿主硬编码 `.ProseMirror td strong { color: #111827 }` 与 `:root.dark … { color: #f3f4f6 }`——软件暗色 + 皮肤浅色时，加粗被刷成近白色。改为单元格 `color: var(--sy-text) !important`、加粗 `color: inherit !important; font-weight: 700 !important`。
- **表格挡住网格（第一版尝试）**：表格与表头降为半透明（0.1.2 找到真正原因后撤销）。
- **有序列表**：补 `list-style-type` 分层（`decimal / upper-alpha / lower-alpha`，0.1.2 判定方向错误并重写为徽章）。
- **引用块被软件设置盖住**：宿主的「引用样式」由 `data-note-quote-style`（`dashed` / `accent-bar` / `minimal-rule`）驱动，选择器比皮肤高一层。选择器补上 `[data-note-quote-style]` 锚点，背景 / 边框 / 内距 / 圆角 / 阴影 / 颜色全部 `!important`。

### 移除

- 马克笔（`==高亮==`）与脚注（`[^1]`）的样式：Typora 扩展语法，EdgeEver 没有对应节点，写了只显示原文。令牌 `--sy-mark`、`--sy-footnote*` 保留备用，并记入待办。

### 备注

- 版本号 `0.1.0 → 0.1.1`，覆盖安装同 id 即可。

---

## [0.1.0] — 2026-12-06

> 首个可用版本：从需求确认到可安装的插件包。

### 新增

- `plugin/manifest.json`：`type:"plugin"`、`apiVersion:"2"`、`settingsUi:"host"`，权限 `ui:commands` / `ui:notices` / `storage`，中英双语名称与描述。
- `plugin/main.js`：在 `.edgeever-editor` 上维护 `data-seeyue`（`pure` / `salt` / `dark`）、注册三条切换命令、读写 `storage` 持久化、`MutationObserver` + `requestAnimationFrame` 补挂重建的编辑区、停用时移除属性。
- `plugin/styles.css`：三套配色令牌（50 余个 `--sy-*`）+ 编辑器内全套排版，按 `data-seeyue` 分流。
- `tools/serve-plugin.mjs`：本地调试静态服务器（`text/css`、CORS、目录白名单）。
- `tools/scope-audit.mjs`：自检脚本（manifest 字段、`main.js` ESM 语法、CSS 作用域）。

### 覆盖的视觉效果

六级六色标题 + 左侧 4px 色块 + 等级提示；H1 居中；正文行高与段距；行内代码；加粗 / 斜体 / 删除 / 下划线；链接 hover 底线推入；无序 `● ○ ■`；有序计数徽章；嵌套层级线；任务列表复选框与完成态；引用块（竖线、引号、投影）；Admonitions 六色横幅；代码块 16px 圆角 + 仿 Mac 三圆点顶栏 + 语言角标 + `50vh` 滚动；语法高亮（亮色 GitHub 系 / 暗色 Nord 系）；表格（底、边框、内距、表头、斑马纹、外框）；图片 85% 宽 + 柔光投影 + hover 放大；分隔线；选中文本；编辑器内滚动条。

### 设计决定

- 只发插件，不发 `type:"theme"` 的主题扩展：令牌体系改不了标题色、伪元素与网格。
- 舍弃液态玻璃：`backdrop-filter` 要模糊编辑器背后的界面，与「只作用于编辑器」冲突。
- 等级提示用文字 `H2`–`H6`，不引入 remixicon 字体依赖。

