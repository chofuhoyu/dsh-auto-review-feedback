/** Injected card styles; only host theme tokens (with conservative fallbacks). */
export const STYLE_MARKER = 'dsh-auto-review-feedback'

export const STYLES = `
.arf-root {
  --arf-footprint-max: min(440px, 50dvh);
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-height: var(--arf-footprint-max);
  min-height: 0;
  box-sizing: border-box;
  padding: 8px calc(var(--dsh-composer-side-clearance, 16px) + 16px) 12px;
}
.arf-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: var(--dsh-chat-content-width, 880px);
  max-height: calc(var(--arf-footprint-max) - 20px);
  min-height: 0;
  box-sizing: border-box;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-state-warn-secondary, #f7ad31);
  border-radius: var(--dsw-radius-xl, 20px);
  background: var(--dsw-specific-input-major, #fff);
  color: var(--dsw-alias-label-primary, #1d2129);
  box-shadow: var(--dsw-shadow-lv2, 0 4px 12px 0 rgba(0, 0, 0, 0.02), 0 2px 8px 0 rgba(0, 0, 0, 0.04));
  font-size: 13px;
  line-height: 1.55;
}
.arf-strip {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 16px;
  background: var(--dsw-alias-state-warn-tertiary, #fef5e7);
  color: var(--dsw-alias-state-warn-primary, #f59e0b);
  font-size: 13px;
  line-height: 18px;
}
.arf-dot {
  width: 6px;
  height: 6px;
  margin: 0 2px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}
.arf-body {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  gap: 5px;
  box-sizing: border-box;
  min-height: 0;
  overflow: hidden;
  padding: 12px 16px 0;
}
.arf-body:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #247bbf); outline-offset: -2px; }
.arf-title { flex: none; color: var(--dsw-alias-label-primary, #1d2129); font-size: 15px; font-weight: 500; line-height: 24px; }
.arf-meta { display: flex; flex: none; gap: 10px; flex-wrap: wrap; color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 12px; }
.arf-tool { color: var(--dsw-alias-label-secondary, #4b5563); font-weight: 500; }
.arf-detail { display: flex; flex-direction: column; flex: 0 1 auto; gap: 5px; min-height: 0; overflow: hidden; }
.arf-section { display: flex; flex-direction: column; gap: 5px; }
.arf-section-head { display: flex; flex: none; align-items: center; flex-wrap: wrap; gap: 2px 8px; }
.arf-section-actions { display: flex; flex: none; align-items: center; flex-wrap: wrap; gap: 10px; margin-left: auto; }
.arf-label { color: var(--dsw-alias-label-secondary, #4b5563); font-weight: 500; }
.arf-reason-section { flex: 0 1 auto; min-height: 0; overflow: hidden; }
.arf-detail:has(.arf-command--expanded) .arf-reason-section { min-height: 72px; }
.arf-reason-label { display: inline-flex; align-items: center; gap: 5px; }
.arf-info {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 14px;
  height: 14px;
  box-sizing: border-box;
  border: 1px solid currentColor;
  border-radius: 50%;
  color: var(--dsw-alias-label-tertiary, #6b7280);
  cursor: help;
  font-size: 10px;
  font-weight: 600;
  line-height: 1;
}
.arf-info:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #247bbf); outline-offset: 1px; }
.arf-reason {
  position: relative;
  display: flex;
  flex: 0 1 auto;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2, #f7f8fa);
  padding: 10px;
}
.arf-reason-scroll { flex: 0 1 auto; min-height: 0; overflow-y: auto; }
.arf-reason-text {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 13px;
  line-height: 1.55;
}
.arf-reason-text--clamped {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  overflow: hidden;
}
.arf-reason-measure {
  position: absolute;
  top: 10px;
  right: 10px;
  left: 10px;
  visibility: hidden;
  pointer-events: none;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 13px;
  line-height: 1.55;
}
.arf-toggle {
  appearance: none;
  border: 0;
  padding: 0;
  background: none;
  color: var(--dsw-alias-link, #247bbf);
  cursor: pointer;
  font: inherit;
  font-size: 12px;
}
.arf-toggle:hover { text-decoration: underline; }
.arf-note { display: flex; flex: none; flex-direction: column; gap: 5px; }
.arf-note-head { display: flex; align-items: baseline; gap: 12px; }
.arf-note-head .arf-label { flex: 1 1 auto; min-width: 0; }
.arf-textarea {
  width: 100%;
  min-height: 72px;
  box-sizing: border-box;
  resize: none;
  border: 1px solid var(--dsw-alias-border-l2, #d8dde6);
  border-radius: 9px;
  padding: 9px 10px;
  background: var(--dsw-alias-bg-base, #fff);
  color: var(--dsw-alias-label-primary, #1d2129);
  font: inherit;
  line-height: 1.5;
}
.arf-textarea:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #247bbf); outline-offset: 1px; }
.arf-textarea:disabled { opacity: 0.6; }
.arf-counter { flex: none; color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 12px; font-variant-numeric: tabular-nums; white-space: nowrap; }
.arf-counter[data-over="true"] { color: var(--dsw-alias-label-error, #d64545); }
.arf-action-row { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 10px 16px; padding: 14px 16px; }
.arf-check { display: flex; flex: 1 1 200px; min-width: 0; align-items: flex-start; gap: 8px; color: var(--dsw-alias-label-secondary, #4b5563); font-size: 13px; line-height: 20px; }
.arf-check input { flex: none; margin: 2px 0 0; accent-color: var(--dsw-alias-brand-primary, #247bbf); }
.arf-actions { display: flex; align-items: center; justify-content: flex-end; flex-shrink: 0; flex-wrap: wrap; margin-left: auto; gap: 8px; }
.arf-btn {
  box-sizing: border-box;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 36px;
  appearance: none;
  border: 0;
  border-radius: var(--dsw-radius-md, 12px);
  padding: 0 14px;
  font: inherit;
  font-size: 14px;
  line-height: 22px;
  color: var(--dsw-alias-label-primary, #1d2129);
  background: transparent;
  cursor: pointer;
  white-space: nowrap;
}
.arf-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.arf-btn:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #247bbf); outline-offset: 1px; }
.arf-shortcut {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  color: var(--dsw-alias-label-tertiary, #6b7280);
  font-size: 12px;
  font-weight: 400;
  line-height: 16px;
  white-space: nowrap;
}
.arf-shortcut kbd { font: inherit; }
.arf-shortcut-separator { margin: 0 1px; }
.arf-btn-primary .arf-shortcut { color: inherit; opacity: 0.7; }
.arf-btn-primary { background: var(--dsw-alias-button-primary-fill, #247bbf); color: var(--dsw-alias-label-primary-foreground, #fff); }
.arf-btn-primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover, #1d6aa6); }
.arf-btn-outline { border: 0.5px solid transparent; background: transparent; color: var(--dsw-alias-label-primary, #1d2129); box-shadow: inset 0 0 0 var(--dsh-hairline-width, 0.5px) var(--dsh-button-outline-color, var(--dsw-alias-border-l3, rgba(0, 0, 0, 0.12))); }
.arf-btn-outline:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(36, 123, 191, 0.08)); }
@media (hover: hover) {
  .arf-btn-reject:hover:not(:disabled) {
    --dsh-button-outline-color: transparent;
    background: var(--dsw-alias-interactive-bg-hover-danger, rgba(214, 69, 69, 0.08));
    color: var(--dsw-alias-state-error-primary, #d64545);
  }
}
.arf-btn-ghost { background: transparent; color: var(--dsw-alias-label-secondary, #4b5563); }
.arf-btn-danger { color: var(--dsw-alias-label-error, #d64545); }
.arf-error { color: var(--dsw-alias-label-error, #d64545); font-size: 12px; display: flex; flex: none; align-items: center; gap: 8px; flex-wrap: wrap; }
.arf-status { flex: none; color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 12px; }
.arf-toast {
  position: fixed;
  left: 50%;
  bottom: 28px;
  transform: translateX(-50%);
  z-index: 2147483000;
  max-width: min(420px, calc(100vw - 32px));
  padding: 10px 14px;
  border: 1px solid var(--dsw-alias-border-l2, #d8dde6);
  border-radius: 10px;
  background: var(--dsw-alias-bg-layer-1, #fff);
  color: var(--dsw-alias-label-primary, #1d2129);
  box-shadow: 0 8px 24px var(--dsw-alias-bg-mask-2, rgba(20, 30, 45, 0.16));
  font-size: 13px;
  line-height: 1.4;
  pointer-events: none;
}
.arf-toast-error { color: var(--dsw-alias-label-error, #d64545); }
.arf-command { flex: none; min-width: 0; }
.arf-command-row { display: flex; align-items: center; gap: 8px; min-width: 0; }
.arf-command-frame {
  display: flex;
  flex: 1 1 auto;
  align-items: center;
  gap: 8px;
  height: 34px;
  min-width: 0;
  box-sizing: border-box;
  overflow: hidden;
  padding: 0 10px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 8px;
  background: var(--dsw-alias-markdown-code-block, #f3f4f6);
}
.arf-command-label { flex: none; color: var(--dsw-alias-label-secondary, #4b5563); font-size: 12px; font-weight: 500; line-height: 20px; }
.arf-command-heading { flex: 1 1 auto; min-width: 0; }
.arf-command-code {
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--dsw-alias-label-primary, #1d2129);
  font-family: var(--dsw-alias-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 12px;
  line-height: 20px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.arf-command-toggle { flex: none; }
.arf-command--expanded {
  display: flex;
  flex: 1 1 100px;
  flex-direction: column;
  gap: 6px;
  min-height: 0;
  max-height: 100px;
  overflow: hidden;
}
.arf-command--expanded .arf-command-row { flex: none; padding-left: 2px; }
.arf-command-full {
  display: block;
  flex: 0 1 auto;
  min-height: 0;
  overflow-y: auto;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 8px;
  background: var(--dsw-alias-markdown-code-block, #f3f4f6);
}
.arf-command-code--expanded {
  display: block;
  flex: none;
  color: var(--dsw-alias-label-primary, #1d2129);
  overflow: visible;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  text-overflow: clip;
}
@media (max-width: 560px) {
  .arf-actions { flex-direction: column; }
  .arf-btn { width: 100%; }
}

/* ===== 0.6.0 command inspector ===== */
.arf-root--expanded { max-height: none; padding: 0; }
.arf-strip-sub { margin-left: 2px; padding-left: 8px; border-left: 1px solid color-mix(in srgb, currentColor 24%, transparent); color: var(--dsw-alias-label-tertiary, #6b7280); font-weight: 450; }
.arf-body--review {
  display: flex;
  flex-direction: column;
  flex: 1 1 auto;
  gap: 7px;
  min-height: 0;
  overflow: hidden;
  padding: 10px 16px 0;
  container-type: inline-size;
}
.arf-review-heading { display: flex; flex: none; align-items: baseline; flex-wrap: wrap; gap: 3px 9px; min-width: 0; }
.arf-review-eyebrow { color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, var(--dsw-alias-label-primary, #1d2129)); font-size: 9.5px; font-weight: 700; letter-spacing: .13em; white-space: nowrap; }
.arf-review-title { min-width: 0; color: var(--dsw-alias-label-primary, #1d2129); font-size: 14.5px; font-weight: 600; line-height: 22px; letter-spacing: -.005em; }

.arf-inspector {
  position: relative;
  display: grid;
  flex: 1 1 auto;
  grid-template-columns: minmax(0, 1fr) 266px;
  gap: 10px;
  align-items: stretch;
  min-width: 0;
  min-height: 96px;
  overflow: visible;
}
.arf-inspector--single { grid-template-columns: minmax(0, 1fr); }
.arf-stage {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 12px;
  background: var(--dsw-alias-bg-layer-2, #fbfcff);
  container-type: inline-size;
}
.arf-stage-bar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  min-height: 36px;
  padding: 0 7px 0 10px;
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 48%, var(--dsw-alias-bg-layer-2, #fbfcff));
}
.arf-stage-title { display: flex; align-items: center; gap: 6px; min-width: 0; color: var(--dsw-alias-label-secondary, #4b5563); font-size: 11.5px; font-weight: 600; white-space: nowrap; }
.arf-stage-glyph { display: inline-flex; align-items: center; gap: 3px; flex: none; }
.arf-stage-glyph i { width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-warn-primary, #f59e0b); opacity: .85; }
.arf-stage-glyph i:nth-child(2) { opacity: .45; }
.arf-stage-glyph i:nth-child(3) { opacity: .22; }
.arf-stage-meta { padding-left: 6px; border-left: 1px solid var(--dsw-alias-border-l1, #e5e7eb); color: var(--dsw-alias-label-tertiary, #6b7280); font-family: var(--dsw-alias-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace); font-size: 10px; font-weight: 500; }
.arf-stage-tools { display: flex; flex: none; align-items: center; gap: 2px; }
.arf-toolbtn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  height: 26px;
  padding: 0 6px;
  border: 1px solid transparent;
  border-radius: 7px;
  background: transparent;
  color: var(--dsw-alias-label-tertiary, #6b7280);
  font: inherit;
  font-size: 10.5px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background .15s ease, color .15s ease, border-color .15s ease;
}
.arf-toolbtn:hover:not(:disabled) { background: var(--dsw-alias-interactive-bg-hover, rgba(36, 123, 191, .08)); color: var(--dsw-alias-label-primary, #1d2129); }
.arf-toolbtn[aria-pressed="true"] { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 35%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 11%, transparent); color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 70%, var(--dsw-alias-label-primary, #1d2129)); }
.arf-toolbtn:disabled { opacity: .32; cursor: not-allowed; }
.arf-toolbtn--icon { width: 26px; padding: 0; }
.arf-icon { width: 13px; height: 13px; flex: none; }
@container (max-width: 460px) {
  .arf-toolbtn-label { display: none; }
  .arf-toolbtn { width: 26px; padding: 0; }
  .arf-review-eyebrow { display: none; }
}

.arf-code-viewport {
  position: relative;
  flex: 1 1 auto;
  min-width: 0;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  scrollbar-width: thin;
  color: var(--dsw-alias-label-primary, #1d2129);
  font-family: var(--dsw-alias-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 12.5px;
  line-height: 24px;
}
.arf-code-lines { padding: 5px 0 7px; min-width: 0; }
.arf-code-line { display: grid; grid-template-rows: 1fr; min-width: 0; opacity: 1; transition: grid-template-rows .28s ease, opacity .2s ease; }
.arf-code-line--collapsed { grid-template-rows: 0fr; opacity: 0; pointer-events: none; }
.arf-code-line-clip { min-height: 0; overflow: hidden; }
.arf-code-line-inner { display: grid; grid-template-columns: 44px minmax(0, 1fr); align-items: start; min-width: 0; min-height: 24px; padding-right: 10px; }
.arf-code-gutter { display: flex; flex-direction: column; align-items: flex-end; padding-right: 9px; color: var(--dsw-alias-label-tertiary, #6b7280); user-select: none; }
.arf-code-gutter > span { height: 24px; line-height: 24px; font-variant-numeric: tabular-nums; }
.arf-ln { font-size: 11px; font-weight: 500; }
.arf-cont { font-size: 10px; opacity: .55; }
.arf-code-line--annotated .arf-ln { color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 70%, var(--dsw-alias-label-primary, #1d2129)); font-weight: 700; }
.arf-code-rows { display: flex; flex-direction: column; min-width: 0; }
.arf-code-row { height: 24px; min-width: 0; overflow: visible; white-space: pre; }
.arf-tok { white-space: pre; }
.arf-tok-cmd { color: var(--dsw-alias-brand-primary, #247bbf); font-weight: 600; }
.arf-tok-opt { color: var(--dsw-alias-state-warn-primary, #b96508); }
.arf-tok-str { color: var(--dsw-alias-state-success-primary, #0d7a6a); }
.arf-tok-op { color: var(--dsw-alias-state-error-primary, #c2600d); }
.arf-tok-var { color: color-mix(in srgb, var(--dsw-alias-brand-primary, #247bbf) 58%, var(--dsw-alias-state-warn-primary, #b96508)); }
.arf-tok-comment { color: var(--dsw-alias-label-tertiary, #6b7280); font-style: italic; }
.arf-raw-code { margin: 0; padding: 10px 12px 14px; font: inherit; line-height: 1.72; white-space: pre-wrap; overflow-wrap: anywhere; word-break: break-all; color: inherit; }
.arf-fold-row { display: flex; align-items: center; gap: 6px; padding: 3px 10px 3px 0; color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 10px; user-select: none; animation: arf-fade-in .2s ease both; }
.arf-fold-gutter { width: 44px; flex: none; }
.arf-fold-row i { height: 1px; flex: 1; background: repeating-linear-gradient(90deg, var(--dsw-alias-border-l1, #e5e7eb) 0 4px, transparent 4px 8px); }

.arf-hit {
  position: relative;
  isolation: isolate;
  padding: 0 2px;
  margin: 0 -2px;
  border-radius: 5px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  transition: color .18s ease;
}
.arf-hit::before {
  content: "";
  position: absolute;
  inset: 2px 0;
  z-index: -1;
  border-radius: 5px;
  background: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 26%, transparent), color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 15%, transparent));
  box-shadow: inset 0 -1px 0 color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 45%, transparent);
  transform-origin: left center;
  animation: arf-sweep-in .52s cubic-bezier(.22, 1, .36, 1) backwards;
  animation-delay: calc(var(--arf-order, 0) * 70ms + 60ms);
  transition: background .18s ease, box-shadow .18s ease;
}
.arf-hit--hovered::before, .arf-hit--pinned::before {
  background: linear-gradient(180deg, color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 42%, transparent), color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 25%, transparent));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 42%, transparent), 0 4px 14px -4px color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 35%, transparent);
}
.arf-hit--hovered:not(.arf-hit--pinned)::before { outline: 1px dashed color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 55%, transparent); outline-offset: -1px; }
.arf-hit--pinned::after { content: ""; position: absolute; inset: -2px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 38%, transparent); border-radius: 7px; pointer-events: none; animation: arf-hit-halo 1.1s ease-out infinite; }
.arf-pin {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 17px;
  height: 17px;
  margin-left: 5px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--dsw-alias-state-warn-primary, #f59e0b);
  color: #1f1300;
  font: 700 10px/1 var(--dsw-alias-font-mono, ui-monospace, monospace);
  vertical-align: 1px;
  cursor: pointer;
  box-shadow: 0 2px 6px color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 42%, transparent);
  animation: arf-pin-pop .42s cubic-bezier(.34, 1.56, .64, 1) backwards;
  animation-delay: calc(var(--arf-order, 0) * 70ms + 220ms);
  transition: transform .16s ease, box-shadow .16s ease, background .16s ease;
}
.arf-pin:hover, .arf-pin[aria-pressed="true"] { background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 84%, #7c2d12); transform: translateY(-1px) scale(1.06); box-shadow: 0 4px 10px color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 54%, transparent); }
.arf-pin:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #247bbf); outline-offset: 2px; }

.arf-scan-beam { position: absolute; left: 0; right: 0; top: -70px; z-index: 3; height: 70px; pointer-events: none; border-bottom: 2px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 68%, transparent); background: linear-gradient(to bottom, transparent 0%, color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 9%, transparent) 58%, color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 26%, transparent) 100%); box-shadow: 0 8px 24px -10px color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 42%, transparent); animation: arf-scan-down 1.35s cubic-bezier(.45, 0, .55, 1) infinite; }
.arf-stage-foot { display: flex; flex: none; align-items: center; justify-content: space-between; gap: 7px; min-height: 31px; padding: 0 8px 0 10px; border-top: 1px solid var(--dsw-alias-border-l1, #e5e7eb); background: color-mix(in srgb, var(--dsw-alias-bg-layer-1, #fff) 44%, var(--dsw-alias-bg-layer-2, #fbfcff)); color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 10.5px; }
.arf-annotation-summary { display: flex; align-items: center; gap: 5px; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.arf-annotation-summary .arf-icon { width: 12px; height: 12px; color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, var(--dsw-alias-label-primary, #1d2129)); }
.arf-stage-hint { color: var(--dsw-alias-label-tertiary, #6b7280); opacity: .82; }
.arf-annotating { display: inline-flex; align-items: center; color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, var(--dsw-alias-label-primary, #1d2129)); font-weight: 550; animation: arf-pulse 1.3s ease-in-out infinite; }
.arf-pager { display: inline-flex; flex: none; align-items: center; gap: 1px; color: var(--dsw-alias-label-tertiary, #6b7280); font-family: var(--dsw-alias-font-mono, ui-monospace, monospace); font-size: 10px; font-weight: 500; }
.arf-pager-btn { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 6px; background: transparent; color: inherit; cursor: pointer; transition: background .15s ease, color .15s ease; }
.arf-pager-btn:hover { background: var(--dsw-alias-interactive-bg-hover, rgba(36, 123, 191, .08)); color: var(--dsw-alias-label-primary, #1d2129); }
.arf-pager span { min-width: 32px; text-align: center; font-variant-numeric: tabular-nums; }

.arf-rail { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
.arf-rail-head { display: flex; flex: none; align-items: center; gap: 6px; padding: 1px 2px 7px; color: var(--dsw-alias-label-secondary, #4b5563); font-size: 11px; font-weight: 650; letter-spacing: .03em; }
.arf-rail-head-icon { display: inline-flex; align-items: center; color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 75%, var(--dsw-alias-label-primary, #1d2129)); }
.arf-rail-head-icon .arf-icon { width: 14px; height: 14px; }
.arf-rail-count { display: inline-flex; align-items: center; justify-content: center; min-width: 17px; height: 17px; padding: 0 5px; border-radius: 99px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 12%, transparent); color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, var(--dsw-alias-label-primary, #1d2129)); font-family: var(--dsw-alias-font-mono, ui-monospace, monospace); font-size: 10px; font-weight: 650; }
.arf-rail-hint { margin-left: auto; color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 10px; font-weight: 450; letter-spacing: 0; white-space: nowrap; }
.arf-rail-list { display: flex; flex: 1; flex-direction: column; gap: 8px; min-height: 0; overflow: auto; padding: 1px 2px 3px 1px; scrollbar-width: thin; }
.arf-rail-state { padding: 10px 11px; border: 1px dashed var(--dsw-alias-border-l1, #e5e7eb); border-radius: 11px; background: var(--dsw-alias-bg-layer-2, #f7f8fa); color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 11.5px; line-height: 1.55; }
.arf-rail-skeleton { display: flex; flex-direction: column; gap: 8px; }
.arf-skeleton-caption { display: flex; align-items: center; gap: 6px; padding: 1px 2px; color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, var(--dsw-alias-label-primary, #1d2129)); font-size: 10.5px; }
.arf-skeleton-spinner { width: 11px; height: 11px; flex: none; border: 1.5px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 24%, transparent); border-top-color: var(--dsw-alias-state-warn-primary, #f59e0b); border-radius: 50%; animation: arf-spin .8s linear infinite; }
.arf-skeleton-card { position: relative; display: flex; flex-direction: column; gap: 8px; overflow: hidden; padding: 11px; border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 12px; background: var(--dsw-specific-input-major, #fff); }
.arf-skeleton-card i { display: block; width: 90%; height: 7px; border-radius: 5px; background: var(--dsw-alias-bg-layer-3, #eef2f8); opacity: .85; }
.arf-skeleton-card i:nth-child(1) { width: 38%; height: 10px; }
.arf-skeleton-card i:nth-child(3) { width: 68%; }
.arf-skeleton-card::after { content: ""; position: absolute; inset: 0; transform: translateX(-100%); background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--dsw-specific-input-major, #fff) 70%, transparent), transparent); animation: arf-shimmer 1.5s ease-in-out infinite; }
.arf-skeleton-card:nth-of-type(3)::after { animation-delay: .16s; }
.arf-skeleton-card:nth-of-type(4)::after { animation-delay: .32s; }

.arf-note-card {
  position: relative;
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  padding: 9px 10px 10px 11px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 12px;
  background: var(--dsw-specific-input-major, #fff);
  color: var(--dsw-alias-label-primary, #1d2129);
  font: inherit;
  text-align: left;
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(23, 43, 77, .025);
  animation: arf-note-in .5s cubic-bezier(.22, 1, .36, 1) backwards;
  animation-delay: calc(var(--arf-order, 0) * 65ms + 80ms);
  transition: transform .18s ease, border-color .18s ease, box-shadow .18s ease, background .18s ease;
}
.arf-note-card:hover, .arf-note-card--hovered { transform: translateY(-2px); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 38%, transparent); box-shadow: var(--dsw-shadow-lv2, 0 6px 16px rgba(20, 30, 45, .1)); }
.arf-note-card--pinned { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 52%, transparent); background: color-mix(in srgb, var(--dsw-alias-state-warn-tertiary, #fef5e7) 52%, var(--dsw-specific-input-major, #fff)); box-shadow: var(--dsw-shadow-lv2, 0 6px 16px rgba(20, 30, 45, .08)); }
.arf-note-card--pinned::before { content: ""; position: absolute; left: 0; top: 13px; bottom: 13px; width: 2px; border-radius: 2px; background: var(--dsw-alias-state-warn-primary, #f59e0b); }
.arf-note-card--hovered:not(.arf-note-card--pinned) { border-style: dashed; }
.arf-note-card:active { transform: translateY(0) scale(.994); }
.arf-note-top { display: flex; align-items: center; gap: 6px; min-width: 0; }
.arf-note-num { display: inline-flex; flex: none; align-items: center; justify-content: center; width: 19px; height: 19px; border-radius: 50%; background: var(--dsw-alias-state-warn-primary, #f59e0b); color: #1f1300; font: 700 10px/1 var(--dsw-alias-font-mono, ui-monospace, monospace); box-shadow: 0 2px 5px color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 30%, transparent); }
.arf-note-kind { min-width: 0; overflow: hidden; color: var(--dsw-alias-label-primary, #1d2129); font-size: 11.5px; font-weight: 650; letter-spacing: .005em; white-space: nowrap; text-overflow: ellipsis; }
.arf-note-loc { flex: none; margin-left: auto; color: var(--dsw-alias-label-tertiary, #6b7280); font-family: var(--dsw-alias-font-mono, ui-monospace, monospace); font-size: 9.5px; font-weight: 500; letter-spacing: -.01em; }
.arf-note-go { position: absolute; top: 8px; right: 10px; padding: 2px 5px; border-radius: 5px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 11%, transparent); color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, var(--dsw-alias-label-primary, #1d2129)); font-size: 9.5px; font-weight: 650; opacity: 0; transform: translateY(-2px); pointer-events: none; transition: opacity .16s ease, transform .16s ease; }
.arf-note-card--hovered:not(.arf-note-card--pinned) .arf-note-go { opacity: 1; transform: translateY(0); }
.arf-note-card--hovered:not(.arf-note-card--pinned) .arf-note-loc { opacity: 0; }
.arf-note-body { color: var(--dsw-alias-label-secondary, #4b5563); font-size: 11.5px; line-height: 1.6; overflow-wrap: anywhere; }
.arf-note-body code { padding: 1px 4px; border-radius: 4px; background: var(--dsw-alias-bg-layer-3, rgba(21, 35, 58, .065)); color: var(--dsw-alias-label-primary, #1d2129); font: 500 .92em var(--dsw-alias-font-mono, ui-monospace, monospace); }

.arf-links { position: absolute; inset: 0; z-index: 4; width: 100%; height: 100%; overflow: visible; pointer-events: none; opacity: 0; transition: opacity .2s ease; }
.arf-links--visible { opacity: 1; }
.arf-link-path { fill: none; stroke: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, transparent); stroke-width: 1.4; stroke-linecap: round; stroke-dasharray: 1 5; animation: arf-dash-flow 1.5s linear infinite; }
.arf-link-port { fill: var(--dsw-specific-input-major, #fff); stroke: var(--dsw-alias-state-warn-primary, #f59e0b); stroke-width: 1.5; }
.arf-link-dot { fill: var(--dsw-alias-state-warn-primary, #f59e0b); }

.arf-verdict { display: flex; flex: none; align-items: flex-start; gap: 8px; min-height: 0; padding: 8px 10px; border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 11px; background: var(--dsw-alias-bg-layer-2, #f7f8fa); }
.arf-verdict-icon { display: inline-flex; flex: none; align-items: center; justify-content: center; width: 24px; height: 24px; border-radius: 8px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 10%, transparent); color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 70%, var(--dsw-alias-label-primary, #1d2129)); }
.arf-verdict-main { flex: 1; min-width: 0; }
.arf-verdict-head { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 7px; min-height: 19px; margin-bottom: 1px; }
.arf-verdict-label { color: var(--dsw-alias-label-secondary, #4b5563); font-size: 11px; font-weight: 650; }
.arf-verdict-head .arf-status { font-size: 10.5px; }
.arf-verdict-actions { display: flex; flex: none; align-items: center; gap: 3px; margin-left: auto; }
.arf-verdict-toggle { padding: 1px 2px; border: 0; border-radius: 4px; background: transparent; color: var(--dsw-alias-link, #247bbf); font: inherit; font-size: 10.5px; cursor: pointer; }
.arf-verdict-toggle:hover { text-decoration: underline; }
.arf-verdict-reason { position: relative; }
.arf-verdict-text { max-height: 3.1em; overflow-y: auto; padding-right: 2px; color: var(--dsw-alias-label-primary, #1d2129); font-size: 12px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; scrollbar-width: thin; }
.arf-verdict-text--collapsed { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; max-height: none; }
.arf-verdict-text--expanded { max-height: 5.2em; }
.arf-verdict-measure { position: absolute; visibility: hidden; pointer-events: none; top: 0; right: 0; left: 0; font-size: 12px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.arf-note--review { gap: 4px; }
.arf-card--review .arf-action-row { padding: 10px 16px 12px; }
.arf-card--review .arf-check { align-items: center; font-size: 12px; line-height: 18px; }
.arf-card--review .arf-check input { margin: 0; }
.arf-raw-code::selection, .arf-code-row::selection, .arf-tok::selection { background: color-mix(in srgb, var(--dsw-alias-brand-primary, #247bbf) 24%, transparent); }

.arf-overlay { position: fixed; inset: 0; z-index: 2147483000; display: flex; }
.arf-overlay-backdrop { position: absolute; inset: 0; background: var(--dsw-alias-bg-base, #f3f5f9); }
.arf-overlay-card { position: absolute; inset: 0; z-index: 1; display: flex; min-width: 0; min-height: 0; }
.arf-overlay-card .arf-card { display: flex; flex: 1; flex-direction: column; width: 100%; height: 100%; max-width: none; max-height: none; border: 0; border-radius: 0; box-shadow: none; }
.arf-overlay-card .arf-inspector { flex: 1 1 auto; min-height: 0; overflow: hidden; grid-template-columns: minmax(0, 1fr) 318px; grid-template-rows: minmax(0, 1fr); }
.arf-overlay-card .arf-code-viewport { max-height: none; }
.arf-overlay-card .arf-review-title { font-size: 17px; line-height: 25px; }
.arf-overlay-card .arf-verdict-text { max-height: 6.2em; }

.arf-root--reading { max-height: calc(var(--arf-footprint-max) * 1.68); }
.arf-root--reading .arf-card { max-height: calc(var(--arf-footprint-max) * 1.68 - 20px); }
.arf-body--compact { overflow-y: auto; padding-bottom: 8px; }
.arf-compact-command {
  display: flex; flex: none; align-items: center; gap: 8px;
  min-width: 0; padding: 7px 8px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2, #f7f8fa);
}
.arf-compact-command-label { flex: none; color: var(--dsw-alias-label-secondary, #4b5563); font-size: 11px; }
.arf-compact-command-code {
  flex: 1 1 auto; min-width: 0; overflow: hidden;
  color: var(--dsw-alias-label-primary, #1d2129);
  font-family: var(--dsw-alias-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 11.5px; text-overflow: ellipsis; white-space: nowrap;
}
.arf-compact-expand {
  flex: none; padding: 2px 4px; border: 0; border-radius: 5px;
  background: transparent; color: var(--dsw-alias-link, #247bbf);
  font: inherit; font-size: 11px; cursor: pointer;
}
.arf-compact-expand:hover { text-decoration: underline; }
.arf-verdict--card { flex: none; }
.arf-verdict-reason { position: relative; }
.arf-verdict-text--collapsed {
  display: block; -webkit-line-clamp: unset; max-height: calc(2 * 1.55em);
  overflow: hidden;
}
.arf-verdict-text--expanded { max-height: 5.2em; overflow-y: auto; }
.arf-verdict-fade {
  position: absolute; right: 0; bottom: 0; left: 0; height: 1.55em;
  pointer-events: none;
  background: linear-gradient(to top, var(--dsw-alias-bg-layer-2, #f7f8fa), transparent);
}
.arf-verdict-more {
  align-self: flex-start; padding: 2px 0 0;
  border: 0; background: transparent; color: var(--dsw-alias-link, #247bbf);
  font: inherit; font-size: 11px; cursor: pointer;
}
.arf-verdict-more:hover { text-decoration: underline; }
.arf-overlay .arf-strip {
  border-bottom: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  background: var(--dsw-alias-bg-layer-1, #fff);
  color: var(--dsw-alias-label-secondary, #4b5563);
}
.arf-window-exit {
  margin-left: auto; padding: 4px 10px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb); border-radius: 999px;
  background: var(--dsw-alias-bg-layer-1, #fff); color: var(--dsw-alias-label-primary, #1d2129);
  font: inherit; font-size: 12px; cursor: pointer;
}
.arf-window-exit:hover { border-color: var(--dsw-alias-label-tertiary, #6b7280); }
.arf-window-loading {
  flex: none; height: 2px; margin: -10px -16px 4px;
  overflow: hidden; border-radius: 2px;
  background: linear-gradient(90deg, transparent, var(--dsw-alias-state-warn-primary, #f59e0b), transparent);
  background-size: 42% 100%; background-repeat: no-repeat;
  animation: arf-line-run 1.2s linear infinite;
}
.arf-overlay .arf-verdict-text--expanded { max-height: min(38vh, 320px); }
.arf-overlay .arf-verdict-text--collapsed { max-height: calc(2 * 1.55em); }
.arf-overlay .arf-rail { min-height: 0; overflow: hidden; }
.arf-overlay .arf-rail-list { min-height: 0; overflow-y: auto; }
.arf-explain-toggle {
  display: inline-flex; align-items: center; gap: 5px; padding: 2px 4px;
  border: 0; background: transparent; color: var(--dsw-alias-label-secondary, #4b5563);
  font: inherit; font-size: 11px; cursor: pointer;
}
.arf-switch {
  position: relative; flex: none; width: 26px; height: 15px;
  border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-label-tertiary, #6b7280) 32%, transparent);
  transition: background .15s ease;
}
.arf-switch i {
  position: absolute; top: 2px; left: 2px; width: 11px; height: 11px;
  border-radius: 50%; background: var(--dsw-alias-bg-layer-1, #fff);
  box-shadow: 0 1px 2px rgba(0, 0, 0, .18); transition: transform .15s ease;
}
.arf-explain-toggle[aria-checked="true"] .arf-switch { background: var(--dsw-alias-state-warn-primary, #f59e0b); }
.arf-explain-toggle[aria-checked="true"] .arf-switch i { transform: translateX(11px); }
.arf-opbtn {
  display: inline-flex; align-items: center; padding: 0 4px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 34%, transparent);
  border-radius: 5px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 9%, transparent);
  color: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 72%, var(--dsw-alias-label-primary, #1d2129));
  font: inherit; cursor: pointer; animation: arf-op-in .16s ease both;
}
.arf-opbtn:hover, .arf-opbtn:focus-visible {
  border-color: var(--dsw-alias-state-warn-primary, #f59e0b);
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 16%, transparent);
  outline: none;
}
.arf-optip {
  position: fixed; z-index: 2147483001; width: max-content; max-width: 246px;
  padding: 7px 9px; border: 1px solid color-mix(in srgb, var(--dsw-alias-state-warn-primary, #f59e0b) 32%, var(--dsw-alias-border-l1, #e5e7eb));
  border-radius: 8px; background: var(--dsw-alias-bg-layer-1, #fff);
  color: var(--dsw-alias-label-primary, #1d2129);
  box-shadow: 0 10px 26px -14px rgba(7, 17, 34, .38);
  font-size: 11.5px; line-height: 1.5; transform: translateY(-100%); pointer-events: none;
}
.arf-optip--below { transform: none; }
@media (max-width: 720px) {
  .arf-body--compact .arf-verdict { order: -1; }
  .arf-body--compact .arf-compact-command { order: 0; }
  .arf-body--compact .arf-note { order: 1; }
  .arf-body--compact .arf-error, .arf-body--compact .arf-status { order: 2; }
}
@keyframes arf-line-run { from { background-position: -42% 0; } to { background-position: 142% 0; } }
@keyframes arf-op-in { from { opacity: 0; transform: translateY(2px) scale(.96); } to { opacity: 1; transform: translateY(0) scale(1); } }

@keyframes arf-sweep-in { from { opacity: .1; transform: scaleX(.2); } to { opacity: 1; transform: scaleX(1); } }
@keyframes arf-pin-pop { 0% { opacity: 0; scale: .2; } 65% { opacity: 1; scale: 1.2; } 100% { opacity: 1; scale: 1; } }
@keyframes arf-note-in { from { opacity: 0; transform: translateY(10px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes arf-hit-halo { 0% { opacity: .7; transform: scale(.97); } 75%, 100% { opacity: 0; transform: scale(1.05); } }
@keyframes arf-scan-down { 0% { top: -70px; opacity: 0; } 12% { opacity: 1; } 82% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
@keyframes arf-shimmer { 100% { transform: translateX(100%); } }
@keyframes arf-spin { to { transform: rotate(360deg); } }
@keyframes arf-pulse { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
@keyframes arf-fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes arf-dash-flow { to { stroke-dashoffset: -12; } }
@keyframes arf-overlay-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes arf-window-in { from { opacity: 0; transform: scale(.97) translateY(10px); } to { opacity: 1; transform: none; } }

@container (max-width: 560px) {
  .arf-inspector { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
  .arf-rail { max-height: 132px; }
  .arf-links { display: none; }
  .arf-stage-meta { display: none; }
}
@media (max-width: 760px) {
  .arf-overlay-card { inset: 0; }
  .arf-overlay-card .arf-inspector { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
  .arf-overlay-card .arf-rail { max-height: 150px; }
}
@media (prefers-reduced-motion: reduce) {
  .arf-card--review *, .arf-card--review *::before, .arf-card--review *::after,
  .arf-overlay *, .arf-overlay *::before, .arf-overlay *::after {
    animation-duration: .001ms !important;
    animation-delay: 0s !important;
    animation-iteration-count: 1 !important;
    transition-duration: .001ms !important;
    scroll-behavior: auto !important;
  }
}
`

/**
 * Install the single plugin-owned style element.
 * @returns disposer removing only a style this call created.
 */
export function installStyles(): () => void {
  if (typeof document === 'undefined') return () => {}
  const existing = document.querySelector(`style[data-auto-review-feedback="${STYLE_MARKER}"]`)
  if (existing !== null) return () => {}
  const style = document.createElement('style')
  style.dataset['autoReviewFeedback'] = STYLE_MARKER
  style.textContent = STYLES
  document.head.appendChild(style)
  return () => { style.remove() }
}
