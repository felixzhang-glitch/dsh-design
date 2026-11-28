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
