/**
 * dsh-design-console — Client half.
 *
 * A native Harness panel: the library list on the left, the selected document on
 * the right with Preview / Document / Source tabs. Data comes from the host
 * half's `/design-console/api/*`; the demo is rendered from the document's own
 * tokens, while the console chrome uses `--dsw-*` theme tokens.
 *
 * This file is concatenated into the Client bundle and must not use ESM syntax.
 */

const NS = "design-console";
const PANEL_KEY = "design-console";
const API_BASE = "/design-console/api/";
const MAX_FILE_BYTES = 512 * 1024;
/** Below this viewport width the console becomes a one-pane list/detail flow. */
const NARROW_QUERY = "(max-width: 768px)";

const h = React.createElement;

const zh = {
  menu: "Design",
  title: "Design",
  loading: "载入中…",
  errorTitle: "宿主半没有响应",
  errorHint: "请确认 dsh-design-console 已启用、/design-console/api/ 可访问，然后重试。",
  retry: "重试",
  refresh: "刷新",
  importFile: "导入文件",
  importSeeds: "重新导入源目录",
  importing: "导入中…",
  seedsDone: "源目录导入完成",
  searchPlaceholder: "搜索名称 / 摘要 / 来源",
  filterAll: "全部",
  filterFavorite: "收藏",
  countLine: "{n} 个设计 · {s} 个结构化 · {i} 个推断",
  countFavorites: "收藏",
  sourceSeed: "源目录",
  sourceUpload: "上传",
  sourceManual: "本机",
  tokenInferred: "推断",
  tokenInferredHint: "文档里没有 token 区块，配色与字体按正文推断",
  download: "下载",
  replace: "替换文件",
  replaceTitle: "用本地文件替换当前 DESIGN.md",
  favorite: "收藏",
  unfavorite: "取消收藏",
  delete: "删除",
  confirmDelete: "确认删除",
  deleted: "已删除",
  tabPreview: "预览",
  tabDoc: "文档",
  tabSource: "源码",
  updatedAt: "更新于",
  lines: "行",
  libraryRoot: "库目录",
  emptyLibraryTitle: "本地库还是空的",
  emptyLibraryText: "导入 DESIGN.md 文件，或从配置的源目录导入。导入后可以预览 token、阅读文档、编辑源码并下载。",
  emptyMatch: "没有匹配的设计",
  emptyMatchHint: "换个关键词，或切回「全部」。",
  selectHint: "从左侧选择一个设计查看预览",
  detailError: "详情载入失败",
  noPreviewTitle: "这份文档没有可解析的设计 token",
  noPreviewText: "仍可在「文档」和「源码」页签查看、编辑与下载。token 需要 YAML frontmatter，或正文里的 ```yaml 代码块。",
  warnInferred: "没有 token 区块，配色与字体按正文推断",
  warnMissing: "没有可用 token，预览不可用",
  warnComponents: "组件引用了缺失的 token，已跳过",
  save: "保存",
  saving: "保存中…",
  saved: "已保存",
  reset: "还原",
  unsaved: "未保存的修改",
  uploadDone: "已导入",
  uploadDuplicates: "文件已存在，已选中原设计",
  uploadTooLarge: "超过 512 KB",
  uploadWrongType: "只接受 .md 文件",
  uploadEmpty: "文件内容为空",
  copied: "已复制",
  copyFailed: "复制失败",
  previewHint: "画布使用这份设计自己的 token；组件样张来自文档的 components 区块",
  themeDefault: "默认",
  themeDark: "深色",
  themeNativeLight: "原生浅色",
  themeNativeDark: "原生深色",
  fontFallback: "未安装的自定义字体会回退到系统字体",
  fontDeclared: "声明字体",
  typeSample: "设计系统",
  sectionPalette: "配色",
  sectionType: "字体",
  sectionRadius: "圆角",
  sectionSpacing: "间距",
  sectionComponents: "组件",
  componentsEmpty: "这份文档没有 components token",
  specsTitle: "组件规格",
  componentName: "组件",
  componentBg: "背景",
  componentFg: "文字",
  componentRadius: "圆角",
  componentPadding: "内边距",
  demoSectionComponents: "组件样张",
  busyImport: "导入中…",
  busyUpload: "上传中…",
  busySave: "保存中…",
  busyDelete: "删除中…",
  seedMissing: "配置的源目录不可用，仍可手动导入文件",
  summaryEmpty: "没有摘要",
  cite: "引用",
  citeTitle: "复制引用命令，粘贴到对话框即可按该设计生成界面",
  citeCopied: "已复制引用命令，粘贴到对话框发送即可",
  citeHint: "在对话框粘贴发送，即按该设计的 token 与组件规范生成界面",
  citeCopy: "复制",
  share: "分享",
  shareTitle: "生成分享链接，24 小时内有效",
  sharing: "分享中…",
  shareCopied: "已复制分享链接 · 24 小时内有效",
  shareHint: "任何人打开链接即可查看这份设计的预览与文档，无需登录",
  shareExpires: "有效期至 {time}",
  shared: "已分享",
  sharedTitle: "分享链接生效中，点击查看或管理",
  reshare: "重新分享",
  reshareTitle: "生成新链接，重新计 24 小时；旧链接按各自的过期时间失效",
  unshare: "取消分享",
  unshared: "已取消分享，链接立即失效",
  listShared: "分享链接生效中",
  close: "关闭",
  back: "返回列表",
  langZh: "中",
  langEn: "EN",
};

const en = {
  menu: "Design",
  title: "Design",
  loading: "Loading…",
  errorTitle: "The console host half is not responding",
  errorHint: "Check that dsh-design-console is enabled and /design-console/api/ answers, then retry.",
  retry: "Retry",
  refresh: "Refresh",
  importFile: "Import file",
  importSeeds: "Re-import sources",
  importing: "Importing…",
  seedsDone: "Source import complete",
  searchPlaceholder: "Search name, summary or source",
  filterAll: "All",
  filterFavorite: "Favourites",
  countLine: "{n} designs · {s} structured · {i} inferred",
  countFavorites: "Favourites",
  sourceSeed: "Source dir",
  sourceUpload: "Upload",
  sourceManual: "Local",
  tokenInferred: "Inferred",
  tokenInferredHint: "No token block; colours and type were inferred from the prose",
  download: "Download",
  replace: "Replace file",
  replaceTitle: "Replace this DESIGN.md with a local file",
  favorite: "Favourite",
  unfavorite: "Unfavourite",
  delete: "Delete",
  confirmDelete: "Confirm delete",
  deleted: "Deleted",
  tabPreview: "Preview",
  tabDoc: "Document",
  tabSource: "Source",
  updatedAt: "Updated",
  lines: "lines",
  libraryRoot: "Library",
  emptyLibraryTitle: "The local library is empty",
  emptyLibraryText: "Import a DESIGN.md file, or import the configured source directories. Once imported you can preview tokens, read the document, edit the source and download it.",
  emptyMatch: "No matching designs",
  emptyMatchHint: "Try another keyword, or switch back to All.",
  selectHint: "Select a design to see its preview",
  detailError: "Could not load the detail",
  noPreviewTitle: "This document has no parseable design tokens",
  noPreviewText: "The Document and Source tabs still work. Tokens need YAML frontmatter or a ```yaml block in the body.",
  warnInferred: "No token block; colours and type were inferred from the prose",
  warnMissing: "No usable tokens; preview unavailable",
  warnComponents: "Components referenced missing tokens and were skipped",
  save: "Save",
  saving: "Saving…",
  saved: "Saved",
  reset: "Reset",
  unsaved: "Unsaved changes",
  uploadDone: "Imported",
  uploadDuplicates: "Already exists; selected the existing design",
  uploadTooLarge: "over 512 KB",
  uploadWrongType: "only .md files are accepted",
  uploadEmpty: "the file is empty",
  copied: "Copied",
  copyFailed: "Copy failed",
  previewHint: "The canvas uses this design's own tokens; component samples come from the components block",
  themeDefault: "Default",
  themeDark: "Dark",
  themeNativeLight: "Native light",
  themeNativeDark: "Native dark",
  fontFallback: "Custom fonts that are not installed fall back to system fonts",
  fontDeclared: "Declared font",
  typeSample: "Design system",
  sectionPalette: "Palette",
  sectionType: "Typography",
  sectionRadius: "Radius",
  sectionSpacing: "Spacing",
  sectionComponents: "Components",
  componentsEmpty: "This document has no components tokens",
  specsTitle: "Component specs",
  componentName: "Component",
  componentBg: "Background",
  componentFg: "Text",
  componentRadius: "Radius",
  componentPadding: "Padding",
  demoSectionComponents: "Component samples",
  busyImport: "Importing…",
  busyUpload: "Uploading…",
  busySave: "Saving…",
  busyDelete: "Deleting…",
  seedMissing: "The configured source directories are missing; file import still works",
  summaryEmpty: "No summary",
  cite: "Cite",
  citeTitle: "Copy the citation command; paste it into chat to build with this design",
  citeCopied: "Citation command copied — paste it into chat to use this design",
  citeHint: "Paste into chat to build with this design's tokens and component specs",
  citeCopy: "Copy",
  share: "Share",
  shareTitle: "Create a share link, valid for 24 hours",
  sharing: "Sharing…",
  shareCopied: "Share link copied · valid for 24 hours",
  shareHint: "Anyone with the link can view this design's preview and document, no sign-in needed",
  shareExpires: "Valid until {time}",
  shared: "Shared",
  sharedTitle: "Share link active — click to view or manage",
  reshare: "Share again",
  reshareTitle: "Create a new link with a fresh 24 hours; old links keep their own expiry",
  unshare: "Revoke link",
  unshared: "Share revoked — the link stops working now",
  listShared: "Share link active",
  close: "Close",
  back: "All designs",
  langZh: "中",
  langEn: "EN",
};

/* ------------------------------------------------------------------ helpers */

function dcFmt(template, values) {
  return String(template ?? "").replace(/\{([a-z]+)\}/gi, (whole, key) =>
    Object.prototype.hasOwnProperty.call(values, key) ? String(values[key]) : whole,
  );
}

function dcReadLocal(key) {
  try {
    if (typeof localStorage === "undefined") return "";
    const value = localStorage.getItem(key);
    return typeof value === "string" ? value : "";
  } catch {
    return "";
  }
}

function dcWriteLocal(key, value) {
  try {
    if (typeof localStorage === "undefined") return;
    if (value === "") localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // storage is optional
  }
}

async function dcApi(path, init) {
  const response = await fetch(`${API_BASE}${path}`, { cache: "no-store", ...(init ?? {}) });
  const text = await response.text();
  let payload = null;
  try {
    payload = JSON.parse(text);
  } catch {
    payload = null;
  }
  if (!response.ok || payload === null || payload.ok !== true) {
    const message = payload !== null && typeof payload.error === "string" ? payload.error : `HTTP ${response.status}`;
    throw new Error(message);
  }
  return payload.data;
}

function dcPost(path, body) {
  return dcApi(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
}

function dcFormatDate(iso) {
  if (typeof iso !== "string" || iso === "") return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function dcFormatBytes(bytes) {
  const value = Number(bytes ?? 0);
  if (value >= 1024 * 1024) return `${(value / (1024 * 1024)).toFixed(1)} MB`;
  if (value >= 1024) return `${(value / 1024).toFixed(1)} KB`;
  return `${value} B`;
}

function dcSourceLabel(design, t) {
  if (design.sourceKind === "seed") return t("sourceSeed");
  if (design.sourceKind === "upload") return t("sourceUpload");
  return t("sourceManual");
}

function dcMatchNarrow() {
  if (typeof window === "undefined") return false;
  if (typeof window.matchMedia === "function") {
    try {
      return window.matchMedia(NARROW_QUERY).matches;
    } catch {
      // fall through to the width check
    }
  }
  return typeof window.innerWidth === "number" && window.innerWidth > 0 && window.innerWidth <= 768;
}

/** Phone-width viewport state; drives the list/detail flow and nothing visual. */
function dcUseNarrow() {
  const [narrow, setNarrow] = useState(() => dcMatchNarrow());
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return undefined;
    let query = null;
    try {
      query = window.matchMedia(NARROW_QUERY);
    } catch {
      return undefined;
    }
    const onChange = (event) => setNarrow(event !== null && typeof event === "object" && typeof event.matches === "boolean" ? event.matches : query.matches);
    setNarrow(query.matches);
    if (typeof query.addEventListener === "function") query.addEventListener("change", onChange);
    else if (typeof query.addListener === "function") query.addListener(onChange);
    return () => {
      if (typeof query.removeEventListener === "function") query.removeEventListener("change", onChange);
      else if (typeof query.removeListener === "function") query.removeListener(onChange);
    };
  }, []);
  return narrow;
}



/* --------------------------------------------------------------------- ui */

function DcBtn({ children, onClick, kind, size, disabled, title, type }) {
  const classes = ["dc-btn"];
  if (kind !== undefined) classes.push(`is-${kind}`);
  if (size === "sm") classes.push("is-sm");
  return h(
    "button",
    { type: type ?? "button", className: classes.join(" "), onClick, disabled, title },
    children,
  );
}

function DcTag({ tone, children }) {
  return h("span", { className: tone === undefined ? "dc-tag" : `dc-tag ${tone}` }, children);
}

function DcStar({ filled }) {
  return h(
    "svg",
    {
      width: 12,
      height: 12,
      viewBox: "0 0 12 12",
      fill: filled ? "currentColor" : "none",
      stroke: "currentColor",
      strokeWidth: 1.1,
      strokeLinejoin: "round",
      "aria-hidden": "true",
    },
    h("path", { d: "M6 1.4l1.4 2.85 3.15.46-2.28 2.22.54 3.13L6 8.6 3.19 10.06l.54-3.13L1.45 4.71l3.15-.46z" }),
  );
}

function DcShareIcon() {
  return h(
    "svg",
    {
      width: 12,
      height: 12,
      viewBox: "0 0 12 12",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.1,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
    },
    h("circle", { cx: 9.3, cy: 2.7, r: 1.6 }),
    h("circle", { cx: 2.7, cy: 6, r: 1.6 }),
    h("circle", { cx: 9.3, cy: 9.3, r: 1.6 }),
    h("path", { d: "M4.2 5.3l3.6-1.9M4.2 6.7l3.6 1.9" }),
  );
}

function DcBackIcon() {
  return h(
    "svg",
    {
      width: 12,
      height: 12,
      viewBox: "0 0 12 12",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: 1.3,
      strokeLinecap: "round",
      strokeLinejoin: "round",
      "aria-hidden": "true",
    },
    h("path", { d: "M7.4 2.4L3.8 6l3.6 3.6" }),
  );
}

function DcEmpty({ title, text, path, children }) {
  return h(
    "div",
    { className: "dc-empty" },
    h("div", { className: "dc-emptyTitle" }, title),
    text === undefined ? null : h("div", { className: "dc-emptyText" }, text),
    path === undefined ? null : h("div", { className: "dc-emptyPath" }, path),
    children === undefined ? null : h("div", { className: "dc-emptyActions" }, children),
  );
}

function DcBanner({ tone, children }) {
  return h("div", { className: tone === undefined ? "dc-banner" : `dc-banner ${tone}` }, children);
}

function DcSpinner({ t }) {
  return h("div", { className: "dc-loading" }, h("span", { className: "dc-spinner" }), h("span", null, t("loading")));
}

/* --------------------------------------------------------------------- app */

function App({ t }) {
  const narrow = dcUseNarrow();
  const [pane, setPane] = useState("list");
  const [listState, setListState] = useState({ loading: true, error: "", data: null });
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedId, setSelectedId] = useState(() => dcReadLocal("dc:selected"));
  const [tab, setTab] = useState(() => {
    const stored = dcReadLocal("dc:tab");
    return stored === "doc" || stored === "source" ? stored : "preview";
  });
  const [detail, setDetail] = useState({ id: "", loading: false, error: "", data: null });
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState("");
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState("");
  const [descLang, setDescLang] = useState("zh");
  const [citeOpen, setCiteOpen] = useState(false);
  const [shareInfo, setShareInfo] = useState(null);
  const fileInput = useRef(null);
  const replaceInput = useRef(null);
  const replaceTarget = useRef("");
  const sequence = useRef(0);
  const bodyRef = useRef(null);

  const showToast = (text, error) => setToast({ text, error: error === true });

  const bootstrapList = async (preferred) => {
    setListState((previous) => ({ ...previous, loading: true, error: "" }));
    try {
      const data = await dcApi("state");
      setListState({ loading: false, error: "", data });
      const designs = data.designs ?? [];
      let next = preferred === undefined ? selectedId : preferred;
      if (next === "" || !designs.some((design) => design.id === next)) next = designs.length > 0 ? designs[0].id : "";
      setSelectedId(next);
    } catch (error) {
      setListState({ loading: false, error: error.message, data: null });
    }
  };

  const openDesign = async (id) => {
    if (id === "") {
      setDetail({ id: "", loading: false, error: "", data: null });
      return;
    }
    const token = sequence.current + 1;
    sequence.current = token;
    setDetail({ id, loading: true, error: "", data: null });
    try {
      const data = await dcApi(`design?id=${encodeURIComponent(id)}`);
      if (sequence.current !== token) return;
      setDetail({ id, loading: false, error: "", data });
      setDraft(data.markdown);
    } catch (error) {
      if (sequence.current !== token) return;
      setDetail({ id, loading: false, error: error.message, data: null });
    }
  };

  useEffect(() => {
    bootstrapList(selectedId);
  }, []);

  useEffect(() => {
    if (selectedId === "") {
      setDetail({ id: "", loading: false, error: "", data: null });
      return;
    }
    if (detail.id !== selectedId) openDesign(selectedId);
  }, [selectedId]);

  useEffect(() => {
    dcWriteLocal("dc:selected", selectedId);
  }, [selectedId]);

  useEffect(() => {
    dcWriteLocal("dc:tab", tab);
  }, [tab]);

  // Switching design, tab or pane starts the new content at its own top.
  useEffect(() => {
    const body = bodyRef.current;
    if (body !== null && typeof body === "object") body.scrollTop = 0;
  }, [selectedId, tab, pane]);

  useEffect(() => {
    if (toast === null) return undefined;
    const timer = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (confirmDelete === "") return undefined;
    const timer = setTimeout(() => setConfirmDelete(""), 4000);
    return () => clearTimeout(timer);
  }, [confirmDelete]);

  useEffect(() => {
    if (!citeOpen && shareInfo === null) return undefined;
    if (typeof window === "undefined" || typeof window.addEventListener !== "function") return undefined;
    const onKey = (event) => {
      if (event.key === "Escape") {
        setCiteOpen(false);
        setShareInfo(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [citeOpen, shareInfo]);

  const data = listState.data;
  const designs = data === null ? [] : data.designs;
  const active = designs.find((design) => design.id === selectedId) ?? null;
  const activeDetail = detail.data !== null && detail.id === selectedId ? detail.data : null;
  const dirty = activeDetail !== null && draft !== activeDetail.markdown;

  // Phone layout: one pane at a time. The empty library and host errors still
  // need the detail pane, which owns those states, so they force it open.
  const forceDetail = narrow && !listState.loading && (designs.length === 0 || listState.error !== "");
  const detailOpen = narrow && (pane === "detail" || forceDetail);
  const canGoBack = detailOpen && pane === "detail" && designs.length > 0 && listState.error === "";
  const rootClass = detailOpen ? "dc-root is-detailOpen" : "dc-root";

  const keyword = query.trim().toLowerCase();
  const filtered = designs
    .filter((design) => {
      if (filter === "favorites" && !design.favorite) return false;
      if (keyword === "") return true;
      return [design.name, design.summary, design.summaryZh, design.sourceLabel, design.id]
        .join(" ")
        .toLowerCase()
        .includes(keyword);
    })
    .sort((a, b) => {
      const favoriteDelta = (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0);
      if (favoriteDelta !== 0) return favoriteDelta;
      return a.name.localeCompare(b.name, "zh-CN");
    });

  const refreshAll = async () => {
    await bootstrapList(selectedId);
    if (selectedId !== "") openDesign(selectedId);
  };

  const importSeeds = async () => {
    setBusy("import");
    try {
      const result = await dcPost("import", {});
      await bootstrapList(selectedId);
      showToast(`${t("seedsDone")} · ${result.imported} / ${result.skipped}`);
    } catch (error) {
      showToast(error.message, true);
    } finally {
      setBusy("");
    }
  };

  const handleFiles = async (event, replaceId) => {
    const files = Array.from((event.target && event.target.files) || []);
    if (event.target) event.target.value = "";
    if (files.length === 0) return;
    setBusy(replaceId ? "replace" : "upload");
    let selected = "";
    let duplicates = 0;
    const failures = [];
    for (const file of files) {
      if (!/\.(md|markdown)$/i.test(file.name)) {
        failures.push(`${file.name}: ${t("uploadWrongType")}`);
        continue;
      }
      if (file.size > MAX_FILE_BYTES) {
        failures.push(`${file.name}: ${t("uploadTooLarge")}`);
        continue;
      }
      try {
        const content = await file.text();
        if (content.trim() === "") {
          failures.push(`${file.name}: ${t("uploadEmpty")}`);
          continue;
        }
        const result = await dcPost("upload", { filename: file.name, content, replaceId });
        if (result.created === false) duplicates += 1;
        selected = result.id;
      } catch (error) {
        failures.push(`${file.name}: ${error.message}`);
      }
    }
    setBusy("");
    await bootstrapList(selected === "" ? selectedId : selected);
    if (selected !== "") {
      setSelectedId(selected);
      setPane("detail");
      openDesign(selected);
    }
    if (failures.length > 0) showToast(failures[0], true);
    else showToast(duplicates > 0 ? t("uploadDuplicates") : t("uploadDone"));
  };

  const saveDraft = async () => {
    if (activeDetail === null || busy !== "") return;
    setBusy("save");
    try {
      const saved = await dcPost("save", { id: activeDetail.meta.id, markdown: draft });
      setDetail({ id: saved.meta.id, loading: false, error: "", data: saved });
      setDraft(saved.markdown);
      await bootstrapList(saved.meta.id);
      showToast(t("saved"));
    } catch (error) {
      showToast(error.message, true);
    } finally {
      setBusy("");
    }
  };

  const toggleFavorite = async (design) => {
    const next = !design.favorite;
    setListState((previous) => {
      if (previous.data === null) return previous;
      return {
        ...previous,
        data: {
          ...previous.data,
          designs: previous.data.designs.map((entry) => (entry.id === design.id ? { ...entry, favorite: next } : entry)),
          counts: {
            ...previous.data.counts,
            favorites: previous.data.counts.favorites + (next ? 1 : -1),
          },
        },
      };
    });
    setDetail((previous) => {
      if (previous.data === null || previous.data.meta.id !== design.id) return previous;
      return { ...previous, data: { ...previous.data, meta: { ...previous.data.meta, favorite: next } } };
    });
    try {
      await dcPost("meta", { id: design.id, favorite: next });
    } catch (error) {
      showToast(error.message, true);
      bootstrapList(selectedId);
    }
  };

  const deleteDesign = async (design) => {
    if (confirmDelete !== design.id) {
      setConfirmDelete(design.id);
      return;
    }
    setConfirmDelete("");
    setBusy("delete");
    try {
      await dcPost("delete", { id: design.id });
      await bootstrapList("");
      setPane("list");
      showToast(t("deleted"));
    } catch (error) {
      showToast(error.message, true);
    } finally {
      setBusy("");
    }
  };

  const downloadDesign = (design) => {
    const anchor = document.createElement("a");
    anchor.href = `${API_BASE}download?id=${encodeURIComponent(design.id)}`;
    anchor.download = "";
    anchor.rel = "noopener";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  const copyValue = async (value) => {
    try {
      if (navigator.clipboard === undefined || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(value);
      showToast(`${t("copied")} ${value}`);
    } catch {
      showToast(t("copyFailed"), true);
    }
  };

  const citeCommand = (id) => `/design-ref ${id}`;

  const citeDesign = async (design) => {
    const command = citeCommand(design.id);
    try {
      if (navigator.clipboard === undefined || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(command);
      showToast(t("citeCopied"));
    } catch {
      setCiteOpen(true);
    }
  };

  /** Reflect a share change in both the list row and the open detail. */
  const applyShareState = (id, share, shared) => {
    setListState((previous) => {
      if (previous.data === null) return previous;
      return {
        ...previous,
        data: {
          ...previous.data,
          designs: previous.data.designs.map((entry) => (entry.id === id ? { ...entry, shared } : entry)),
        },
      };
    });
    setDetail((previous) => {
      if (previous.data === null || previous.data.meta.id !== id) return previous;
      return { ...previous, data: { ...previous.data, meta: { ...previous.data.meta, share } } };
    });
  };

  const copyShareUrl = async (url) => {
    try {
      if (navigator.clipboard === undefined || typeof navigator.clipboard.writeText !== "function") {
        throw new Error("clipboard unavailable");
      }
      await navigator.clipboard.writeText(url);
      showToast(t("shareCopied"));
      return true;
    } catch {
      return false;
    }
  };

  const shareDesign = async (design) => {
    if (busy !== "") return;
    const current = design.share ?? null;
    if (current !== null) {
      setShareInfo({ ...current, id: design.id });
      return;
    }
    setBusy("share");
    try {
      const result = await dcPost("share", { id: design.id });
      applyShareState(design.id, result, true);
      const copied = await copyShareUrl(result.url);
      if (!copied) setShareInfo({ ...result, id: design.id });
    } catch (error) {
      showToast(error.message, true);
    } finally {
      setBusy("");
    }
  };

  const reshareDesign = async (design) => {
    if (busy !== "") return;
    setBusy("share");
    try {
      const result = await dcPost("share", { id: design.id });
      applyShareState(design.id, result, true);
      setShareInfo({ ...result, id: design.id });
      await copyShareUrl(result.url);
    } catch (error) {
      showToast(error.message, true);
    } finally {
      setBusy("");
    }
  };

  const unshareDesign = async (design) => {
    if (busy !== "") return;
    setBusy("unshare");
    try {
      await dcPost("unshare", { id: design.id });
      applyShareState(design.id, null, false);
      setShareInfo(null);
      showToast(t("unshared"));
    } catch (error) {
      showToast(error.message, true);
    } finally {
      setBusy("");
    }
  };

  const pickReplaceFile = (design) => {
    replaceTarget.current = design.id;
    if (replaceInput.current !== null) replaceInput.current.click();
  };

  const warnings = activeDetail === null ? [] : activeDetail.warnings;
  const warningText = {
    "tokens-inferred": t("warnInferred"),
    "tokens-missing": t("warnMissing"),
    "components-dropped": t("warnComponents"),
  };

  /** Selecting in the list opens the detail pane on phones. */
  const selectDesign = (design) => {
    setSelectedId(design.id);
    if (narrow) setPane("detail");
  };

  const renderList = () => {
    if (listState.loading && data === null) return h("div", { className: "dc-loading" }, h("span", { className: "dc-spinner" }), h("span", null, t("loading")));
    if (filtered.length === 0) {
      return h("div", { className: "dc-empty", style: { padding: "30px 16px" } }, h("div", { className: "dc-emptyTitle" }, t("emptyMatch")), h("div", { className: "dc-emptyText" }, t("emptyMatchHint")));
    }
    return filtered.map((design) =>
      h(
        "div",
        { key: design.id, className: design.id === selectedId ? "dc-item is-on" : "dc-item" },
        h(
          "button",
          { type: "button", className: "dc-itemMain", onClick: () => selectDesign(design) },
          h("span", { className: "dc-itemName" }, design.name),
          h("span", { className: "dc-itemSummary" }, (design.summaryZh || design.summary) === "" ? t("summaryEmpty") : (design.summaryZh || design.summary)),
          h(
            "span",
            { className: "dc-itemMeta" },
            design.tokenSource === "inferred" ? h(DcTag, { tone: "is-warn", title: t("tokenInferredHint") }, t("tokenInferred")) : null,
            h("span", { className: "dc-itemSource", title: design.sourcePath === null ? "" : design.sourcePath }, dcSourceLabel(design, t)),
          ),
        ),
        design.shared ? h("span", { className: "dc-sharedMark", title: t("listShared") }, h(DcShareIcon, {})) : null,
        h(
          "button",
          {
            type: "button",
            className: design.favorite ? "dc-star is-on" : "dc-star",
            title: design.favorite ? t("unfavorite") : t("favorite"),
            "aria-pressed": design.favorite,
            onClick: () => toggleFavorite(design),
          },
          h(DcStar, { filled: design.favorite }),
        ),
      ),
    );
  };

  const renderSourceTab = () => {
    if (activeDetail === null) return null;
    return h(
      "div",
      { className: "dc-source", style: { flex: "1 1 auto", minHeight: 0, display: "flex", flexDirection: "column", gap: "8px" } },
      h(
        "div",
        { className: "dc-srcBar" },
        h(
          "span",
          { className: "dc-srcMeta" },
          `${draft.split("\n").length} ${t("lines")} · ${dcFormatBytes(new Blob([draft]).size)}`,
        ),
        dirty ? h("span", { className: "dc-srcMeta dc-srcDirty" }, t("unsaved")) : null,
        h("span", { className: "dc-spacer" }),
        h(DcBtn, { size: "sm", onClick: () => setDraft(activeDetail.markdown), disabled: !dirty || busy !== "" }, t("reset")),
        h(DcBtn, { size: "sm", kind: "primary", onClick: saveDraft, disabled: !dirty || busy !== "" }, busy === "save" ? t("saving") : t("save")),
      ),
      h("textarea", {
        className: "dc-srcArea",
        value: draft,
        spellCheck: false,
        onChange: (event) => setDraft(event.target.value),
        onKeyDown: (event) => {
          if ((event.metaKey || event.ctrlKey) && String(event.key).toLowerCase() === "s") {
            event.preventDefault();
            saveDraft();
          }
        },
      }),
    );
  };

  const renderDetail = () => {
    if (listState.error !== "") {
      return h(
        "div",
        { className: "dc-empty" },
        h("div", { className: "dc-emptyTitle" }, t("errorTitle")),
        h("div", { className: "dc-emptyText" }, t("errorHint")),
        h("div", { className: "dc-emptyActions" }, h(DcBtn, { kind: "primary", onClick: () => bootstrapList(selectedId) }, t("retry"))),
      );
    }
    if (data === null) return h(DcSpinner, { t });
    if (designs.length === 0) {
      return h(
        DcEmpty,
        {
          title: t("emptyLibraryTitle"),
          text: t("emptyLibraryText"),
          path: `${t("libraryRoot")}: ${data.libraryRoot}`,
        },
        h(DcBtn, { kind: "primary", onClick: () => fileInput.current !== null && fileInput.current.click() }, t("importFile")),
        data.seedPaths.some((entry) => entry.kind !== "missing")
          ? h(DcBtn, { onClick: importSeeds, disabled: busy !== "" }, t("importSeeds"))
          : null,
      );
    }
    if (selectedId === "") {
      return h(DcEmpty, { title: t("selectHint") });
    }
    if (detail.error !== "") {
      return h(
        "div",
        { className: "dc-empty" },
        h("div", { className: "dc-emptyTitle" }, t("detailError")),
        h("div", { className: "dc-emptyText" }, detail.error),
        h("div", { className: "dc-emptyActions" }, h(DcBtn, { kind: "primary", onClick: () => openDesign(selectedId) }, t("retry"))),
      );
    }
    if (activeDetail === null) return h(DcSpinner, { t });
    const meta = activeDetail.meta;
    const hasZhDesc = typeof meta.descriptionZh === "string" && meta.descriptionZh !== "";
    const descText = descLang === "en" ? meta.description : (meta.descriptionZh || meta.description);
    return h(
      React.Fragment,
      null,
      h(
        "div",
        { className: "dc-detailHead" },
        canGoBack
          ? h(
              "div",
              { className: "dc-mobileBar" },
              h(
                "button",
                { type: "button", className: "dc-backBtn", onClick: () => setPane("list") },
                h(DcBackIcon, {}),
                h("span", null, t("back")),
              ),
            )
          : null,
        h(
          "div",
          { className: "dc-detailTitleRow" },
          h(
            "div",
            { className: "dc-titleBlock" },
            h("h2", { className: "dc-h2", title: meta.name }, meta.name),
            h(
              "div",
              { className: "dc-badges" },
              meta.tokenSource === "inferred" ? h(DcTag, { tone: "is-warn", title: t("tokenInferredHint") }, t("tokenInferred")) : null,
              h(DcTag, null, dcSourceLabel(meta, t)),
              meta.version === null ? null : h(DcTag, null, meta.version),
            ),
          ),
          h(
            "div",
            { className: "dc-actions" },
            h(DcBtn, { size: "sm", kind: "primary", onClick: () => citeDesign(meta), title: t("citeTitle") }, t("cite")),
            h(DcBtn, { size: "sm", onClick: () => downloadDesign(meta) }, t("download")),
            h(DcBtn, { size: "sm", onClick: () => pickReplaceFile(meta), disabled: busy !== "", title: t("replaceTitle") }, t("replace")),
            h(
              DcBtn,
              {
                size: "sm",
                kind: (meta.share ?? null) !== null ? "on" : undefined,
                onClick: () => shareDesign(meta),
                disabled: busy !== "",
                title: (meta.share ?? null) !== null ? t("sharedTitle") : t("shareTitle"),
              },
              busy === "share" ? t("sharing") : (meta.share ?? null) !== null ? t("shared") : t("share"),
            ),
            h(
              DcBtn,
              { size: "sm", kind: "danger", onClick: () => deleteDesign(meta), disabled: busy === "delete" },
              confirmDelete === meta.id ? t("confirmDelete") : t("delete"),
            ),
          ),
        ),
        descText === "" ? null : h(
          "div",
          { className: "dc-descRow" },
          h("p", { className: "dc-desc", title: descText }, descText),
          hasZhDesc
            ? h(
                "div",
                { className: "dc-seg dc-langSeg" },
                [["zh", t("langZh")], ["en", t("langEn")]].map(([id, label]) =>
                  h(
                    "button",
                    {
                      key: id,
                      type: "button",
                      className: descLang === id ? "dc-segBtn is-on" : "dc-segBtn",
                      onClick: () => setDescLang(id),
                    },
                    label,
                  ),
                ),
              )
            : null,
        ),
        h(
          "div",
          { className: "dc-metaLine" },
          h("span", null, `${t("updatedAt")} ${dcFormatDate(meta.updatedAt)}`),
          h("span", null, dcFormatBytes(meta.bytes)),
          meta.sourcePath === null ? null : h("span", { title: meta.sourcePath }, meta.sourceLabel),
        ),
        h(
          "div",
          { className: "dc-tabs" },
          h("button", { type: "button", className: tab === "preview" ? "dc-tab is-on" : "dc-tab", onClick: () => setTab("preview") }, t("tabPreview")),
          h("button", { type: "button", className: tab === "doc" ? "dc-tab is-on" : "dc-tab", onClick: () => setTab("doc") }, t("tabDoc")),
          h(
            "button",
            { type: "button", className: tab === "source" ? "dc-tab is-on" : "dc-tab", onClick: () => setTab("source") },
            t("tabSource"),
            dirty ? h("span", { className: "dc-tabNote" }, "•") : null,
          ),
        ),
      ),
      h(
        "div",
        { ref: bodyRef, className: tab === "source" ? "dc-detailBody is-source" : "dc-detailBody" },
        tab === "source"
          ? renderSourceTab()
          : tab === "doc"
            ? h("div", { className: "dc-md", dangerouslySetInnerHTML: { __html: dcRenderDocument(activeDetail.markdown) } })
            : h(
                React.Fragment,
                null,
                warnings.length > 0
                  ? h(
                      "div",
                      { className: "dc-banner is-note" },
                      warnings
                        .filter((code) => warningText[code] !== undefined)
                        .map((code) => h("span", { key: code }, warningText[code])),
                    )
                  : null,
                activeDetail.preview === null
                  ? h(
                      React.Fragment,
                      null,
                      h("div", { className: "dc-banner" }, t("noPreviewTitle")),
                      h("p", { className: "dc-hint" }, t("noPreviewText")),
                    )
                  : h(DemoBoard, {
                      preview: activeDetail.preview,
                      t,
                      onCopy: copyValue,
                    }),
              ),
      ),
    );
  };

  return h(
    "div",
    { className: rootClass },
    h(
      "div",
      { className: "dc-top" },
      h(
        "div",
        { className: "dc-titleRow" },
        h(
          "div",
          { className: "dc-titleText" },
          h("h1", { className: "dc-h1" }, t("title")),
          h(
            "div",
            { className: "dc-status" },
            h("span", { className: "dc-dot" }),
            data === null
              ? h("span", null, t("loading"))
              : h("span", null, dcFmt(t("countLine"), { n: data.counts.total, s: data.counts.structured, i: data.counts.inferred })),
            data === null
              ? null
              : h("span", null, `${t("countFavorites")} ${data.counts.favorites}`),
            data !== null && data.counts.total > 0 && !data.seedPaths.some((entry) => entry.kind !== "missing")
              ? h("span", null, t("seedMissing"))
              : null,
          ),
        ),
        h(
          "div",
          { className: "dc-actions" },
          data !== null && data.seedPaths.some((entry) => entry.kind !== "missing")
            ? h(DcBtn, { onClick: importSeeds, disabled: busy === "import" }, busy === "import" ? t("busyImport") : t("importSeeds"))
            : null,
          h(DcBtn, { kind: "primary", onClick: () => fileInput.current !== null && fileInput.current.click(), disabled: busy === "upload" }, t("importFile")),
          h(DcBtn, { onClick: refreshAll, disabled: busy !== "" }, t("refresh")),
        ),
      ),
    ),
    h(
      "div",
      { className: "dc-main" },
      h(
        "aside",
        { className: "dc-side" },
        h(
          "div",
          { className: "dc-sideTop" },
          h("input", {
            className: "dc-search",
            value: query,
            placeholder: t("searchPlaceholder"),
            onChange: (event) => setQuery(event.target.value),
          }),
          h(
            "div",
            { className: "dc-sideRow" },
            h(
              "div",
              { className: "dc-seg" },
              [
                ["all", t("filterAll")],
                ["favorites", t("filterFavorite")],
              ].map(([id, label]) =>
                h(
                  "button",
                  { key: id, type: "button", className: filter === id ? "dc-segBtn is-on" : "dc-segBtn", onClick: () => setFilter(id) },
                  label,
                ),
              ),
            ),
            h("span", { className: "dc-count" }, `${filtered.length}/${designs.length}`),
          ),
        ),
        h("div", { className: "dc-list" }, renderList()),
        h("div", { className: "dc-libRoot", title: data === null ? "" : data.libraryRoot }, `${t("libraryRoot")}: ${data === null ? "…" : data.libraryRoot}`),
      ),
      h("section", { className: "dc-detail" }, renderDetail()),
    ),
    h("input", {
      ref: fileInput,
      type: "file",
      accept: ".md,.markdown,text/markdown",
      multiple: true,
      style: { display: "none" },
      onChange: (event) => handleFiles(event, undefined),
    }),
    h("input", {
      ref: replaceInput,
      type: "file",
      accept: ".md,.markdown,text/markdown",
      style: { display: "none" },
      onChange: (event) => handleFiles(event, replaceTarget.current),
    }),
    citeOpen && selectedId !== ""
      ? h(
          "div",
          { className: "dc-citeOverlay", onClick: () => setCiteOpen(false) },
          h(
            "div",
            { className: "dc-citePop", onClick: (event) => event.stopPropagation() },
            h("code", { className: "dc-citeCmd" }, citeCommand(selectedId)),
            h("div", { className: "dc-citeHint" }, t("citeHint")),
            h(
              "div",
              { className: "dc-citeActions" },
              h(DcBtn, { size: "sm", kind: "primary", onClick: () => { copyValue(citeCommand(selectedId)); setCiteOpen(false); } }, t("citeCopy")),
              h(DcBtn, { size: "sm", onClick: () => setCiteOpen(false) }, t("close")),
            ),
          ),
        )
      : null,
    shareInfo !== null
      ? h(
          "div",
          { className: "dc-citeOverlay", onClick: () => setShareInfo(null) },
          h(
            "div",
            { className: "dc-citePop", onClick: (event) => event.stopPropagation() },
            h("code", { className: "dc-citeCmd" }, shareInfo.url),
            h("div", { className: "dc-citeHint" }, t("shareHint")),
            h("div", { className: "dc-citeHint" }, dcFmt(t("shareExpires"), { time: dcFormatDate(shareInfo.expiresAt) })),
            h(
              "div",
              { className: "dc-citeActions" },
              h(DcBtn, { size: "sm", kind: "danger", onClick: () => unshareDesign({ id: shareInfo.id }), disabled: busy !== "" }, t("unshare")),
              h("span", { className: "dc-spacer" }),
              h(DcBtn, { size: "sm", onClick: () => reshareDesign({ id: shareInfo.id }), disabled: busy !== "", title: t("reshareTitle") }, busy === "share" ? t("sharing") : t("reshare")),
              h(DcBtn, { size: "sm", kind: "primary", onClick: () => copyValue(shareInfo.url) }, t("citeCopy")),
              h(DcBtn, { size: "sm", onClick: () => setShareInfo(null) }, t("close")),
            ),
          ),
        )
      : null,
    toast === null ? null : h("div", { className: toast.error ? "dc-toast is-error" : "dc-toast" }, toast.text),
  );
}

/* ---------------------------------------------------------------- icon + register */

function DesignConsoleIcon({ size }) {
  return h(
    "svg",
    { width: size, height: size, viewBox: "0 0 16 16", fill: "none", "aria-hidden": "true" },
    h(
      "g",
      { stroke: "currentColor", strokeWidth: 1, strokeLinecap: "round", strokeLinejoin: "round" },
      h("rect", { x: 1.9, y: 1.9, width: 7.8, height: 7.8, rx: 2.2 }),
      h("path", { d: "M5.4 13.6h6a2.1 2.1 0 0 0 2.1-2.1v-6" }),
      h("circle", { cx: 5.8, cy: 5.8, r: 1.25, fill: "currentColor", stroke: "none" }),
    ),
  );
}

const inject = ["slots", "locale"];

function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "design-console dictionaries");
  const t = ctx.locale.bind(NS);

  ctx.effect(() => {
    const tag = document.createElement("style");
    tag.dataset.plugin = "dsh-design-console";
    tag.dataset.pluginCss = "dsh-design-console/console.css";
    tag.textContent = CSS;
    document.head.appendChild(tag);
    return () => {
      tag.remove();
    };
  }, "design-console styles");

  ctx.slots.inject("main", () =>
    ctx.slots.register(
      {
        name: "main",
        key: PANEL_KEY,
        locale: NS,
        inject: () => ({ t }),
      },
      App,
    ),
  );

  // Left sidebar row: directly below the Qoder dashboard (order 20), above the project console (30).
  ctx.slots.inject("sidebar.panellist", () =>
    ctx.slots.register(
      {
        name: "sidebar.panellist",
        id: PANEL_KEY,
        order: 25,
        locale: NS,
        label: () => t("menu"),
      },
      DesignConsoleIcon,
    ),
  );
}