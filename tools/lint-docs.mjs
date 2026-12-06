// 一次性校验：README/CHANGELOG 的内部锚点、代码围栏配平、表格列数一致性
import { readFileSync } from "node:fs";

const files = ["README.md", "CHANGELOG.md"];

const slug = (text) =>
  text
    .trim()
    .toLowerCase()
    .replace(/[`*_[\]()]/g, "")
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s+/g, "-");

for (const file of files) {
  const raw = readFileSync(file, "utf8");
  const lines = raw.split(/\r?\n/);

  // 1) 标题锚点
  const anchors = new Set();
  let inFence = false;
  let fences = 0;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      fences += 1;
    }
    if (!inFence && /^#{1,6}\s+/.test(line)) anchors.add(slug(line.replace(/^#{1,6}\s+/, "")));
  }

  // 2) 内部链接
  const broken = [];
  let links = 0;
  inFence = false;
  for (const [index, line] of lines.entries()) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (inFence) continue;
    for (const match of line.matchAll(/\]\(#([^)\s]+)\)/g)) {
      links += 1;
      if (!anchors.has(match[1])) broken.push(`${index + 1}: #${match[1]}`);
    }
  }

  // 3) 表格列数
  const badRows = [];
  inFence = false;
  let tableWidth = 0;
  for (const [index, line] of lines.entries()) {
    if (/^\s*```/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const isRow = /^\s*\|.*\|\s*$/.test(line);
    if (!isRow) {
      tableWidth = 0;
      continue;
    }
    const cols = line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").length;
    if (tableWidth === 0) tableWidth = cols;
    else if (cols !== tableWidth) badRows.push(`${index + 1}: ${cols} != ${tableWidth}`);
  }

  console.log(`\n=== ${file} ===`);
  console.log(`标题锚点 ${anchors.size} 个 / 内部链接 ${links} 个 / 代码围栏 ${fences} 个${fences % 2 ? "（⚠️ 未配平）" : ""}`);
  console.log(broken.length ? `✗ 断链：\n  ${broken.join("\n  ")}` : "✓ 内部链接全部命中");
  console.log(badRows.length ? `✗ 表格列数不一致：\n  ${badRows.join("\n  ")}` : "✓ 表格列数一致");
}
