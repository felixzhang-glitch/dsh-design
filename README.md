# dsh-design-console

DeepSeek Harness 插件：把散落的 `DESIGN.md` 变成可维护的本地设计库。入口在左侧栏「Qoder 看板」下面平级的「Design」。

面板分三块：左侧是设计列表（搜索、筛选、收藏），右侧是选中设计的标题区与「预览 / 文档 / 源码」三个页签。窄屏（≤768px）下改成列表、详情一屏一态，详情顶部带返回按钮。预览用文档自己的 token 渲染组件样张，并列出配色、字体、圆角、间距与组件规格；文档页签渲染 markdown；源码页签直接编辑 `DESIGN.md` 并保存。

列表摘要与详情描述默认显示中文，详情右上角的「引用」按钮一键复制 `/design-ref <id>` 命令把设计引用进对话，「分享」按钮生成 24 小时有效的公开链接。

## 特性

- **token 驱动预览**：组件样张只用这份设计自己的 token 渲染，浅色 / 深色画布可切换，色板点击复制 hex
- **中文描述**：首波语料附人工中文译文，详情可切回英文原文
- **一键引用**：`/design-ref <id>` 触发 skill，让 agent 按设计的 token 与组件规范生成界面
- **公开分享**：24 小时有效的匿名链接，实时视图而非快照，带严格 CSP
- **移动端可用**：≤768px 时列表与详情切成一屏一态，带返回按钮；触摸尺寸、刘海安全区、iOS 输入缩放与分享页窄屏排版一并适配
- **本地优先**：设计文件是唯一真值，库目录在插件包外，升级 / 重装不动用户文档

## 安装

需要 DeepSeek Harness `>=0.2.0-0 <0.3.0`、Node `>=22.5.0`。

通过 Harness 插件页安装本地目录，或让 agent 用 `plugin_manager` 的 `install_bundle` 指向本目录：

```bash
git clone https://github.com/felixzhang-glitch/dsh-design.git
```

安装后刷新 Harness web 界面，左侧栏「Qoder 看板」下面出现「Design」。若 Host 半没有热生效，重启 `dsh web` 再看。不要手改 profile 的 `package.json` / `cordis.patch.yml`。

卸载走插件页；库目录会保留，重新安装后不会重复灌入首波数据。

## 首波数据

首次激活时，如果本地库为空，会从配置的源目录复制导入一次，之后不再自动导入。默认源是包内 `designs/`：85 份 `DESIGN.md`（[awesome-design-md](https://github.com/VoltAgent/awesome-design-md) 合并语料 84 份 + DeepSeek Harness 自己的设计系统，token 在正文 ```yaml 代码块）。

结果是 85 个设计：75 个结构化 token（frontmatter 或正文代码块），10 个由正文推断配色与字号。导入是复制，源文件不动；按内容 sha256 去重，重复导入不会产生副本。

## 存储

代码在插件包里，数据在 `$DSH_HOME/design-console/`（默认 `$HOME/.dsh/design-console`）：

```
design-console/
  library.json              # 收藏与来源；文件才是真相
  shares.json               # 分享令牌与过期时间
  designs/<id>/DESIGN.md
```

- 设计文件是唯一真值；手工拷进 `designs/<id>/DESIGN.md` 也会被下次扫描接纳
- `library.json` 只存 `sourceKind` / `sourcePath` / `importedAt` / `favorite` / `sha256`
- `shares.json` 只存令牌 → `designId` / `createdAt` / `expiresAt`；过期条目在每次创建 / 访问时清理
- 写操作串行执行，落盘用临时文件 + rename；删除只作用于库目录内的设计目录
- 库目录外的路径不会被读写，id 只允许 `[a-z0-9-]`

## 配置

默认值写在 `cordis.patch.yml` 的 row config 里：

```yaml
- insert:
    - id: design-console
      name: dsh-design-console
      config:
        seedPaths:
          - "./designs"
```

| 键 | 默认 | 说明 |
| --- | --- | --- |
| `libraryRoot` | `$DSH_HOME/design-console` | 库目录；环境变量 `DESIGN_CONSOLE_HOME` 可覆盖 |
| `seedPaths` | `["./designs"]` | 首波来源，相对路径按包根解析；环境变量 `DESIGN_CONSOLE_SEEDS`（冒号分隔）可覆盖 |
| `autoSeed` | `true` | 首次激活且库为空时自动导入一次 |
| `shareBaseUrl` | webApp 公布的 URL | 分享链接的公开基址；环境变量 `DESIGN_CONSOLE_SHARE_BASE` 可覆盖 |

面板顶栏的「重新导入源目录」永远可用，按 sha256 去重，只新增不覆盖。

## 使用

- **列表**：搜索名称 / 摘要 / 来源（中英文摘要都可搜）；筛选全部 / 收藏；收藏优先、名称排序。记住上次选中的设计和页签。摘要默认显示一行中文
- **详情**：描述默认中文，有译文时可用「中 / EN」切换回英文原文。右上角「引用」一键复制 `/design-ref <id>`；「分享」生成 24 小时有效的公开链接并复制，分享后按钮呈「已分享」态，点击可复制 / 重新分享 / 取消分享
- **预览**：组件样张画布只使用这份设计的 token；文档同时定义浅色与深色画布时出现「默认 / 深色」切换。没有 components 的旧格式文档只显示配色、字体与刻度。色板点击复制 hex。自定义字体未安装时回退系统字体，界面有提示。组件样张的文字色按背景自动推导 / 修复对比度，原生深色文档也不会出现白底白字
- **文档**：markdown 渲染，frontmatter 折叠在顶部；正文全部转义，链接只放行 http(s)、mailto、`#`、`/`
- **源码**：编辑并保存，支持 Cmd/Ctrl+S；保存后预览、文档、列表同步更新
- **下载**：导出库内那份 `DESIGN.md`（`Content-Disposition` 附件）
- **替换**：用本地 `.md` 覆盖当前设计，id 不变
- **导入**：可多选 `.md` 文件；超过 512 KB、非 `.md`、空文件会被拒绝；内容重复时选中已有设计
- **删除**：两步确认，删除库内目录和元数据

## 移动端

- ≤768px 时列表与详情一屏一态：默认停在列表，点设计进详情，详情顶部「返回列表」回到列表；删除设计后自动回列表。空库与 Host 错误仍由详情视图承载
- ≤1024px 双栏保留、边距与侧栏收紧；≤420px 样张与色板减列；横屏（高度 ≤520px）压缩头部，避免吃掉视口
- 触摸适配：按钮加大触摸尺寸、去掉 tap 高亮，列表与详情滚动 `overscroll-behavior:contain`；引用 / 分享弹窗贴底成抽屉
- 刘海安全区：`viewport-fit=cover` 加 `env(safe-area-inset-*)` 内边距；iOS 上搜索框与源码编辑器保持 16px，避免聚焦触发页面缩放
- 分享页 ≤640px 单列排版、页签等宽，`theme-color` 随系统深浅色，错误页高度用 `100dvh`
- `npm run smoke` 以手机视口重放「列表 → 详情 → 返回」；`npm run check` 的契约检查覆盖响应式 CSS 与断点接线

## 中文描述

首波 85 份语料的摘要与描述有人工撰写的中文译文，存在 `lib/designs-zh.js`（按库 id 索引）。Host 在列表记录里附加 `summaryZh`、在详情 meta 里附加 `summaryZh` / `descriptionZh`；原英文 `summary` / `description` 字段保留不变。Client 默认显示中文，详情可切回英文。

- 译文只覆盖首波语料；上传的新设计没有译文，回退原文、隐藏「中 / EN」切换
- 改译文只需编辑 `lib/designs-zh.js`，不需要重导入，也不改动 `DESIGN.md`。`test/translations.test.mjs` 保证 85 个 id 全覆盖、摘要 ≤60 字

## 引用设计

详情右上角的「引用」按钮把 `/design-ref <id>` 复制到剪贴板（剪贴板不可用时弹出可手动复制的小窗）。粘贴到对话框发送，即触发插件注册的 `design-ref` skill。

- skill 由 Host 半在 `ctx.skills` 上注册（`lib/skill.js`），正文嵌入当前库目录的绝对路径，指示 agent 用 read 工具读 `designs/<id>/DESIGN.md`，把 token 落成 CSS 变量、按 components 规范生成界面；只读引用，不改库文件
- 未提供 id 时 skill 指示先列出可用设计；id 不存在时报告并列出可用 id
- profile 没挂 skill 注册表时面板与 API 仍可用，`/design-ref` 待 skill 服务就绪后生效

## 分享设计

详情右上角的「分享」按钮调用 `POST /api/share` 生成一枚 16 字符随机令牌，复制链接 `<base>/design/<token>`（剪贴板不可用时弹出可手动复制的小窗，附过期时间）。

- 每条链接自创建起 24 小时有效；分享状态可见：分享后按钮变为「已分享」高亮态，列表行出现分享标识
- 点击「已分享」打开管理弹窗：复制现有链接、重新分享（新令牌重新计 24 小时，旧链接按各自的过期时间失效）、取消分享（该设计的全部令牌立即失效）
- 分享页是 Host 直出的独立 HTML（`lib/share-page.js`），无需登录：预览页签用设计自己的 token 渲染组件样张与配色 / 字体 / 圆角 / 间距 / 组件规格，文档页签渲染 markdown；支持默认 / 深色切换、色板点击复制、有效期倒计时
- 链接是实时视图而非快照：设计被编辑后分享页同步更新；设计被删除时其分享一并撤销；过期回答 410，令牌不存在回答 404
- 令牌持久化在 `shares.json`，重启不丢；过期条目自动清理。页面不暴露库目录、来源路径等本机信息，`noindex` 且带严格 CSP
- 链接基址优先取配置的 `shareBaseUrl`，其次取 webApp 公布的 URL（`dsh web --public-url`），都没有时回退本机地址
- **部署注意**：分享页必须匿名可达。若入口挂了认证网关，需在网关前把 `/design/` 前缀直接转发到内部 web server（nginx 示例见 `scripts/nginx-share-location.conf`）；`/design-console/*` 不受影响，仍在登录门后

## 解析与预览口径

1. 优先 YAML frontmatter 的 `colors` / `typography` / `rounded` / `spacing` / `components`
2. frontmatter 缺的顶层键，从正文 ```yaml 代码块补齐（DeepSeek Harness 就是这样）
3. 两者都没有时按正文推断：颜色区 bullet 的角色描述、`Hierarchy` 表格、`Border Radius Scale`；界面标注「推断」
4. 角色映射：canvas / ink / accent / muted / surface / surface2 / border；accent 优先 `tertiary`，没有才退回 `primary`；第二套深色主题仅在文档给出 `canvas-dark|canvas-night` 与足够多 dark token 时出现
5. 组件样张按 `components.*` 的颜色、圆角、内边距、字体解析；`{colors.x}` 等引用在宿主半解析，深色主题下做前景 / 背景对比度兜底
6. 所有进入页面的颜色、长度、字体都先校验形状（`#hex` / `rgb()` / `hsl()` / px 等），非法值丢弃，不会出现 `url()`、`javascript:` 或任意 CSS 表达式

## HTTP API

前缀 `/design-console`，全部 JSON、`no-store`；POST body 上限 1 MB，设计文件上限 512 KB。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/state` | 列表（含 `shared` 标记）、计数、源目录状态 |
| GET | `/api/design?id=` | 文档 + tokens + 预览模型 + `meta.share` 当前链接 |
| GET | `/api/download?id=` | `text/markdown` 附件 |
| POST | `/api/import` | 重新导入配置的源目录 |
| POST | `/api/upload` | `{filename, content, replaceId?}` |
| POST | `/api/save` | `{id, markdown}` |
| POST | `/api/meta` | `{id, favorite}` |
| POST | `/api/share` | `{id}` → `{token, url, expiresAt}`，24 小时有效 |
| POST | `/api/unshare` | `{id}` → `{removed}`，撤销该设计的全部链接 |
| POST | `/api/delete` | `{id}`，同时撤销其分享 |

另有公开前缀 `/design`（不属于 JSON API）：`GET /design/<token>` 返回分享页 HTML，过期 410、不存在 404。

## 开发

```bash
npm run build      # client/*.js → lib/client.js（Harness module 形态）
npm test           # YAML / 解析 / 库 / API / markdown 单测
npm run check      # 语法 + 构建 + Client 契约
npm run corpus     # 对真实首波语料跑解析与角色映射
npm run smoke      # 假 React + 临时 Host 渲染真实语料的预览/文档/源码页签，并以手机视口重放列表/详情切换
DC_SMOKE_ALL=1 npm run smoke   # 额外逐个打开 85 个设计的预览
```

## 许可

MIT。首波语料来自 [awesome-design-md](https://github.com/VoltAgent/awesome-design-md)（MIT）与 DeepSeek Harness 自身的设计系统。

[![](https://img.shields.io/badge/powered_by-dsh-4D6BFE?style=flat-square&logo=deepseek&logoColor=white)](https://github.com/deepseek-ai/deepseek-harness)