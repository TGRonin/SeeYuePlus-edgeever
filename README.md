# SeeYue Plus Skin · EdgeEver 插件

把 Typora 的 **见月 · SeeYue Plus** 复刻进 [EdgeEver](https://github.com/tianma-if/edgeever) 的编辑器正文：六级彩色标题 + 左侧 4px 色块 + 20px 网格底，Pure / Salt / Dark 三套配色一条命令切换。

- **只作用于编辑器** —— 全部 138 个选择器都以 `.edgeever-editor[data-seeyue]` 开头，侧边栏、大纲、文件树、右键菜单、底部栏、查找面板、对话框一个都不碰（配色也不动）。
- **秒切配色** —— 切换只改编辑器根节点的一个属性，样式表不重载、不重装。
- **可自检** —— `node tools/scope-audit.mjs` 逐条断言选择器没有跑出编辑器作用域。

> 复刻基线是 [`yanxinwu946/SeeYuePlus`](https://github.com/yanxinwu946/SeeYuePlus)（H2–H6 六级六色 + 左色块 + 网格）。
> 不是 `jinghu-moon/typora-see-yue-theme` 的原版 See Yue —— 那套的 H2 是「白字 + 渐变条 + 4px 贯通底线」，两者设计语言不同，不要混着对照。

## 相关链接

| 项目 | 地址 | 与本仓库的关系 |
|---|---|---|
| **见月 · SeeYue Plus** | <https://github.com/yanxinwu946/SeeYuePlus> | 复刻的来源主题（Typora，CSS），配色与排版规则的出处 |
| SeeYue Plus 在线预览 | <https://yanxinwu946.github.io/SeeYuePlus/> | 作者的官网预览站，不装 Typora 也能看三套配色 |
| **EdgeEver** | <https://github.com/tianma-if/edgeever> | 宿主应用，本插件的运行环境（AGPL-3.0） |
| EdgeEver 插件开发指南 | <https://github.com/tianma-if/edgeever/blob/main/docs/plugin-development.zh-CN.md> | `manifest.json` / `main.js` / `styles.css` 的 API 依据 |

---

## 目录

- [相关链接](#相关链接)
- [为什么是插件，不是主题扩展](#为什么是插件不是主题扩展)
- [安装](#安装)
- [切换配色](#切换配色)
- [三套配色对照](#三套配色对照)
- [复刻清单](#复刻清单)
- [作用域承诺与自检](#作用域承诺与自检)
- [目录结构](#目录结构)
- [调试](#调试)
- [调参点](#调参点)
- [已知限制](#已知限制)
- [后续待办](#后续待办)
- [许可证](#许可证)
- [English](#english)

---

## 为什么是插件，不是主题扩展

EdgeEver 有两条官方皮肤通道，能力差一个量级：

| | 主题扩展（`type:"theme"`，纯 JSON） | 本插件（`manifest.json` + `main.js` + `styles.css`） |
|---|---|---|
| 载体 | 32 个固定令牌（颜色 / 字体名 / 几个尺寸数字） | `styles.css` 原样注入 `<head>`，`main.js` 当 ES module 执行 |
| 过滤 | 令牌白名单 + 取值校验 | **无过滤、无作用域**，上限 1 MB |
| 能改的东西 | 工作区外壳配色、链接/行内代码/引用/代码块的**颜色**、圆角、内容宽、字体 | 任意 CSS：伪元素、`content`、`box-shadow`、`background-image`、`@keyframes`…… |
| 改不了的 | 标题色、标题左色块、网格、列表符号、代码块顶栏、表格外框、图片投影 | 改不了 DOM 结构、进不了导出 PDF、移动端不运行 |

SeeYue Plus 的辨识度恰好全落在「主题扩展改不了」的那一半（六级六色、左色块、20px 网格、Mac 顶栏），所以走插件。

---

## 安装

宿主认两种输入，读文件的位置不同——这一点搞错就会 404，所以先说清：

| 你贴的地址 | 宿主怎么做 | 前提 |
|---|---|---|
| `https://github.com/TGRonin/SeeYuePlus-edgeever`（仓库地址） | 先读**仓库根目录**的 `manifest.json`，再按里面的 version 去 **Release 附件**取 `main.js` / `styles.css`（`github-plugin-distribution.ts:141-157, 293-313, 408-415`） | 根目录有 `manifest.json`；有对应 Release，且 Release 里的 manifest 与根目录那份**逐字节一致** |
| `…/main/plugin/manifest.json`（manifest 地址） | 直接取这条 URL，再**相对它**解析 `./main.js` 与 `./styles.css`（`plugin-host.ts:739-761`） | `main.js` / `styles.css` 必须与 manifest 同目录 |

所以仓库里有**两份内容相同的 manifest**：根目录的 `manifest.json`（服务仓库地址安装）与 `plugin/manifest.json`（服务 manifest 地址安装，`main.js` / `styles.css` 就在它旁边）。改版本时两个都要改，`node tools/scope-audit.mjs` 会断言两者逐字节一致。

### 方式一 · 直接贴仓库地址（最省事）

```
https://github.com/TGRonin/SeeYuePlus-edgeever
```

走 Release 附件，拿到的永远是一个**已发布版本**（当前 v0.2.1）；你后续改仓库文件本身不会影响已安装的插件，直到你发布新的 Release。

### 方式二 · Manifest 地址（跟仓库最新文件走）

```
https://raw.githubusercontent.com/TGRonin/SeeYuePlus-edgeever/main/plugin/manifest.json
```

⚠️ 注意是 `plugin/manifest.json`，**不是**根目录那份：根目录 manifest 的 `entry` 是 `./main.js`，而根目录没有 `main.js`，用它装会报 `Plugin entry request failed with HTTP 404`。

### 方式三 · 本地静态服务器（改样式调试时用）

只要 Node.js，不需要 `bun`、不需要构建、不需要 EdgeEver 源码。

```powershell
git clone https://github.com/TGRonin/SeeYuePlus-edgeever.git
cd SeeYuePlus-edgeever
node tools\serve-plugin.mjs          # 默认 8787；换端口：node tools\serve-plugin.mjs 9000
```

窗口里会打印：

```
plugin 目录: <仓库路径>\plugin\
manifest 地址: http://127.0.0.1:8787/manifest.json
```

这个服务器按宿主的要求做了三件事，缺一个就会「装了但没效果」：

1. `styles.css` 以 `text/css` 返回 —— 宿主拿不到这个 `content-type` 会**静默丢弃样式**，不报错；
2. 带 `Access-Control-Allow-Origin: *` —— 跨端口访问不补 CORS，`fetch` 会被浏览器拦掉；
3. 只允许读 `plugin/` 目录内的文件 —— `..` 路径一律 403。

### 安装步骤

**设置 → 插件 → 右上角「从链接安装」**（窄窗口下只显示一个下载图标）→ 弹窗输入框「GitHub 仓库或 Manifest 地址」→ 粘贴上面的地址 → **安装**。

装完**可以马上关掉服务器**：`main.js` 与 `styles.css` 在安装时已缓存进 `packageStorage`，激活时不再回源。

### 确认加载成功的四个信号

| # | 检查 | 说明 |
|---|---|---|
| 1 | 插件列表出现「见月 Plus 编辑器皮肤」v0.2.1，作者显示 `TGRonin` | 清单被解析 |
| 2 | 命令面板 / 插件工具栏出现三条「见月 Plus 配色：Pure / Salt / Dark」 | `main.js` 跑起来了、`ui:commands` 生效 |
| 3 | DevTools：`document.querySelector(".edgeever-editor")?.dataset.seeyue` → `pure` | 属性已挂上 |
| 4 | DevTools：`document.querySelector('style[data-edgeever-plugin-style="com.seeyueplus.edgeever.skin"]')` 非空 | `styles.css` 注入成功 |

第 3 条为空 = `main.js` 没跑（看 Console 报错）；第 4 条为空 = `styles.css` 被丢弃（回去查 `content-type`）。

---

## 切换配色

命令面板或插件工具栏里选：

- 见月 Plus 配色：**Pure**
- 见月 Plus 配色：**Salt**
- 见月 Plus 配色：**Dark**

点一下即时生效，选择写入插件 `storage`，下次打开（含重启客户端、切换笔记）自动恢复，默认 **Pure**。

编辑器节点被重建（切笔记、开分栏、独立笔记窗）时，`main.js` 用 `MutationObserver` + `requestAnimationFrame` 合并高频变更，重新补挂属性——所以你不需要手动重切。

三套配色是**手动三选一、不跟随界面亮暗**。因此「界面亮 + 编辑器 Dark」这类组合是预期行为，不是 bug。

停用或卸载插件时，清理函数会移除所有 `data-seeyue` 属性，编辑器立即回到 EdgeEver 原生观感。

---

## 三套配色对照

数值取自 SeeYue Plus 的 `SeeYue/CSS/configs/{pure,salt,dark}-config.css`；编辑器底色取三套截图实测的「毛玻璃合成色」（主题在 `html` 上铺背景色 + 径向渐变，`#write` 再盖一层半透明 + blur，可见色是两层叠加后的结果，不等于 `--interface-default-bg-color` 原值）。

| | Pure | Salt | Dark |
|---|---|---|---|
| 编辑器底色 | `#f5f9fe` | `#eff5f3` | `#242a36` |
| 正文文字 | `#000000` | `#111111` | `#eceff4` |
| 网格线 | `rgba(99,102,241,.08)` | 同 Pure | `rgba(160,180,220,.07)` |
| 六级标题 | `#9a3412` `#b45309` `#4d7c0f` `#0f766e` `#be123c` `#57534e` | 同 Pure | `#fb923c` `#60a5fa` `#34d399` `#a78bfa` `#22d3ee` `#94a3b8` |
| 链接 | `#5e81ac` | `#81b29a` | `#a0bc88` |
| 行内代码 | `#3d4d63` / 底 `#eceff4` | `#f5872e` / 底 `#f5f7f9` | `#88c0d0` / 底 `#24282f` |
| 代码块 | 底 `#f6f8fa` / 字 `#24292f` | 底 `#edf5f9` | 底 `#1d1f23` / 字 `#d8dee9` |
| 引用块 | 底 `#ffffff` / 字 `#999` / 竖线 `#2e3440` | 底 `#eaefef` / 同 | 底 `#1d1f23` / 字 `rgba(255,255,255,.75)` / 竖线 `rgba(255,255,255,.8)` |
| 表格底 | `#ffffff` | `#f7f7f7` | `#2e3440` |
| 单元格边框 | `1.5px #dddddd` | `1.5px #e8e8e8` | `1px rgba(255,255,255,.1)` |
| 表头 | 白底 `#2e3440` 字，下边 `2.5px #ccc` | `#81b29a` 底白字，下边 `1.5px #e8e8e8` | `#3b4252` 底 `#eceff4` 字，下边 `2px #5e81ac` |
| 单元格内距 | `6px 12px` | `6px 12px` | `10px 16px` |
| 表格圆角 / 外框 | `3px` / `0 0 0 1.5px #ddd` | `3px` / 无 | `8px` / `0 2px 12px rgba(0,0,0,.3)` |
| 斑马纹 | 无 | `#dbe6e1` | `rgba(255,255,255,.02)` |
| 表格最大高 | `50vh`（框内滚动 + 表头吸顶） | 同 Pure | `none`（不限高） |
| 选中文本 | 底 `#7caad2` / 字 `#ffffff` | 同 Pure | 底 `#5e81ac` / 字 `#eceff4` |
| 滚动条 | `#cccccc` | `rgba(192,211,211,.75)` | `rgba(255,255,255,.2)` |

---

## 复刻清单

### 已实现

| 模块 | 做法 |
|---|---|
| 编辑器底色 | 三套合成底色铺在 `.edgeever-editor`（不透明，罩住宿主底色） |
| 20px 网格 | `.ProseMirror::before` 绝对定位铺满正文块，`linear-gradient` 双向 1px 线 + `background-size: 20px 20px`，`z-index: 0` **叠在内容之上**（与主题的 `#write::before` 一致），所以表格、代码块、图片上都能看到网格；`pointer-events: none` 不影响操作 |
| 网格边界 | 覆盖宿主 `.ProseMirror { min-height: 100% }` 为 `0`，网格止于文档末尾，不再撑满整个面板、也不再被表格行高或空行「拉伸」 |
| 正文 | 行高 `1.8`、段距 `1.2rem`、字距 `0` |
| 标题字体 | 霞鹜文楷优先（`霞鹜文楷` / `LXGW WenKai`），无 Bold 的字重靠 `-webkit-text-stroke: .018em` 补 |
| 六级标题 | 六级六色、字距 `2px`、字号 `2 / 1.7 / 1.5 / 1.3 / 1.2 / 1.1em`（`em` 跟「正文字号」设置一起缩放） |
| H1 | 居中、`padding-top: 2rem`、下留白 `3rem` |
| 标题左色块 | 背景渐变画的 `4px × 1.05em` 竖条，垂直居中、随字号缩放（用 `border-left` 会跟着行高盒变长） |
| 标题等级提示 | 色块外侧 `H2`–`H6` 纯文字（9px，右移 4px）；原主题是 remixicon 字形，这里不引字体依赖 |
| 行内代码 | 三套配色各自字色/底色、圆角 `3px`、`padding: 1.5px 3px` |
| 加粗 / 斜体 / 删除 / 下划线 | 加粗 `700` + `0 1px` 内距；删除 `#bbb`；下划线用 `border-bottom` 模拟（暗色 `#d88b74`、别处 `#999`） |
| 链接 | 主题链接色、无下划线，hover 时 1.5px 底线从左推入（`background-size` 过渡 0.25s） |
| 无序列表 | 三层 `● / ○ / ■`，符号跟主题色 |
| 有序列表 | 照 Plus 的 `counter` 徽章重写：一级实心药丸（16px 圆角 999、白字 10px）、二级半透明小圆（14px、`opacity .65`、9px）、三级及更深纯色数字（11px、无底）；原生 `::marker` 透明化 |
| 层级线 | 有序线对父级徽章圆心（`-18px`，再深一级 `-17px`）；无序/任务线对 `::marker` 圆心（`-0.95em`，随字号缩放） |
| 任务列表 | 自绘复选框（1.5px 边、2.5px 圆角），选中态填主题色 + 内嵌 SVG 对勾，已完成项删除线 + `#aaa` |
| 引用块 | 主题底色/字色、`4.5px` 通高竖线（伪元素，能盖住内边距）、左上角引号、柔光投影、`3px` 圆角；用 `!important` 压住宿主的 `data-note-quote-style` 四套变体 |
| Admonitions | 引用块首行是 H1–H6 时变六色横幅（紫/绿/红/蓝/黄/青），负 margin 撑满整个引用块 |
| 代码块 | `16px` 圆角、仿 Mac 三圆点顶栏（`::before` 25px 灰条 + 径向渐变圆点）、右上角语言角标（`content: attr(data-language)`）、`max-height: 50vh` 框内滚动 |
| 语法高亮 | 亮色配色走 GitHub 系（`#d73a49` / `#032f62` / `#005cc5` / `#6a737d` / `#6f42c1`），Dark 走 Nord 系（`#81a1c1` / `#a3be8c` / `#b48ead` / `#616e88` / `#88c0d0`） |
| 表格 | 实色底、按配色分流的单元格边框与内距、表头底色/字色/下边线、斑马纹、圆角与外框阴影、`50vh` 框内滚动 + `position: sticky` 表头、表内滚动条跟皮肤 |
| 图片 | `max-width: 85%`、`4px` 圆角、`0 0 10px rgba(0,0,0,.15)` 柔光投影、hover `scale(1.02)`、`alt="dark-…"` 自动变暗 |
| 分隔线 | `2.5px` 实心条、上下 `2rem` |
| 选中文本 | 编辑器内 `::selection` 跟配色（不写全局选择器，不污染侧边栏） |
| 滚动条 | 编辑器、代码块、表格三处，5px、配色跟随 |

### 有意未做

| 项 | 原因 |
|---|---|
| 表格宽度 / 列宽 / `table-layout` | 皮肤与宿主的列宽算法会互相掐架（见 CHANGELOG 0.1.7–0.1.9），宽度全部交回 EdgeEver，插件只改外观 |
| 液态玻璃（`backdrop-filter`） | 要模糊编辑器背后的界面，与「不改编辑器以外区域」直接冲突，按需求舍弃 |
| 马克笔 `==高亮==` | Typora 扩展语法，EdgeEver 没有对应 `mark` 节点，写了只会显示原文；令牌 `--sy-mark` 保留备用 |
| 脚注 `[^1]` | 同上，没有脚注节点与文末脚注区 |
| 标题等级图标字形 | 改用文字 `H2`–`H6`，省掉 remixicon 字体依赖 |
| 暗色语法高亮的逐条移植 | 用 Nord 系等价色近似 |
| 界面层（侧边栏 / 顶栏 / 菜单 / 底部栏） | 需求明令禁止，且与编辑器皮肤的职责分开 |

---

## 作用域承诺与自检

本插件只有三类规则，全部以编辑器容器锚定：

```css
.edgeever-editor[data-seeyue]                { … }   /* 只在挂了 data-seeyue 时生效 */
.edgeever-editor[data-seeyue] .ProseMirror   { … }   /* 正文块及以下 */
.edgeever-editor[data-seeyue="dark"]         { … }   /* 按配色分流 */
```

没有 `html` / `:root` / `body` 级规则，也没有裸 `::selection`、`::-webkit-scrollbar`——所以「不动侧边栏」不是靠自觉，是可以被脚本断言的：

```powershell
node tools\scope-audit.mjs
```

```
✓ manifest.json  com.seeyueplus.edgeever.skin@0.2.1  entry=./main.js
  permissions: ui:commands, ui:notices, storage
✓ main.js  ESM 语法通过，默认导出含 activate（2967 字符）
✓ styles.css  138 个选择器全部以 .edgeever-editor[data-seeyue] 开头
  31422 字节（上限 1,048,576）
✓ manifest.json  根目录副本与 plugin/ 一致（com.seeyueplus.edgeever.skin@0.2.1）
  author: TGRonin（客户端插件列表显示这个值）

全部通过。
```

它做四件事：解析 manifest 并校验必填字段与 `apiVersion`、把 `main.js` 复制成 `.mjs` 后 `import` 验证 ESM 语法与默认导出、剥掉 CSS 注释后按括号深度切开选择器列表并逐条断言前缀（连同空声明块与 1 MB 上限一起查）、比对根目录与 `plugin/` 两份 manifest 是否逐字节一致。

改动文档后顺手跑一下文档自检（检查文内锚点、代码围栏配平、表格列数）：

```powershell
node tools\lint-docs.mjs
```

---

## 目录结构

```
.
├── manifest.json            入库·根目录副本：服务「贴仓库地址安装」（宿主只读根目录这一份）
├── plugin/                  入库·运行时三件套：服务「贴 manifest 地址安装」
│   ├── manifest.json       扩展清单：apiVersion "2"，权限 ui:commands / ui:notices / storage
│   ├── main.js             维护 data-seeyue、注册三条切换命令、读写 storage、补挂新编辑区
│   └── styles.css          全部样式：三套配色令牌 + 编辑器内排版（138 个选择器 / 31,422 字节）
├── tools/                   入库·开发脚本
│   ├── serve-plugin.mjs    本地调试静态服务器（CORS + 正确 content-type + 目录白名单）
│   ├── scope-audit.mjs     插件自检（三个文件全绿才算能装）
│   └── lint-docs.mjs       文档自检（内部链接锚点、代码围栏、表格列数）
├── README.md
├── CHANGELOG.md
├── LICENSE                  MIT
├── .gitignore
└── docs/                    本地·不入库（见下）
```

`docs/` 里是开发过程文档（效果验收单、原版主题功能清单、需求、会话总结、开发总结，共 5 份）。它们记录了每一步为什么这么改、哪些结论被推翻过，本地备查价值很高，但大量引用本机路径与实机截图，因此**写进了 `.gitignore`，不随仓库分发**——克隆下来的人看不到这个目录，仓库里也不会出现指向它的链接。

三个运行时文件**必须同级**：`entry: "./main.js"` 与 `styles.css` 都相对 manifest 地址解析。根目录那份 manifest 只服务「贴仓库地址安装」，**不要**把它当 manifest 地址去装（根目录没有 `main.js`）。

---

## 调试

### 改完必须重装

插件包在**安装时缓存**（`packageStorage`），激活时用的是缓存里的 `stylesCss` 与 `mainJs`。所以：

- 改 `styles.css` / `main.js` → **重新「从链接安装」同一地址**，同 id 会覆盖旧版本并重新激活；
- **停用再启用不管用**，它只会重新注入旧缓存；
- 只是试颜色/尺寸时不必重装，见下。

### DevTools 常用片段（`Ctrl+Shift+I`）

```js
// 临时切配色（不写存储，刷新即失效）
document.querySelectorAll(".edgeever-editor").forEach((el) => el.setAttribute("data-seeyue", "dark"));

// 读当前配色的令牌
getComputedStyle(document.querySelector(".edgeever-editor")).getPropertyValue("--sy-bg");

// 临时改参数，不必重装
const ed = document.querySelector(".edgeever-editor");
ed.style.setProperty("--sy-grid", "rgba(99,102,241,.2)");
ed.style.setProperty("--sy-table-radius", "12px");

// 确认网格层在不在
getComputedStyle(document.querySelector(".ProseMirror"), "::before").backgroundImage;
```

**权重排查**：选中元素 → Styles 面板看被划掉的那条来自哪个文件。皮肤规则都挂在 `style[data-edgeever-plugin-style]` 上；宿主赢了就记下它的选择器锚点数，回 `styles.css` 把锚点加一档再试。本项目只有两处非用 `!important` 不可——表格文字/加粗（宿主硬编码 `td strong` 颜色）、引用块（宿主 `data-note-quote-style` 变体权重更高）。

### 故障对照

| 现象 | 原因 |
|---|---|
| 安装成功但毫无变化 | `styles.css` 没拿到 `text/css`，样式被静默丢弃 |
| 安装时 fetch 失败 | 没开服务器、端口被占、缺 CORS 头，或地址写成了 `file://` |
| 改了 CSS 没生效 | 没重装，用的是旧缓存 |
| 命令菜单里没有三条命令 | `main.js` 抛错（看 Console），或 manifest 缺 `ui:commands` |
| 有 `data-seeyue` 但样式不对 | 选择器与实际 DOM 不符，按上面的权重排查法查 |
| 表格 / 列表线位置差一点 | 先量像素再改，别凭肉眼（网格间距、徽章圆心都差在几个 px 上） |

---

## 调参点

所有颜色与大部分尺寸都是 CSS 变量，改一行就生效（改完记得重装）。

| 想改什么 | 位置 |
|---|---|
| 某一级的标题色 | 三套配色块里的 `--sy-h1` … `--sy-h6` |
| 编辑器底色 / 网格浓度 | `--sy-bg` / `--sy-grid` |
| 网格密度 | `.ProseMirror::before` 的 `background-size: 20px 20px` |
| 关掉网格 | 删掉 `.ProseMirror::before` 整条规则 |
| 网格左右外扩（用来包住 `H2` 提示） | `.ProseMirror` 的 `margin-left/right: -16px` 与 `padding-left/right: 16px`，两边成对改 |
| 行高改为跟随「设置 → 行高」 | 删掉 `.ProseMirror { line-height: 1.8 }` 那一行 |
| 正文下方可点击高度 | `.ProseMirror { min-height: 0 }` 是网格止于文档末尾的关键，删掉即恢复宿主「撑满面板」 |
| 标题等级提示改回图标字形 | `> h2::after` 那组 `content`，换成字形并加 `font-family` |
| 有序列表徽章大小 / 位置 | `ol > li::before` 的 `left`、`min-width/height`、`top` |
| 表格圆角 / 内距 / 斑马纹 | `--sy-table-radius` / `--sy-table-pad` / `--sy-table-even` |
| 代码块顶栏高度 | `.edgeever-code-block` 的 `padding-top: 25px` 与 `::before` 的 `height: 25px`（两处要一起改） |

---

## 已知限制

1. **进不了导出**：插件样式注入 `document.head`，而打印/PDF 走独立 iframe，只内联 `note-print.css` + `github.css` + 用户自定义 CSS。想要的观感请在「设置 → 自定义 CSS」里另写一份（那条通道才会进导出）。
2. **移动端无效**：Android / iOS 原生端不运行插件。
3. **依赖内部类名**：`.edgeever-editor`、`.ProseMirror`、`.edgeever-code-block`、`.edgeever-code-source`、`.hljs-*`、`[data-note-quote-style]` 都是 EdgeEver 内部实现，不在 plugin-api 契约里，宿主升级后可能要跟修。
4. **不能改 DOM 结构**：plugin-api 没有编辑器扩展注册接口，所以需要新增包裹元素的效果（比如让 H2 渐变只覆盖文字）只能近似。
5. **斑马纹要求 Chromium 111+**：用了 `:nth-child(An+B of S)`。不支持时表现为「没有斑马纹」，不会错位。
6. **字体**：标题与表头优先「霞鹜文楷」，本机没装则回落系统字体；可在「设置 → 正文字体」里选霞鹜文楷。
7. **`min-height: 0` 的取舍**：正文下方空白不再属于编辑器内容盒，点击仍由面板处理器聚焦。
8. **配色手动切换、不与界面亮暗联动**：会出现「界面亮 + 编辑器 Dark」等组合，属设计决定。

---

## 后续待办

| 项 | 前置条件 |
|---|---|
| 马克笔 `==高亮==` 半高高亮 | EdgeEver 支持 `mark` 节点（样式已删、令牌 `--sy-mark` 保留） |
| 脚注 `[^1]` 上标与文末脚注区 | EdgeEver 支持脚注节点（令牌 `--sy-footnote*` 保留） |
| 标题等级图标字形 | 愿意引入 remixicon 或内联 SVG 字体 |
| 代码块行号 / 当前行底色 | 需要能读取行级 DOM 或计数器可用 |
| 表格工具栏（全宽/自适应切换） | 宿主提供对应 UI 钩子 |

---

## 致谢

- 主题原作：[**SeeYue Plus**](https://github.com/yanxinwu946/SeeYuePlus) by `yanxinwu946` —— 配色、排版规则与三套 config 的数值都来自这个项目。
- 宿主平台：[**EdgeEver**](https://github.com/tianma-if/edgeever) by `tianma-if` —— 插件体系（`apiVersion "2"`）与本文引用的内部类名均出自其源码。
- 本仓库只做样式移植，不含任何上游代码。

---

## 许可证

**本仓库的代码与文档采用 [MIT](LICENSE)**（Copyright © 2026 TGRonin）：可以自由使用、修改、再分发，包括商用，保留版权与许可声明即可。

三点必须讲清楚：

### 1. 上游主题没有声明许可证

`yanxinwu946/SeeYuePlus` 的 GitHub 元数据里 `license: null`，仓库内也没有 LICENSE 文件 —— 按默认版权规则，那套 CSS 的著作权归作者所有，并未授予他人再分发。

本仓库的处理方式：

- **没有复制它任何一行 CSS**。样式是按 EdgeEver 的 DOM 重写的（`.edgeever-editor` / `.ProseMirror` / `.edgeever-code-block` 这一套选择器在 Typora 里根本不存在），改动过程逐版记在 [CHANGELOG](CHANGELOG.md) 里；
- **只沿用了配色数值与设计意图**（六级色阶、左色块、20px 网格、表格参数这些「事实性」参数），并在上方「致谢」里署名；
- 如果你打算**商业分发**、或原作者提出异议，请先与上游作者沟通；同时也希望上游补一个许可证。

### 2. 宿主 EdgeEver 是 AGPL-3.0

EdgeEver 以 AGPL-3.0 发布，而本插件是运行时注入的独立样式层 + 独立脚本，不含其任何源码；插件里出现的 `.edgeever-editor`、`.ProseMirror` 等只是选择器字符串，不构成对宿主代码的衍生。（这是工程上的判断，不构成法律意见。）

### 3. 上架官方市场的要求

[EdgeEver 插件市场政策](https://github.com/tianma-if/edgeever/blob/main/docs/plugin-marketplace-policy.zh-CN.md)要求：OSI 认可的开源许可证、公开可读的未混淆源码、市场版本对应一个不可变的 tag / commit、披露并遵守第三方代码的许可证。MIT 满足第一条；本仓库源码即 `main.js` / `styles.css` 原文（无打包、无压缩），满足第二条；推送后打 tag（如 `v0.2.1`）即满足第三条。

---

## English

**SeeYue Plus Skin** ports the Typora theme [SeeYue Plus](https://github.com/yanxinwu946/SeeYuePlus) into the [EdgeEver](https://github.com/tianma-if/edgeever) editor body: six-level colored headings with a 4px left bar, a 20px background grid, and three manually switchable palettes (Pure / Salt / Dark).

- **Editor-only scope.** Every one of the 138 selectors starts with `.edgeever-editor[data-seeyue]`. The sidebar, outline, file tree, context menus, bottom bar and dialogs are untouched — colors included.
- **Instant palette switch.** Commands just flip one attribute on the editor root; the stylesheet is never reloaded.
- **Self-checkable.** `node tools/scope-audit.mjs` asserts the scope, the ESM syntax and the manifest.

### Install

Paste the repository URL — EdgeEver reads the root `manifest.json`, then pulls a published release's assets:

```
https://github.com/TGRonin/SeeYuePlus-edgeever
```

Or use a manifest URL (resolves `main.js` / `styles.css` relative to the manifest, so it must be the one inside `plugin/`):

```
https://raw.githubusercontent.com/TGRonin/SeeYuePlus-edgeever/main/plugin/manifest.json
```

Then: **Settings → Plugins → Install from link** → paste → **Install**.

For local development with a static server instead:

```powershell
git clone https://github.com/TGRonin/SeeYuePlus-edgeever.git
cd SeeYuePlus-edgeever
node tools\serve-plugin.mjs     # prints http://127.0.0.1:8787/manifest.json
```

The server can be closed afterwards (the package is cached at install time).

### Switching palettes

Command palette / plugin toolbar → *SeeYue Plus 配色: Pure / Salt / Dark*. The choice is persisted in plugin storage and restored on next launch. Palettes are manual and intentionally not tied to the UI light/dark mode.

### Limitations

- Plugin styles do **not** reach PDF/print export (only `note-print.css` + user custom CSS do).
- Plugins don't run on the Android/iOS native clients.
- Selectors rely on EdgeEver internal class names, so upstream upgrades may need follow-up fixes.
- The plugin cannot alter DOM structure (no editor-extension API).

See [CHANGELOG.md](CHANGELOG.md) for the full version history.

**License:** [MIT](LICENSE). The upstream theme [SeeYue Plus](https://github.com/yanxinwu946/SeeYuePlus) ships no license file, so this repository contains none of its code — only color values and layout metrics, re-implemented against EdgeEver's own DOM. Read the 「许可证」 section above before redistributing commercially.
