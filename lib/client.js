window.__ModuleLoader__.load({
	id: "dsh-design-console",
	factory: (require) => {
		const React = require("react");
		const { useState, useEffect, useRef } = React;

/**
 * dsh-design-console — panel styles.
 *
 * Console chrome is built from `--dsw-*` tokens and follows the Harness theme.
 * The demo surface is the only place that uses document colours, fed through
 * `--dc-*` custom properties set on `.dc-demo`.
 *
 * This file is concatenated into the Client bundle and must not use ESM syntax.
 */

const CSS = `
.dc-root{box-sizing:border-box;flex:1 1 auto;height:100%;min-height:0;display:flex;flex-direction:column;
  background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);font:var(--dsw-font-s-14);position:relative;
  overflow:hidden}
.dc-root *{box-sizing:border-box}
.dc-root button,.dc-root input,.dc-root textarea{font:inherit;color:inherit}
.dc-root button{-webkit-tap-highlight-color:transparent;touch-action:manipulation}
.dc-mobileBar{display:none;align-items:center;margin-bottom:2px}
.dc-backBtn{cursor:pointer;display:inline-flex;align-items:center;gap:5px;border:0;border-radius:8px;
  background:transparent;color:var(--dsw-alias-label-secondary);padding:5px 8px 5px 4px;
  font:var(--dsw-font-xxs-12)}
.dc-backBtn:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.dc-backBtn:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-alias-state-business-primary);
  outline-offset:1px}

/* ---------------------------------------------------------------- top bar */
.dc-top{flex:none;padding:14px 24px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dc-titleRow{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}
.dc-titleText{min-width:0}
.dc-h1{margin:0;font:var(--dsw-font-m-18);color:var(--dsw-alias-label-primary)}
.dc-status{display:flex;align-items:center;gap:12px;margin-top:3px;flex-wrap:wrap;
  font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-caption);min-height:18px}
.dc-status .dc-dot{width:6px;height:6px;border-radius:50%;background:var(--dsw-alias-state-success-primary);flex:none}
.dc-actions{display:flex;align-items:center;gap:8px;flex:none;padding-top:2px;flex-wrap:wrap;justify-content:flex-end}
.dc-btn{cursor:pointer;border:1px solid var(--dsw-alias-border-l2);border-radius:var(--dsw-radius-sm,8px);
  background:transparent;color:var(--dsw-alias-label-primary);font:var(--dsw-font-xxs-12);
  padding:3px 10px;height:26px;display:inline-flex;align-items:center;gap:5px;white-space:nowrap}
.dc-btn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dc-btn:disabled{opacity:.45;cursor:default}
.dc-btn.is-primary{background:var(--dsw-alias-state-business-primary);border-color:transparent;color:#fff}
.dc-btn.is-primary:hover{filter:brightness(1.06)}
.dc-btn.is-danger{color:var(--dsw-alias-state-error-primary)}
.dc-btn.is-on{color:var(--dsw-alias-state-warn-primary);border-color:var(--dsw-alias-state-warn-primary)}
.dc-btn.is-ghost{border-color:transparent;padding:0 5px}
.dc-btn.is-sm{height:22px;padding:0 7px;font:var(--dsw-font-xxxs-11)}
.dc-btn:focus-visible,.dc-tab:focus-visible,.dc-segBtn:focus-visible,.dc-itemMain:focus-visible,
.dc-star:focus-visible,.dc-swatch:focus-visible{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-alias-state-business-primary);
  outline-offset:1px}

/* ----------------------------------------------------------------- layout */
.dc-main{flex:1 1 auto;min-height:0;min-width:0;display:flex;overflow:hidden}
.dc-side{width:268px;flex:none;min-height:0;display:flex;flex-direction:column;
  border-right:1px solid var(--dsw-alias-border-l1);background:var(--dsw-alias-bg-base)}
.dc-sideTop{flex:none;padding:10px 12px 8px;display:flex;flex-direction:column;gap:8px;
  border-bottom:1px solid var(--dsw-alias-border-l1)}
.dc-search{height:28px;width:100%;border:1px solid var(--dsw-alias-border-l2);border-radius:8px;
  background:transparent;padding:0 8px;font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-primary);min-width:0}
.dc-search::placeholder{color:var(--dsw-alias-label-caption)}
.dc-search:focus{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-alias-state-business-primary);outline-offset:-1px}
.dc-sideRow{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dc-count{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums;
  white-space:nowrap;margin-left:auto}
.dc-seg{display:inline-flex;flex:none;gap:2px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;padding:2px}
.dc-segBtn{cursor:pointer;border:0;background:transparent;color:var(--dsw-alias-label-secondary);
  border-radius:8px;padding:2px 7px;font:var(--dsw-font-xxxs-11);white-space:nowrap;flex:none}
.dc-segBtn:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dc-segBtn.is-on{color:var(--dsw-alias-label-primary);background:var(--dsw-alias-bg-layer-2);box-shadow:0 1px 2px #0000000d}
.dc-list{flex:1 1 auto;min-height:0;overflow:auto;padding:6px;overscroll-behavior:contain}
.dc-item{display:flex;align-items:stretch;border-radius:10px;border:1px solid transparent;margin-bottom:2px}
.dc-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
.dc-item.is-on{background:var(--dsw-alias-bg-layer-2);border-color:var(--dsw-alias-border-l2)}
.dc-itemMain{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px;text-align:left;
  background:transparent;border:0;border-radius:9px;padding:7px 6px 7px 8px;cursor:pointer}
.dc-itemName{font:var(--dsw-font-xxs-strong-12);color:var(--dsw-alias-label-primary);overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap}
.dc-itemSummary{font:var(--dsw-font-xxxs-11);line-height:15px;color:var(--dsw-alias-label-caption);
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-itemMeta{display:flex;align-items:center;gap:6px;font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);
  min-width:0;flex-wrap:wrap}
.dc-itemSource{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:128px}
.dc-star{flex:none;cursor:pointer;border:0;background:transparent;color:var(--dsw-alias-label-caption);
  width:24px;display:flex;align-items:center;justify-content:center;border-radius:8px}
.dc-star:hover{background:var(--dsw-alias-bg-layer-2);color:var(--dsw-alias-label-primary)}
.dc-star.is-on{color:var(--dsw-alias-state-warn-primary)}
.dc-sharedMark{flex:none;display:flex;align-items:center;justify-content:center;width:18px;
  color:var(--dsw-alias-state-business-primary)}
.dc-libRoot{flex:none;padding:8px 12px;border-top:1px solid var(--dsw-alias-border-l1);
  font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap}
.dc-tag{display:inline-flex;align-items:center;height:17px;padding:0 6px;border-radius:999px;
  border:1px solid var(--dsw-alias-border-l2);font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-secondary);
  white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
.dc-tag.is-token{color:var(--dsw-alias-state-business-primary);border-color:var(--dsw-alias-state-business-primary)}
.dc-tag.is-warn{color:var(--dsw-alias-state-warn-primary);border-color:var(--dsw-alias-state-warn-primary)}
.dc-tag.is-none{color:var(--dsw-alias-label-caption)}

/* ----------------------------------------------------------------- detail */
.dc-detail{flex:1 1 auto;min-width:0;min-height:0;display:flex;flex-direction:column;overflow:hidden}
.dc-detailHead{flex:none;min-width:0;padding:16px 24px 0;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dc-detailTitleRow{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex-wrap:wrap;row-gap:8px}
.dc-titleBlock{min-width:0;display:flex;flex-direction:column;gap:4px}
.dc-h2{margin:0;font:var(--dsw-font-m-18);color:var(--dsw-alias-label-primary);overflow-wrap:break-word}
.dc-badges{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.dc-desc{margin:8px 0 0;font:var(--dsw-font-xxs-12);line-height:18px;color:var(--dsw-alias-label-secondary);
  display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
.dc-descRow{display:flex;align-items:flex-start;gap:10px;margin-top:8px;min-width:0}
.dc-descRow .dc-desc{flex:1 1 auto;margin:0;min-width:0}
.dc-langSeg{flex:none;margin-top:1px}
.dc-metaLine{margin-top:6px;display:flex;align-items:center;gap:10px;flex-wrap:wrap;
  font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums}
.dc-tabs{display:flex;align-items:center;gap:22px;margin-top:10px}
.dc-tab{flex:none;cursor:pointer;background:transparent;border:0;border-bottom:2px solid transparent;
  padding:0 0 8px;margin-bottom:-1px;color:var(--dsw-alias-label-secondary);font:var(--dsw-font-s-14)}
.dc-tab:hover{color:var(--dsw-alias-label-primary)}
.dc-tab.is-on{color:var(--dsw-alias-label-primary);border-bottom-color:var(--dsw-alias-label-primary)}
.dc-tabNote{margin-left:6px;font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums}
.dc-detailBody{flex:1 1 auto;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;padding:16px 24px 44px;
  overscroll-behavior:contain}
.dc-detailBody.is-source{overflow:hidden;display:flex;flex-direction:column;gap:8px}

/* ------------------------------------------------------------- common bits */
.dc-hint{font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-caption);margin:0}
.dc-banner{display:flex;align-items:flex-start;gap:8px;border:1px solid var(--dsw-alias-border-l2);
  border-radius:10px;padding:8px 12px;font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-secondary);
  background:var(--dsw-alias-bg-layer-1);margin-bottom:12px}
.dc-banner.is-note{display:inline-flex;align-items:center;gap:6px;border:0;border-radius:0;padding:0;
  margin:0 0 2px;background:transparent;font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption)}
.dc-banner.is-note::before{content:"";width:5px;height:5px;border-radius:50%;flex:none;
  background:var(--dsw-alias-label-caption);opacity:.7}
.dc-banner.is-error{border-color:var(--dsw-alias-state-error-primary);color:var(--dsw-alias-state-error-primary)}
.dc-banner.is-info{border-color:var(--dsw-alias-border-l2)}
.dc-banner .dc-spacer{flex:1 1 auto}
.dc-empty{flex:1 1 auto;display:flex;flex-direction:column;align-items:center;justify-content:center;
  gap:8px;padding:40px 24px;text-align:center;color:var(--dsw-alias-label-secondary);min-height:0}
.dc-emptyTitle{font:var(--dsw-font-m-18);color:var(--dsw-alias-label-primary)}
.dc-emptyText{font:var(--dsw-font-xxs-12);max-width:520px;line-height:18px}
.dc-emptyPath{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);word-break:break-all;max-width:520px}
.dc-emptyActions{display:flex;gap:8px;margin-top:6px;flex-wrap:wrap;justify-content:center}
.dc-loading{display:flex;align-items:center;gap:8px;padding:24px 4px;font:var(--dsw-font-xxs-12);
  color:var(--dsw-alias-label-caption)}
.dc-spinner{width:12px;height:12px;border-radius:50%;border:1.5px solid var(--dsw-alias-border-l2);
  border-top-color:var(--dsw-alias-state-business-primary);animation:dcSpin .7s linear infinite;flex:none}
@keyframes dcSpin{to{transform:rotate(360deg)}}
.dc-toast{position:absolute;left:50%;bottom:18px;transform:translateX(-50%);z-index:20;
  background:var(--dsw-alias-bg-overlay,#2C2C2E);color:var(--dsw-alias-label-primary);
  border:1px solid var(--dsw-alias-border-l2);border-radius:10px;padding:7px 14px;
  font:var(--dsw-font-xxs-12);box-shadow:0 6px 24px #00000026;max-width:80%;white-space:nowrap;
  overflow:hidden;text-overflow:ellipsis}
.dc-toast.is-error{color:var(--dsw-alias-state-error-primary);border-color:var(--dsw-alias-state-error-primary)}

/* ------------------------------------------------------------------- cite */
.dc-citeOverlay{position:fixed;inset:0;z-index:40;background:#00000033;display:flex;align-items:center;justify-content:center}
.dc-citePop{background:var(--dsw-alias-bg-overlay,var(--dsw-alias-bg-layer-2));border:1px solid var(--dsw-alias-border-l2);
  border-radius:12px;padding:14px 16px;max-width:440px;width:calc(100% - 48px);box-shadow:0 12px 40px #00000040;
  display:flex;flex-direction:column;gap:8px}
.dc-citeCmd{font-family:var(--dsw-font-family-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);font-size:13px;
  background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l1);border-radius:8px;
  padding:8px 10px;word-break:break-all;user-select:all;color:var(--dsw-alias-label-primary)}
.dc-citeHint{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);line-height:16px}
.dc-citeActions{display:flex;gap:8px;justify-content:flex-end;align-items:center;flex-wrap:wrap}
.dc-citeActions .dc-spacer{flex:1 1 auto}

/* ----------------------------------------------------------------- source */
.dc-srcBar{flex:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.dc-srcBar .dc-spacer{flex:1 1 auto}
.dc-srcMeta{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums}
.dc-srcDirty{color:var(--dsw-alias-state-warn-primary)}
.dc-srcArea{flex:1 1 auto;min-height:0;width:100%;resize:none;border:1px solid var(--dsw-alias-border-l2);
  border-radius:10px;background:var(--dsw-alias-bg-base);color:var(--dsw-alias-label-primary);
  padding:10px 12px;font-family:var(--dsw-font-family-mono,ui-monospace,SFMono-Regular,Menlo,Consolas,monospace);
  font-size:12px;line-height:1.55;tab-size:2;white-space:pre;overflow:auto}
.dc-srcArea:focus{outline:var(--dsw-focus-ring-width,2px) solid var(--dsw-alias-state-business-primary);outline-offset:-1px}

/* ------------------------------------------------------------------- docs */
.dc-md{max-width:min(920px,100%);font:var(--dsw-font-s-14);line-height:1.72;color:var(--dsw-alias-label-primary);
  overflow-wrap:break-word}
.dc-md h1,.dc-md h2,.dc-md h3,.dc-md h4,.dc-md h5,.dc-md h6{margin:24px 0 10px;line-height:1.3;font-weight:600}
.dc-md h1{font-size:22px;margin-top:8px}
.dc-md h2{font-size:18px;border-bottom:1px solid var(--dsw-alias-border-l1);padding-bottom:6px}
.dc-md h3{font-size:15px}
.dc-md h4{font-size:14px}
.dc-md h5{font-size:13px}
.dc-md h6{font-size:12px;color:var(--dsw-alias-label-secondary)}
.dc-md p{margin:0 0 12px}
.dc-md ul,.dc-md ol{margin:0 0 12px;padding-left:22px}
.dc-md li{margin:3px 0}
.dc-md strong{font-weight:600}
.dc-md a{color:var(--dsw-alias-state-business-primary);text-decoration:none}
.dc-md a:hover{text-decoration:underline}
.dc-md code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;
  background:var(--dsw-alias-markdown-code-block,var(--dsw-alias-bg-layer-1));
  border:1px solid var(--dsw-alias-border-l1);border-radius:4px;padding:0 4px}
.dc-md pre.dc-code{margin:0 0 12px;background:var(--dsw-alias-markdown-code-block,var(--dsw-alias-bg-layer-1));
  border:1px solid var(--dsw-alias-border-l1);border-radius:8px;padding:10px 12px;overflow:auto;
  font-size:12px;line-height:1.55}
.dc-md pre.dc-code code{background:transparent;border:0;padding:0;font-size:12px}
.dc-md blockquote{margin:0 0 12px;padding:2px 0 2px 12px;border-left:2px solid var(--dsw-alias-border-l2);
  color:var(--dsw-alias-label-secondary)}
.dc-md blockquote p{margin:0}
.dc-md hr{border:0;border-top:1px solid var(--dsw-alias-border-l1);margin:18px 0}
.dc-md .dc-tableWrap{overflow:auto;margin:0 0 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px}
.dc-md table.dc-table{width:100%;border-collapse:separate;border-spacing:0;font-size:12px}
.dc-md table.dc-table th{position:sticky;top:0;background:var(--dsw-alias-bg-layer-1);text-align:left;
  font-weight:600;color:var(--dsw-alias-label-secondary);padding:7px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap}
.dc-md table.dc-table td{padding:6px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);vertical-align:top}
.dc-md table.dc-table tr:last-child td{border-bottom:0}
.dc-md .dc-fm{margin:0 0 14px;border:1px solid var(--dsw-alias-border-l1);border-radius:10px;
  background:var(--dsw-alias-bg-layer-1);padding:8px 10px}
.dc-md .dc-fm summary{cursor:pointer;font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-secondary);user-select:none}
.dc-md .dc-fm pre.dc-code{margin:8px 0 0;max-height:260px}

/* ------------------------------------------------------------------ demo */
.dc-preview{display:flex;flex-direction:column;gap:12px;min-width:0;max-width:100%}
.dc-previewBar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.dc-previewHint{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);max-width:100%;text-align:right}
.dc-demo{background:var(--dc-canvas);color:var(--dc-ink);font-family:var(--dc-font);
  border:1px solid var(--dsw-alias-border-l2);border-radius:12px;overflow:hidden;min-width:0;
  width:100%;max-width:100%}
.dc-demo *, .dc-demo *::before, .dc-demo *::after{box-sizing:border-box}
.dc-demoSection{padding:16px 20px;border-top:1px solid var(--dc-border);background:var(--dc-canvas);
  display:flex;flex-direction:column;gap:10px;min-width:0;max-width:100%}
.dc-demoSectionTitle{font-size:11px;text-transform:uppercase;letter-spacing:.08em}
.dc-demo>.dc-demoSection:first-child{border-top:0}
.dc-demoGallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:8px;min-width:0}
.dc-demoComp{display:flex;flex-direction:column;gap:5px;min-width:0;padding:8px;border:1px dashed var(--dc-border);
  border-radius:8px;background:transparent}
.dc-demoCompBox{display:flex;align-items:center;justify-content:center;text-align:center;max-height:88px;
  overflow:hidden;font-size:12px;line-height:1.25;min-width:0}
.dc-demoCompName{font-size:10px;color:var(--dc-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
  font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
.dc-demoDot{display:inline-block;flex:none}

/* ------------------------------------------------------------ token board */
.dc-tokens{display:flex;flex-direction:column;gap:10px}
.dc-h3{margin:8px 0 0;font:var(--dsw-font-xxs-strong-12);color:var(--dsw-alias-label-secondary);
  text-transform:uppercase;letter-spacing:.06em}
.dc-swatches{display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:8px}
.dc-swatch{display:flex;flex-direction:column;align-items:flex-start;gap:2px;min-width:0;cursor:pointer;
  border:1px solid var(--dsw-alias-border-l1);border-radius:10px;background:var(--dsw-alias-bg-layer-1);
  padding:7px;text-align:left}
.dc-swatch:hover{border-color:var(--dsw-alias-border-l3,var(--dsw-alias-border-l2))}
.dc-swatchChip{display:block;width:100%;height:26px;border-radius:6px;
  border:1px solid var(--dsw-alias-border-l1);margin-bottom:3px}
.dc-swatchName{font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-primary);max-width:100%;
  overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-swatchValue{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums;
  max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-swatchRole{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-state-business-primary)}
.dc-typeList{display:flex;flex-direction:column;gap:8px}
.dc-typeRow{display:grid;grid-template-columns:190px minmax(0,1fr);gap:12px;align-items:baseline;
  padding-bottom:8px;border-bottom:1px solid var(--dsw-alias-border-l1)}
.dc-typeRow:last-child{border-bottom:0}
.dc-typeMeta{display:flex;flex-direction:column;gap:2px;min-width:0}
.dc-typeMeta b{font:var(--dsw-font-xxs-strong-12);color:var(--dsw-alias-label-primary);overflow:hidden;
  text-overflow:ellipsis;white-space:nowrap}
.dc-typeMeta span{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);
  font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dc-typeSample{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.dc-scales{display:flex;flex-wrap:wrap;gap:12px}
.dc-scaleItem{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:64px}
.dc-radiusBox{display:block;width:56px;height:56px;border:1px solid var(--dsw-alias-border-l2);
  background:var(--dsw-alias-bg-layer-1)}
.dc-scaleName{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-secondary)}
.dc-scaleValue{font:var(--dsw-font-xxxs-11);color:var(--dsw-alias-label-caption);font-variant-numeric:tabular-nums}
.dc-spacingList{display:flex;flex-direction:column;gap:5px}
.dc-spacingRow{display:grid;grid-template-columns:96px 190px minmax(0,1fr);align-items:center;gap:8px}
.dc-spacingBar{display:block;height:8px;border-radius:4px;background:var(--dsw-alias-state-business-primary);opacity:.5;max-width:100%}
.dc-specs{margin-top:2px}
.dc-specs summary{cursor:pointer;font:var(--dsw-font-xxs-12);color:var(--dsw-alias-label-secondary);
  user-select:none;padding:4px 0}
.dc-specs summary:hover{color:var(--dsw-alias-label-primary)}
.dc-specs .dc-tableWrap{margin-top:8px;max-height:340px;overflow:auto;border:1px solid var(--dsw-alias-border-l1);
  border-radius:10px}
.dc-specs table.dc-table{width:100%;border-collapse:separate;border-spacing:0;font-size:12px}
.dc-specs th{position:sticky;top:0;background:var(--dsw-alias-bg-layer-1);text-align:left;padding:7px 10px;
  border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);white-space:nowrap}
.dc-specs td{padding:5px 10px;border-bottom:1px solid var(--dsw-alias-border-l1);white-space:nowrap;
  color:var(--dsw-alias-label-primary);max-width:260px;overflow:hidden;text-overflow:ellipsis}
.dc-specs tr:last-child td{border-bottom:0}
.dc-specName{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px}
.dc-specSwatch{display:inline-block;width:10px;height:10px;border-radius:3px;
  border:1px solid var(--dsw-alias-border-l1);margin-right:5px;vertical-align:-1px}
/* ------------------------------------------------------------- responsive */

/* Tablets and narrow windows: both panes stay, the chrome gets tighter. */
@media (max-width:1024px){
  .dc-top{padding:12px 18px 0}
  .dc-side{width:236px}
  .dc-detailHead{padding:14px 18px 0}
  .dc-detailBody{padding:14px 18px 40px}
}

/* Phones: one pane at a time, list first, detail behind a back button. */
@media (max-width:768px){
  .dc-top{padding:10px 14px 0}
  .dc-titleRow{flex-direction:column;align-items:stretch;gap:8px}
  .dc-h1{font-size:16px;line-height:22px}
  .dc-status{gap:8px;margin-top:2px}
  .dc-top .dc-actions{width:100%;flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;
    padding:0 0 10px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .dc-top .dc-actions::-webkit-scrollbar{display:none}
  .dc-top .dc-actions .dc-btn{flex:none}
  .dc-btn{height:34px;padding:0 12px;border-radius:10px}
  .dc-btn.is-sm{height:30px;padding:0 11px}
  .dc-btn.is-ghost{height:30px}

  .dc-root.is-detailOpen .dc-top{display:none}
  .dc-main{position:relative}
  .dc-side{width:100%;border-right:0}
  .dc-sideTop{padding:10px 14px 8px}
  .dc-search{height:38px;border-radius:10px;font-size:16px}
  .dc-sideRow{gap:6px}
  .dc-segBtn{padding:7px 12px;font-size:12px}
  .dc-count{font-size:12px}
  .dc-list{padding:6px 10px 12px;padding-bottom:calc(12px + env(safe-area-inset-bottom,0px))}
  .dc-item{border-radius:12px;margin-bottom:4px}
  .dc-itemMain{padding:10px 8px 10px 10px;gap:3px}
  .dc-itemName{font-size:14px;line-height:20px}
  .dc-itemSummary{font-size:12px;line-height:17px}
  .dc-itemMeta{font-size:11px}
  .dc-star{width:46px;border-radius:10px}
  .dc-star svg{width:16px;height:16px}
  .dc-libRoot{display:none}
  .dc-root.is-detailOpen .dc-side{display:none}
  .dc-root:not(.is-detailOpen) .dc-detail{display:none}
  .dc-detail{width:100%}
  .dc-mobileBar{display:flex}
  .dc-backBtn{height:38px;padding:0 12px 0 8px;font-size:13px;gap:6px}
  .dc-detailHead{padding:10px 14px 0}
  .dc-detailTitleRow{flex-direction:column;align-items:stretch;gap:8px}
  .dc-titleBlock{gap:3px}
  .dc-h2{font-size:17px;line-height:24px}
  .dc-detailHead .dc-actions{width:100%;flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;
    padding-bottom:2px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .dc-detailHead .dc-actions::-webkit-scrollbar{display:none}
  .dc-detailHead .dc-actions .dc-btn{flex:none}
  .dc-detailHead .dc-actions .dc-btn.is-sm{height:32px}
  .dc-desc{-webkit-line-clamp:2;font-size:12px;line-height:17px}
  .dc-descRow{gap:8px;margin-top:6px}
  .dc-metaLine{gap:8px;margin-top:5px}
  .dc-tabs{gap:0;margin-top:6px}
  .dc-tab{flex:1 1 0;text-align:center;padding:12px 0 10px;font-size:13px}
  .dc-detailBody{padding:12px 14px 30px;padding-bottom:calc(30px + env(safe-area-inset-bottom,0px))}

  .dc-preview{gap:10px}
  .dc-previewBar{gap:8px}
  .dc-previewHint{display:none}
  .dc-demoSection{padding:14px}
  .dc-swatches{grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:6px}
  .dc-swatch{padding:6px;border-radius:10px}
  .dc-swatchChip{height:24px}
  .dc-typeRow{grid-template-columns:minmax(0,1fr);gap:3px;padding-bottom:10px}
  .dc-typeSample{white-space:normal;overflow:visible;text-overflow:clip}
  .dc-spacingRow{grid-template-columns:62px minmax(0,1fr) auto;gap:6px}
  .dc-specs td{max-width:180px}
  .dc-h3{font-size:11px}

  .dc-srcBar{gap:6px}
  .dc-srcBar .dc-btn.is-sm{height:34px}
  .dc-srcArea{padding:10px;border-radius:10px;font-size:13px}

  .dc-citeOverlay{align-items:flex-end}
  .dc-citePop{width:100%;max-width:none;max-height:86vh;max-height:86dvh;overflow:auto;
    border-radius:16px 16px 0 0;padding:16px;padding-bottom:calc(18px + env(safe-area-inset-bottom,0px));
    padding-left:calc(16px + env(safe-area-inset-left,0px));
    padding-right:calc(16px + env(safe-area-inset-right,0px))}
  .dc-citeCmd{font-size:12px;padding:9px 10px}
  .dc-citeActions{flex-wrap:wrap;gap:6px}
  .dc-citeActions .dc-btn{flex:1 1 auto;justify-content:center;height:38px}
  .dc-citeActions .dc-spacer{display:none}
  .dc-toast{bottom:16px;bottom:calc(16px + env(safe-area-inset-bottom,0px));
    max-width:calc(100% - 28px);white-space:normal}
  .dc-empty{padding:28px 18px}
  .dc-emptyText{font-size:12px}
  .dc-loading{padding:20px 2px}
}

/* Very small phones: fewer columns and tighter specimens. */
@media (max-width:420px){
  .dc-demoGallery{grid-template-columns:repeat(auto-fill,minmax(116px,1fr))}
  .dc-swatches{grid-template-columns:repeat(2,minmax(0,1fr))}
  .dc-demoCompBox{max-height:72px}
  .dc-demoSectionTitle{font-size:10px}
  .dc-top .dc-actions .dc-btn,.dc-detailHead .dc-actions .dc-btn{padding:0 10px}
}

/* Phones on their side: the header stack must not eat the viewport. */
@media (max-height:520px){
  .dc-top{padding-top:8px}
  .dc-detailHead{padding-top:8px}
  .dc-empty{padding-top:18px;padding-bottom:18px}
}

/* iOS zooms into a focused field under 16px; keep the editor legible instead. */
@supports (-webkit-touch-callout:none){
  @media (max-width:768px){
    .dc-search,.dc-srcArea{font-size:16px}
  }
}
`;


/**
 * Markdown rendering for the document tab.
 *
 * The library is local and user-owned, but documents can be uploaded, so every
 * text run is escaped and link targets are restricted to http(s), mailto,
 * fragments and absolute paths. No raw HTML from the document ever reaches the
 * page; only the tags built here do.
 *
 * This file is concatenated into the Client bundle and must not use ESM syntax.
 */

function dcEscape(text) {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dcSafeHref(href) {
  const value = String(href ?? "").replace(/&amp;/g, "&").trim();
  if (value === "") return null;
  if (/^(https?:|mailto:)/i.test(value)) return value;
  if (value.startsWith("#") && !/[<>"\s]/.test(value)) return value;
  if (value.startsWith("/") && !/^\/\//.test(value) && !/[<>"\s]/.test(value)) return value;
  return null;
}

function dcRenderInline(text) {
  const codeSpans = [];
  let out = dcEscape(text).replace(/`([^`\n]+)`/g, (_whole, code) => {
    codeSpans.push(code);
    return `\u0000${codeSpans.length - 1}\u0000`;
  });

  out = out.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, "$1");
  out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (whole, label, href) => {
    const safe = dcSafeHref(href);
    if (safe === null) return label;
    return `<a href="${dcEscape(safe)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^_]+)__/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  out = out.replace(/(^|[^_])_([^_\n]+)_/g, "$1<em>$2</em>");
  out = out.replace(/\u0000(\d+)\u0000/g, (_whole, index) => `<code>${dcEscape(codeSpans[Number(index)] ?? "")}</code>`);
  return out;
}

function dcSplitFrontmatter(markdown) {
  const text = String(markdown ?? "").replace(/^\uFEFF/, "");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (match === null) return { frontmatter: null, body: text };
  return { frontmatter: match[1], body: text.slice(match[0].length) };
}

function dcSplitRow(line) {
  let text = String(line).trim();
  if (text.startsWith("|")) text = text.slice(1);
  if (text.endsWith("|")) text = text.slice(0, -1);
  return text.split("|").map((cell) => cell.trim());
}

function dcIsTableSeparator(line) {
  const text = String(line).trim();
  if (text === "" || !text.includes("-")) return false;
  return /^\|?[\s:|-]+\|[\s:|-]*$/.test(text);
}

function dcIsSpecialStart(line) {
  const text = line.trim();
  return (
    text === "" ||
    /^#{1,6}\s/.test(text) ||
    text.startsWith("```") ||
    text.startsWith("|") ||
    text.startsWith(">") ||
    /^[-*+]\s+/.test(text) ||
    /^\d+[.)]\s+/.test(text) ||
    /^ {0,3}([-*_])\s*(\1\s*){2,}$/.test(text)
  );
}

function dcRenderMarkdown(markdown) {
  const lines = String(markdown ?? "").replace(/\r\n?/g, "\n").split("\n");
  const html = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    const trimmed = line.trim();

    if (trimmed === "") {
      index += 1;
      continue;
    }

    const fence = trimmed.match(/^```\s*([A-Za-z0-9_+-]*)\s*$/);
    if (fence !== null) {
      index += 1;
      const code = [];
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
        code.push(lines[index]);
        index += 1;
      }
      index += 1;
      html.push(`<pre class="dc-code"><code>${dcEscape(code.join("\n"))}</code></pre>`);
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading !== null) {
      const level = heading[1].length;
      html.push(`<h${level}>${dcRenderInline(heading[2])}</h${level}>`);
      index += 1;
      continue;
    }

    if (/^ {0,3}([-*_])\s*(\1\s*){2,}$/.test(trimmed)) {
      html.push("<hr/>");
      index += 1;
      continue;
    }

    if (trimmed.startsWith("|") && index + 1 < lines.length && dcIsTableSeparator(lines[index + 1])) {
      const header = dcSplitRow(trimmed);
      index += 2;
      const rows = [];
      while (index < lines.length && lines[index].trim().startsWith("|")) {
        rows.push(dcSplitRow(lines[index]));
        index += 1;
      }
      const head = header.map((cell) => `<th>${dcRenderInline(cell)}</th>`).join("");
      const body = rows
        .map((row) => `<tr>${header.map((_cell, column) => `<td>${dcRenderInline(row[column] ?? "")}</td>`).join("")}</tr>`)
        .join("");
      html.push(`<div class="dc-tableWrap"><table class="dc-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`);
      continue;
    }

    if (trimmed.startsWith(">")) {
      const quote = [];
      while (index < lines.length && lines[index].trim().startsWith(">")) {
        quote.push(lines[index].trim().replace(/^>\s?/, ""));
        index += 1;
      }
      html.push(`<blockquote><p>${dcRenderInline(quote.join(" "))}</p></blockquote>`);
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed) || /^\d+[.)]\s+/.test(trimmed)) {
      const ordered = /^\d+[.)]\s+/.test(trimmed);
      const items = [];
      while (index < lines.length) {
        const candidate = lines[index].trim();
        const match = ordered ? candidate.match(/^\d+[.)]\s+(.*)$/) : candidate.match(/^[-*+]\s+(.*)$/);
        if (match === null) break;
        items.push(`<li>${dcRenderInline(match[1])}</li>`);
        index += 1;
      }
      html.push(ordered ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
      continue;
    }

    const paragraph = [];
    while (index < lines.length && !dcIsSpecialStart(lines[index])) {
      paragraph.push(lines[index].trim());
      index += 1;
    }
    if (paragraph.length === 0) {
      index += 1;
      continue;
    }
    html.push(`<p>${dcRenderInline(paragraph.join(" "))}</p>`);
  }

  return html.join("\n");
}

/** Render a full document, keeping the token frontmatter available on demand. */
function dcRenderDocument(markdown) {
  const { frontmatter, body } = dcSplitFrontmatter(markdown);
  const parts = [];
  if (frontmatter !== null) {
    parts.push(
      `<details class="dc-fm"><summary>frontmatter</summary><pre class="dc-code">${dcEscape(frontmatter)}</pre></details>`,
    );
  }
  parts.push(dcRenderMarkdown(body));
  return parts.join("\n");
}

/**
 * The token-driven demo board.
 *
 * Everything inside `.dc-demo` is styled from the document's own tokens through
 * CSS custom properties; the token panels below it use the Harness theme so the
 * console chrome stays consistent with the host.
 *
 * This file is concatenated into the Client bundle and must not use ESM syntax.
 */

const hDemo = React.createElement;

function dcTypeStyle(token) {
  if (token === null || token === undefined) return {};
  const style = {};
  if (token.fontFamily !== undefined) style.fontFamily = token.fontFamily;
  if (token.fontSize !== undefined) style.fontSize = token.fontSize;
  if (token.fontWeight !== undefined) style.fontWeight = token.fontWeight;
  if (token.lineHeight !== undefined) style.lineHeight = token.lineHeight;
  if (token.letterSpacing !== undefined) style.letterSpacing = token.letterSpacing;
  return style;
}

function dcHumanize(name) {
  const text = String(name ?? "").replace(/[-_]+/g, " ").trim();
  if (text === "") return name;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function dcClampPadding(value) {
  if (typeof value !== "string" || value === "") return undefined;
  return value
    .split(/\s+/)
    .map((part) => {
      const px = part.match(/^(\d+(?:\.\d+)?)px$/);
      if (px === null) return part;
      return `${Math.min(Number(px[1]), 16)}px`;
    })
    .join(" ");
}

function dcComponent(component, themeId) {
  if (component === null || component === undefined) return null;
  return component.styles[themeId] ?? component.styles.default ?? null;
}

function dcDemoVars(theme, preview) {
  return {
    "--dc-canvas": theme.canvas,
    "--dc-ink": theme.ink,
    "--dc-muted": theme.muted,
    "--dc-accent": theme.accent,
    "--dc-on-accent": theme.onAccent,
    "--dc-surface": theme.surface,
    "--dc-surface-2": theme.surface2,
    "--dc-border": theme.border,
    "--dc-r-sm": preview.radius.sm,
    "--dc-r-md": preview.radius.md,
    "--dc-r-lg": preview.radius.lg,
    "--dc-r-pill": preview.radius.pill,
    "--dc-sp-sm": preview.space.sm,
    "--dc-sp-md": preview.space.md,
    "--dc-sp-lg": preview.space.lg,
    "--dc-font": theme.fontFamily ?? preview.fonts.body,
  };
}

function dcPx(value) {
  const match = String(value ?? "").match(/^(-?\d+(?:\.\d+)?)px$/);
  return match === null ? null : Number(match[1]);
}

function dcCapLength(value, max) {
  const px = dcPx(value);
  return px === null ? value : `${Math.min(px, max)}px`;
}

/** Keep component specimens readable; the declared type scale stays in the typography board. */
function dcCapType(token, maxFontSize) {
  const style = dcTypeStyle(token);
  if (style.fontSize !== undefined) style.fontSize = dcCapLength(style.fontSize, maxFontSize);
  return style;
}

function DemoGallery({ preview, themeId, t }) {
  if (preview.components.length === 0) return null;
  const visible = preview.components.slice(0, 28);
  return hDemo(
    "div",
    { className: "dc-demoSection" },
    hDemo(
      "span",
      { className: "dc-demoSectionTitle", style: { color: "var(--dc-muted)" } },
      `${t("demoSectionComponents")} · ${preview.components.length}`,
    ),
    hDemo(
      "div",
      { className: "dc-demoGallery" },
      visible.map((component) => {
        const style = dcComponent(component, themeId) ?? {};
        const isDot = style.size !== null && style.typography === null && style.padding === null;
        return hDemo(
          "div",
          { key: component.name, className: "dc-demoComp" },
          isDot
            ? hDemo("span", {
                className: "dc-demoDot",
                style: {
                  width: style.size,
                  height: style.size,
                  background: style.backgroundColor ?? "var(--dc-accent)",
                  borderRadius: style.radius ?? "var(--dc-r-pill)",
                },
              })
            : hDemo(
                "span",
                {
                  className: "dc-demoCompBox",
                  style: {
                    background: style.backgroundColor ?? "transparent",
                    color: style.textColor ?? "var(--dc-ink)",
                    borderRadius: style.radius ?? "var(--dc-r-sm)",
                    padding: dcClampPadding(style.padding) ?? "6px 10px",
                    border: style.borderColor === null ? "1px solid transparent" : `1px solid ${style.borderColor}`,
                    height: style.height ?? undefined,
                    ...dcCapType(style.typography, 13),
                  },
                },
                dcHumanize(component.name),
              ),
          hDemo("span", { className: "dc-demoCompName", title: component.description ?? component.name }, component.name),
        );
      }),
    ),
  );
}

function DemoSurface({ preview, themeId, t }) {
  if (preview.components.length === 0) return null;
  const theme = preview.themes.find((entry) => entry.id === themeId) ?? preview.themes[0];
  return hDemo(
    "div",
    { className: "dc-demo", style: dcDemoVars(theme.theme, preview) },
    hDemo(DemoGallery, { preview, themeId, t }),
  );
}

function SwatchGrid({ palette, t, onCopy }) {
  return hDemo(
    "div",
    { className: "dc-swatches" },
    palette.map((entry) =>
      hDemo(
        "button",
        {
          key: entry.name,
          type: "button",
          className: "dc-swatch",
          title: `${entry.name}: ${entry.value}`,
          onClick: () => onCopy(entry.value),
        },
        hDemo("span", { className: "dc-swatchChip", style: { background: entry.value } }),
        hDemo("span", { className: "dc-swatchName" }, entry.name),
        hDemo("span", { className: "dc-swatchValue" }, entry.value),
        entry.role === null ? null : hDemo("span", { className: "dc-swatchRole" }, entry.role),
      ),
    ),
  );
}

function TypeSpecimens({ preview, t }) {
  const fonts = preview.fonts;
  return hDemo(
    "div",
    { className: "dc-typeList" },
    hDemo(
      "p",
      { className: "dc-hint" },
      `${t("fontFallback")} · ${t("fontDeclared")}: ${fonts.display}`,
    ),
    preview.typography.map((entry) => {
      const token = entry.token;
      const metrics = [token.fontSize, token.fontWeight, token.lineHeight === undefined ? null : `LH ${token.lineHeight}`, token.letterSpacing === undefined ? null : `LS ${token.letterSpacing}`]
        .filter(Boolean)
        .join(" · ");
      return hDemo(
        "div",
        { key: entry.name, className: "dc-typeRow" },
        hDemo(
          "div",
          { className: "dc-typeMeta" },
          hDemo("b", null, entry.name),
          hDemo("span", null, metrics),
        ),
        hDemo(
          "div",
          { className: "dc-typeSample", style: dcTypeStyle(token) },
          `${t("typeSample")} · 设计系统 0123456789`,
        ),
      );
    }),
  );
}

function RadiusScale({ preview, t }) {
  const values = preview.radii.slice(0, 10);
  return hDemo(
    "div",
    { className: "dc-scales" },
    values.map((entry) =>
      hDemo(
        "div",
        { key: entry.name, className: "dc-scaleItem" },
        hDemo("span", { className: "dc-radiusBox", style: { borderRadius: entry.value } }),
        hDemo("span", { className: "dc-scaleName" }, entry.name),
        hDemo("span", { className: "dc-scaleValue" }, entry.value),
      ),
    ),
  );
}

function SpacingScale({ preview, t }) {
  const values = preview.spacing.slice(0, 14);
  const max = values.reduce((best, entry) => {
    const num = Number.parseFloat(entry.value);
    return Number.isFinite(num) && num > best ? num : best;
  }, 1);
  return hDemo(
    "div",
    { className: "dc-spacingList" },
    values.map((entry) => {
      const num = Number.parseFloat(entry.value);
      const width = Number.isFinite(num) ? `${Math.max(2, Math.round((num / max) * 180))}px` : "auto";
      return hDemo(
        "div",
        { key: entry.name, className: "dc-spacingRow" },
        hDemo("span", { className: "dc-scaleName" }, entry.name),
        hDemo("span", { className: "dc-spacingBar", style: { width } }),
        hDemo("span", { className: "dc-scaleValue" }, entry.value),
      );
    }),
  );
}

function ComponentSpecs({ preview, themeId, t }) {
  if (preview.components.length === 0) {
    return hDemo("p", { className: "dc-hint" }, t("componentsEmpty"));
  }
  return hDemo(
    "details",
    { className: "dc-specs" },
    hDemo("summary", null, `${t("specsTitle")} · ${preview.components.length}`),
    hDemo(
      "div",
      { className: "dc-tableWrap" },
      hDemo(
        "table",
        { className: "dc-table" },
        hDemo(
          "thead",
          null,
          hDemo(
            "tr",
            null,
            hDemo("th", null, t("componentName")),
            hDemo("th", null, t("componentBg")),
            hDemo("th", null, t("componentFg")),
            hDemo("th", null, t("componentRadius")),
            hDemo("th", null, t("componentPadding")),
          ),
        ),
        hDemo(
          "tbody",
          null,
          preview.components.map((component) => {
            const style = dcComponent(component, themeId) ?? {};
            return hDemo(
              "tr",
              { key: component.name },
              hDemo("td", { className: "dc-specName" }, component.name),
              hDemo("td", null, hDemo("span", { className: "dc-specSwatch", style: { background: style.backgroundColor ?? "transparent" } }), style.backgroundColor ?? "—"),
              hDemo("td", null, hDemo("span", { className: "dc-specSwatch", style: { background: style.textColor ?? "transparent" } }), style.textColor ?? "—"),
              hDemo("td", null, style.radius ?? "—"),
              hDemo("td", null, style.padding ?? (style.size === null ? "—" : style.size)),
            );
          }),
        ),
      ),
    ),
  );
}

function TokenBoard({ preview, themeId, t, onCopy }) {
  return hDemo(
    "div",
    { className: "dc-tokens" },
    hDemo("h3", { className: "dc-h3" }, t("sectionPalette")),
    hDemo(SwatchGrid, { palette: preview.palette, t, onCopy }),
    hDemo("h3", { className: "dc-h3" }, t("sectionType")),
    hDemo(TypeSpecimens, { preview, t }),
    hDemo("h3", { className: "dc-h3" }, t("sectionRadius")),
    hDemo(RadiusScale, { preview, t }),
    hDemo("h3", { className: "dc-h3" }, t("sectionSpacing")),
    hDemo(SpacingScale, { preview, t }),
    hDemo("h3", { className: "dc-h3" }, t("sectionComponents")),
    hDemo(ComponentSpecs, { preview, themeId, t }),
  );
}

function DemoBoard({ preview, t, onCopy }) {
  const [themeId, setThemeId] = React.useState(preview.defaultThemeId);
  const active = preview.themes.some((entry) => entry.id === themeId) ? themeId : preview.themes[0].id;
  const activeTheme = preview.themes.find((entry) => entry.id === active) ?? preview.themes[0];
  const hasComponents = preview.components.length > 0;
  return hDemo(
    "div",
    { className: "dc-preview" },
    hasComponents
      ? hDemo(
          "div",
          { className: "dc-previewBar" },
          preview.themes.length > 1
            ? hDemo(
                "div",
                { className: "dc-seg" },
                preview.themes.map((entry) =>
                  hDemo(
                    "button",
                    {
                      key: entry.id,
                      type: "button",
                      className: entry.id === active ? "dc-segBtn is-on" : "dc-segBtn",
                      onClick: () => setThemeId(entry.id),
                    },
                    entry.id === "dark" ? t("themeDark") : t("themeDefault"),
                  ),
                ),
              )
            : hDemo("span", { className: "dc-hint" }, activeTheme.mode === "dark" ? t("themeNativeDark") : t("themeNativeLight")),
          hDemo("span", { className: "dc-previewHint" }, t("previewHint")),
        )
      : null,
    hasComponents
      ? hDemo(DemoSurface, { preview, themeId: active, t })
      : hDemo("div", { className: "dc-banner" }, t("componentsEmpty")),
    hDemo(TokenBoard, { preview, themeId: active, t, onCopy }),
  );
}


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

		return { inject, apply, name: NS };
	},
});
