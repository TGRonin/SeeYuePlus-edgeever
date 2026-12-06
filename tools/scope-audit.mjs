// SeeYue Plus Skin 插件自检
// 用法：node tools/scope-audit.mjs
// 校验三件事：manifest 可解析、main.js 语法正确、styles.css 全部选择器都在编辑器作用域内。
import { readFileSync, statSync, writeFileSync, rmSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";

const pluginDir = fileURLToPath(new URL("../plugin/", import.meta.url));
const fail = (message) => {
  console.error(`✗ ${message}`);
  process.exitCode = 1;
};

// 1) manifest
let manifest = null;
try {
  manifest = JSON.parse(readFileSync(join(pluginDir, "manifest.json"), "utf8"));
  const required = ["type", "id", "name", "version", "apiVersion", "settingsUi", "entry"];
  const missing = required.filter((key) => !manifest[key]);
  if (manifest.type !== "plugin") fail(`manifest.type 应为 plugin，实际 ${manifest.type}`);
  if (manifest.apiVersion !== "2") fail(`apiVersion 应为 "2"，实际 ${manifest.apiVersion}`);
  if (missing.length) fail(`manifest 缺字段：${missing.join(", ")}`);
  if (!missing.length && manifest.type === "plugin" && manifest.apiVersion === "2") {
    console.log(`✓ manifest.json  ${manifest.id}@${manifest.version}  entry=${manifest.entry}`);
    console.log(`  permissions: ${(manifest.permissions ?? []).join(", ") || "(none)"}`);
  }
} catch (error) {
  fail(`manifest.json 解析失败：${error.message}`);
}

// 2) main.js —— 复制成 .mjs 再 import，用模块解析器验证 ESM 语法。
//    main.js 顶层只有常量与 export default，导入不会产生副作用。
try {
  const source = readFileSync(join(pluginDir, "main.js"), "utf8");
  const probe = join(tmpdir(), `seeyue-main-${process.pid}.mjs`);
  writeFileSync(probe, source, "utf8");
  const mod = await import(pathToFileURL(probe).href);
  rmSync(probe, { force: true });
  if (typeof mod.default?.activate !== "function") {
    fail("main.js 的默认导出缺少 activate(context)");
  } else {
    console.log(`✓ main.js  ESM 语法通过，默认导出含 activate（${source.length} 字符）`);
  }
} catch (error) {
  fail(`main.js 语法检查失败：${error.message}`);
}

// 3) styles.css 作用域
try {
  const cssPath = join(pluginDir, "styles.css");
  const raw = readFileSync(cssPath, "utf8");
  const css = raw.replace(/\/\*[\s\S]*?\*\//g, "");

  // 按括号深度切分选择器列表，避免把 :is(h2, h3) 里的逗号当成两个选择器
  const splitTopLevel = (input) => {
    const out = [];
    let depth = 0;
    let buffer = "";
    for (const char of input) {
      if (char === "(" || char === "[") depth += 1;
      if (char === ")" || char === "]") depth -= 1;
      if (char === "," && depth === 0) {
        out.push(buffer);
        buffer = "";
      } else {
        buffer += char;
      }
    }
    out.push(buffer);
    return out;
  };

  const blocks = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  const outside = [];
  const empty = [];
  let total = 0;
  for (const [, selectorList, body] of blocks) {
    if (!body.trim()) empty.push(selectorList.trim());
    for (const candidate of splitTopLevel(selectorList)) {
      const selector = candidate.trim();
      if (!selector) continue;
      total += 1;
      if (!selector.startsWith(".edgeever-editor[data-seeyue")) outside.push(selector);
    }
  }

  const bytes = statSync(cssPath).size;
  if (outside.length) {
    fail(`有 ${outside.length} 个选择器跑出了编辑器作用域：`);
    outside.forEach((selector) => console.error(`    ${selector}`));
  } else {
    console.log(`✓ styles.css  ${total} 个选择器全部以 .edgeever-editor[data-seeyue] 开头`);
  }
  if (empty.length) fail(`有 ${empty.length} 个空声明块`);
  if (bytes > 1024 * 1024) fail(`styles.css 超过 1 MB 上限：${bytes} 字节`);
  console.log(`  ${bytes} 字节（上限 1,048,576）`);
} catch (error) {
  fail(`styles.css 检查失败：${error.message}`);
}

// 4) 根目录 manifest.json —— Electron/Web 端「从链接安装」输入仓库地址时，
//    宿主只读仓库根目录的 manifest.json（github-plugin-distribution.ts:141-157, 293-313）。
//    它还会和 Release 附件里的 manifest 做深度相等比较，所以两份必须逐字节一致。
try {
  const rootManifestPath = fileURLToPath(new URL("../manifest.json", import.meta.url));
  const rootText = readFileSync(rootManifestPath, "utf8");
  const pluginText = readFileSync(join(pluginDir, "manifest.json"), "utf8");
  const root = JSON.parse(rootText);
  if (rootText !== pluginText) {
    fail("根目录 manifest.json 与 plugin/manifest.json 不一致：改版本时要一起复制");
  } else {
    console.log(`✓ manifest.json  根目录副本与 plugin/ 一致（${root.id}@${root.version}）`);
  }
  if (root.entry !== "./main.js") fail(`manifest.entry 必须是 "./main.js"，实际 ${root.entry}`);
  if (root.type !== "plugin") fail(`manifest.type 应为 plugin，实际 ${root.type}`);
  console.log(`  author: ${root.author}（客户端插件列表显示这个值）`);
} catch (error) {
  fail(`根目录 manifest.json 检查失败：${error.message}`);
}

if (!process.exitCode) console.log("\n全部通过。");
