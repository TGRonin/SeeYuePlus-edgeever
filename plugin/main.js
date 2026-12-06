/**
 * SeeYue Plus Skin — EdgeEver 客户端插件
 *
 * 职责：只做一件事 —— 在编辑器根节点 `.edgeever-editor` 上维护 `data-seeyue`
 * 属性（pure / salt / dark），具体样式全部由 styles.css 按该属性分流。
 * 插件不碰编辑器以外的任何节点，也不改工作区主题。
 *
 * API 依据：EdgeEver 仓库 docs/plugin-development.zh-CN.md（apiVersion "2"）
 *   - context.commands.register({ id, title, run })
 *   - context.storage.get/set
 *   - context.ui.showNotice(message)
 */

const EDITOR_SELECTOR = ".edgeever-editor";
const PALETTE_ATTR = "data-seeyue";
const STORAGE_KEY = "seeyue-palette";
const PALETTES = ["pure", "salt", "dark"];
const LABELS = { pure: "Pure", salt: "Salt", dark: "Dark" };
const DEFAULT_PALETTE = "pure";

export default {
  activate(context) {
    let current = null;
    let observer = null;
    let scheduled = false;
    let disposed = false;

    const applyTo = (element) => {
      if (!current || !(element instanceof HTMLElement)) return;
      if (element.getAttribute(PALETTE_ATTR) === current) return;
      element.setAttribute(PALETTE_ATTR, current);
    };

    const applyAll = () => {
      if (disposed) return;
      document.querySelectorAll(EDITOR_SELECTOR).forEach(applyTo);
    };

    // 编辑区在切换笔记、分栏、独立笔记窗口时会重建节点，用 rAF 合并高频变更。
    const scheduleApply = () => {
      if (scheduled || disposed) return;
      scheduled = true;
      requestAnimationFrame(() => {
        scheduled = false;
        applyAll();
      });
    };

    const setPalette = async (palette, options = {}) => {
      const { persist = true, notify = true } = options;
      if (!PALETTES.includes(palette)) return;
      current = palette;
      applyAll();
      if (persist) {
        try {
          await context.storage.set(STORAGE_KEY, palette);
        } catch {
          // 存储不可用时只在本次会话生效，不阻断切换。
        }
      }
      if (notify) context.ui.showNotice(`SeeYue Plus：${LABELS[palette]}`);
    };

    // 先挂监听再读存储，避免首次渲染的编辑区漏掉属性。
    observer = new MutationObserver(scheduleApply);
    observer.observe(document.body, { childList: true, subtree: true });

    void (async () => {
      let saved = null;
      try {
        saved = await context.storage.get(STORAGE_KEY);
      } catch {
        saved = null;
      }
      if (disposed) return;
      const initial = PALETTES.includes(saved) ? saved : DEFAULT_PALETTE;
      await setPalette(initial, { persist: false, notify: false });
    })();

    const disposers = PALETTES.map((palette) =>
      context.commands.register({
        id: `seeyue-palette-${palette}`,
        title: `见月 Plus 配色：${LABELS[palette]}`,
        run: () => setPalette(palette),
      }),
    );

    return () => {
      disposed = true;
      observer?.disconnect();
      observer = null;
      disposers.forEach((dispose) => {
        try {
          dispose();
        } catch {
          // 宿主停用时已回收的命令再 dispose 会抛错，忽略即可。
        }
      });
      document
        .querySelectorAll(`[${PALETTE_ATTR}]`)
        .forEach((element) => element.removeAttribute(PALETTE_ATTR));
    };
  },
};
