/**
 * The `design-ref` skill contributed by this plugin.
 *
 * Registered on `ctx.skills` at activation so a user can cite a design with
 * `/design-ref <id>` (or the model can load it through the skill tool). The
 * body embeds the resolved library root so the agent reads the exact local
 * DESIGN.md instead of guessing a path.
 */

export const SKILL_NAME = "design-ref";

/**
 * @param {string} libraryRoot absolute path of the design library
 * @returns {{ name: string, description: string, whenToUse: string, source: string, content: string }}
 */
export function buildDesignRefSkill(libraryRoot) {
  const root = String(libraryRoot);
  return {
    name: SKILL_NAME,
    description: "引用 Design 库中的设计文件：按设计 id 读取 DESIGN.md，用它的 token 与组件规范生成或改造界面",
    whenToUse: "用户要求按某个设计（如 1win、airbnb、deepseek-harness）的风格生成或改造界面，或用 /design-ref <id> 引用设计时",
    // The registry auto-fills invocation and provider, but the loader requires
    // an explicit origin bucket; runtime registrations use "runtime".
    source: "runtime",
    content: [
      "# design-ref",
      "",
      "引用 Design 库中的设计文件，按指定设计的 token 与组件规范生成或改造界面。",
      "",
      "## 解析设计",
      "",
      "- 参数是设计 id（kebab-case，如 `1win`、`airbnb`、`deepseek-harness`）。",
      `- 未提供 id 时先列出可用设计：读取 \`${root}/designs/\` 的子目录名，或请求 \`GET /design-console/api/state\` 取 \`data.designs[].id\`。`,
      `- 用 read 工具读取 \`${root}/designs/<id>/DESIGN.md\`。文件不存在时报告该设计不可用并列出可用 id，不要猜测内容。`,
      "",
      "## 应用设计",
      "",
      "- token 在 YAML frontmatter 或正文 ```yaml 代码块：`colors` / `typography` / `rounded` / `spacing` / `components`。",
      "- 生成界面时把 token 落成 CSS 变量并全站一致使用，不要硬编码与 token 冲突的颜色。",
      "- 组件按 `components` 规范实现：背景 / 文字 / 边框 / 圆角 / 内边距 / 字体；`{colors.x}` 等引用解析为对应 token。",
      "- 文档同时定义浅色与深色 token 时提供深色变体；自定义字体未安装时回退系统字体。",
      "- 只读引用：不修改库内任何文件。",
      "",
      "## 库位置",
      "",
      `- 库目录：\`${root}\``,
      "- HTTP API（与 Harness Web 同源）：`/design-console/api/design?id=<id>` 返回文档、tokens 与预览模型。",
      "",
    ].join("\n"),
  };
}
