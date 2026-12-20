/** Injected card styles; only host theme tokens (with conservative fallbacks). */
export const STYLE_MARKER = 'dsh-auto-review-feedback'

export const STYLES = `
.arf-root {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  box-sizing: border-box;
  padding: 8px calc(var(--dsh-composer-side-clearance, 16px) + 16px) 12px;
}
.arf-card {
  display: flex;
  flex-direction: column;
  width: 100%;
  max-width: var(--dsh-chat-content-width, 880px);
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
  gap: 6px;
  box-sizing: border-box;
  max-height: var(--dsh-composer-text-max-height, 336px);
  overflow-y: auto;
  padding: 12px 16px 0;
}
.arf-body:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary, #247bbf); outline-offset: -2px; }
.arf-title { color: var(--dsw-alias-label-primary, #1d2129); font-size: 15px; font-weight: 500; line-height: 24px; }
.arf-meta { display: flex; gap: 10px; flex-wrap: wrap; color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 12px; }
.arf-tool { color: var(--dsw-alias-label-secondary, #4b5563); font-weight: 500; }
.arf-section { display: flex; flex-direction: column; gap: 6px; }
.arf-section-head { display: flex; align-items: center; gap: 8px; }
.arf-label { color: var(--dsw-alias-label-secondary, #4b5563); font-weight: 500; }
.arf-reason {
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 9px;
  background: var(--dsw-alias-bg-layer-2, #f7f8fa);
  padding: 10px;
  max-height: 220px;
  overflow: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 13px;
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
.arf-note { display: flex; flex-direction: column; gap: 6px; }
.arf-textarea {
  width: 100%;
  min-height: 72px;
  box-sizing: border-box;
  resize: vertical;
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
.arf-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.arf-counter { color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 12px; font-variant-numeric: tabular-nums; }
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
.arf-error { color: var(--dsw-alias-label-error, #d64545); font-size: 12px; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.arf-status { color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 12px; }
.arf-privacy { color: var(--dsw-alias-label-tertiary, #6b7280); font-size: 11px; }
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
.arf-command pre {
  margin: 0;
  padding: 8px 10px;
  border: 1px solid var(--dsw-alias-border-l1, #e5e7eb);
  border-radius: 8px;
  background: var(--dsw-alias-markdown-code-block, #f3f4f6);
  color: var(--dsw-alias-label-primary, #1d2129);
  overflow-x: auto;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-family: var(--dsw-alias-font-mono, ui-monospace, SFMono-Regular, Menlo, monospace);
  font-size: 12px;
}
@media (max-width: 560px) {
  .arf-actions { flex-direction: column; }
  .arf-btn { width: 100%; }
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
