// 本地调试用静态服务器：把 plugin/ 目录按宿主需要的方式吐出来
// 用法：node tools/serve-plugin.mjs [端口]（默认 8787）
// 关键点：styles.css 必须以 text/css 返回（否则宿主静默丢弃样式），
//         跨端口访问需要 Access-Control-Allow-Origin（否则 fetch 被拦）。
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const pluginDir = fileURLToPath(new URL("../plugin/", import.meta.url));
const port = Number(process.argv[2] ?? 8787);

const TYPES = {
  ".json": "application/json; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

const server = createServer(async (request, response) => {
  const relative = decodeURIComponent(new URL(request.url, "http://localhost").pathname).replace(/^\/+/, "");
  const target = join(pluginDir, normalize(relative || "manifest.json"));

  const headers = { "Access-Control-Allow-Origin": "*", "Cache-Control": "no-store" };

  // 只允许读取 plugin/ 目录内的文件
  if (!target.startsWith(pluginDir)) {
    response.writeHead(403, headers);
    response.end("forbidden");
    return;
  }

  try {
    const body = await readFile(target);
    response.writeHead(200, { ...headers, "content-type": TYPES[extname(target)] ?? "application/octet-stream" });
    response.end(body);
    console.log(`200 ${relative || "manifest.json"}  ${body.byteLength}B`);
  } catch {
    response.writeHead(404, headers);
    response.end("not found");
    console.log(`404 ${relative}`);
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`plugin 目录: ${pluginDir}`);
  console.log(`manifest 地址: http://127.0.0.1:${port}/manifest.json`);
  console.log("保持这个窗口开着；装完插件后可以关掉（样式与脚本在安装时已缓存）。");
});
