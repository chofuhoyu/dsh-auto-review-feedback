window.__ModuleLoader__.load({ id: "dsh-auto-review-feedback", factory: (require) => {
var module = { exports: {} }; var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.tsx
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(index_exports);

// src/client/api.ts
var BASE = "api/auto-review-feedback";
function endpoint(path) {
  return `${BASE}/${path}`;
}
function uiLocale(active2) {
  if (active2 === void 0 || active2 === "") return "zh-CN";
  if (active2 === "zh") return "zh-CN";
  if (active2 === "en") return "en";
  return active2;
}
function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isBoolean(value) {
  return typeof value === "boolean";
}
function isNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}
function isString(value) {
  return typeof value === "string";
}
function isPublicConfig(value) {
  if (!isRecord(value)) return false;
  return value["protocol"] === 1 && isBoolean(value["enabled"]) && isBoolean(value["noteEnabled"]) && isBoolean(value["noteForNonReviewApprovals"]) && isNumber(value["noteMaxChars"]) && (value["forwardMode"] === "ask" || value["forwardMode"] === "always" || value["forwardMode"] === "never") && isBoolean(value["defaultForward"]) && isNumber(value["maxForwardChars"]) && isString(value["targetLanguage"]) && isString(value["resolvedTargetLanguage"]) && isBoolean(value["showOriginal"]) && isBoolean(value["translate"]) && isBoolean(value["translateForForward"]) && (value["translationProvider"] === "llm" || value["translationProvider"] === "translator" || value["translationProvider"] === "off") && isNumber(value["translationTimeoutMs"]) && isString(value["reviewerReasonPattern"]);
}
function isTranslationView(value) {
  if (!isRecord(value)) return false;
  if (!isString(value["targetLanguage"])) return false;
  if (value["status"] === "ok") return isString(value["text"]);
  return value["status"] === "skipped" || value["status"] === "failed";
}
function isDeliveryState(value) {
  return value === "pending" || value === "delivered" || value === "failed";
}
async function fetchConfig(locale, signal) {
  try {
    const response = await fetch(`${endpoint("config")}?locale=${encodeURIComponent(locale)}`, {
      method: "GET",
      headers: { accept: "application/json" },
      cache: "no-store",
      signal
    });
    if (!response.ok) return void 0;
    const value = await response.json();
    return isPublicConfig(value) ? value : void 0;
  } catch {
    return void 0;
  }
}
async function submitNote(request, signal) {
  try {
    const response = await fetch(endpoint("note"), {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      cache: "no-store",
      body: JSON.stringify(request),
      ...signal === void 0 ? {} : { signal }
    });
    if (response.ok) return { ok: true };
    let code = "unknown";
    let message = `HTTP ${String(response.status)}`;
    try {
      const value = await response.json();
      if (isRecord(value)) {
        if (isString(value["code"])) code = value["code"];
        if (isString(value["message"])) message = value["message"];
      }
    } catch {
    }
    return { ok: false, code, message };
  } catch (error) {
    return {
      ok: false,
      code: "network",
      message: error instanceof Error ? error.message : "network error"
    };
  }
}
async function fetchDeliveryStatus(sessionId, callId, signal) {
  try {
    const query = new URLSearchParams({ sessionId, callId });
    const response = await fetch(`${endpoint("delivery")}?${query.toString()}`, {
      method: "GET",
      headers: { accept: "application/json" },
      cache: "no-store",
      signal
    });
    if (!response.ok) return void 0;
    const value = await response.json();
    if (!isRecord(value)) return void 0;
    return isDeliveryState(value["state"]) ? value["state"] : void 0;
  } catch {
    return void 0;
  }
}
async function fetchTranslation(sessionId, callId, locale, timeoutMs) {
  const controller = new AbortController();
  const timer2 = setTimeout(() => {
    controller.abort(new Error("translation request timed out"));
  }, timeoutMs);
  try {
    const query = new URLSearchParams({ sessionId, callId, locale });
    const response = await fetch(`${endpoint("translation")}?${query.toString()}`, {
      method: "GET",
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: controller.signal
    });
    if (!response.ok) return void 0;
    const value = await response.json();
    return isTranslationView(value) ? value : void 0;
  } catch {
    return void 0;
  } finally {
    clearTimeout(timer2);
  }
}

// src/client/locales.ts
var NS = "auto-review-feedback";
var zh = {
  "dialog.aria": "\u81EA\u52A8\u5BA1\u67E5\u53CD\u9988\u5BA1\u6279\u5361\u7247",
  "title.review": "Auto review \u62D2\u7EDD\u4E86\u6B64\u8C03\u7528",
  "title.plain": "\u9700\u8981\u4F60\u786E\u8BA4\u6B64\u64CD\u4F5C",
  "waiting": "\u7B49\u5F85\u4F60\u7684\u51B3\u5B9A",
  "tool": "\u5DE5\u5177",
  "call": "\u8C03\u7528 {id}",
  "reviewerReason": "\u5BA1\u67E5\u610F\u89C1",
  "approvalReason": "\u5BA1\u6279\u539F\u56E0",
  "reviewerMissing": "\u5BA1\u67E5\u610F\u89C1\u672A\u63D0\u4F9B\u539F\u56E0\u3002",
  "translated": "\u8BD1\u6587",
  "original": "\u539F\u6587",
  "showOriginal": "\u67E5\u770B\u539F\u6587",
  "hideOriginal": "\u6536\u8D77\u539F\u6587",
  "expandReviewer": "\u5C55\u5F00\u8BC4\u5BA1\u610F\u89C1",
  "collapseReviewer": "\u6536\u8D77\u8BC4\u5BA1\u610F\u89C1",
  "translating": "\u7FFB\u8BD1\u4E2D\u2026",
  "translationFailed": "\u7FFB\u8BD1\u5931\u8D25\uFF0C\u5DF2\u4FDD\u7559\u539F\u6587",
  "translationPrivacy": "\u5BA1\u67E5\u610F\u89C1\u4F1A\u53D1\u9001\u7ED9\u5F53\u524D\u6A21\u578B\u63D0\u4F9B\u65B9\u8FDB\u884C\u7FFB\u8BD1\u3002",
  "noteLabel": "\u8BF4\u660E\uFF08\u53EF\u9009\uFF0C\u4F1A\u968F\u88AB\u62D2\u8C03\u7528\u8F6C\u4EA4\u7ED9 agent\uFF09",
  "notePlaceholder": "\u4F8B\u5982\uFF1A\u4E0D\u8981\u5220 build/\uFF0C\u6539\u7528 pnpm clean",
  "noteCounter": "{count} / {max}",
  "noteTooLong": "\u8BF4\u660E\u8D85\u8FC7 {max} \u5B57\uFF0C\u8BF7\u7F29\u77ED\u540E\u518D\u63D0\u4EA4",
  "forwardReviewer": "\u4E00\u5E76\u8F6C\u4EA4\u5BA1\u67E5\u610F\u89C1\u539F\u6587",
  "forwardForced": "\u5BA1\u67E5\u610F\u89C1\u539F\u6587\u5C06\u4E00\u5E76\u8F6C\u4EA4",
  "allowOnce": "\u5141\u8BB8\u4E00\u6B21",
  "rejectWithNote": "\u62D2\u7EDD\u5E76\u53D1\u9001\u8BF4\u660E",
  "reject": "\u62D2\u7EDD",
  "submitting": "\u63D0\u4EA4\u4E2D\u2026",
  "submitFailed": "\u63D0\u4EA4\u5931\u8D25\uFF1A{message}",
  "retry": "\u91CD\u8BD5",
  "rejectWithoutNote": "\u4E0D\u5E26\u8BF4\u660E\u76F4\u63A5\u62D2\u7EDD",
  "alreadySettled": "\u6B64\u5BA1\u6279\u5DF2\u5904\u7406",
  "cancelled": "\u5BA1\u6279\u5DF2\u53D6\u6D88",
  "closed": "\u5DF2\u5904\u7406",
  "command": "\u547D\u4EE4",
  "expandCommand": "\u5C55\u5F00\u547D\u4EE4",
  "collapseCommand": "\u6536\u8D77\u547D\u4EE4",
  "feedbackSent": "\u5DF2\u62D2\u7EDD\uFF0C\u8BF4\u660E\u5DF2\u8F6C\u4EA4",
  "deliveryFailed": "\u62D2\u7EDD\u6210\u529F\uFF0C\u4F46\u8BF4\u660E\u8F6C\u4EA4\u5931\u8D25\uFF1B\u8BF7\u67E5\u770B Host \u65E5\u5FD7",
  "error.network": "\u7F51\u7EDC\u9519\u8BEF",
  "error.noteTooLong": "\u8BF4\u660E\u8FC7\u957F",
  "error.noteDisabled": "\u5F53\u524D\u914D\u7F6E\u4E0D\u5141\u8BB8\u9644\u5E26\u8BF4\u660E",
  "error.notPending": "\u5BA1\u6279\u5DF2\u5904\u7406\u6216\u4E0D\u5B58\u5728",
  "error.unknown": "\u672A\u77E5\u9519\u8BEF"
};
var en = {
  "dialog.aria": "Auto review feedback approval card",
  "title.review": "Auto review denied this call",
  "title.plain": "This action needs your approval",
  "waiting": "Waiting for your decision",
  "tool": "Tool",
  "call": "Call {id}",
  "reviewerReason": "Reviewer reason",
  "approvalReason": "Approval reason",
  "reviewerMissing": "The reviewer did not provide a reason.",
  "translated": "Translation",
  "original": "Original",
  "showOriginal": "Show original",
  "hideOriginal": "Hide original",
  "expandReviewer": "Show full review",
  "collapseReviewer": "Collapse review",
  "translating": "Translating\u2026",
  "translationFailed": "Translation failed; showing the original",
  "translationPrivacy": "The reviewer reason is sent to the current model provider for translation.",
  "noteLabel": "Note (optional; forwarded with the rejected call)",
  "notePlaceholder": "e.g. do not delete build/; use pnpm clean",
  "noteCounter": "{count} / {max}",
  "noteTooLong": "The note exceeds {max} characters; shorten it before submitting",
  "forwardReviewer": "Forward the reviewer reason verbatim",
  "forwardForced": "The reviewer reason will be forwarded verbatim",
  "allowOnce": "Allow once",
  "rejectWithNote": "Reject and send note",
  "reject": "Reject",
  "submitting": "Submitting\u2026",
  "submitFailed": "Submission failed: {message}",
  "retry": "Retry",
  "rejectWithoutNote": "Reject without a note",
  "alreadySettled": "This approval is already settled",
  "cancelled": "This approval was cancelled",
  "closed": "Settled",
  "command": "Command",
  "expandCommand": "Show full command",
  "collapseCommand": "Collapse command",
  "feedbackSent": "Rejected; the note was forwarded",
  "deliveryFailed": "Rejection succeeded, but forwarding the note failed; check the Host log",
  "error.network": "network error",
  "error.noteTooLong": "note is too long",
  "error.noteDisabled": "notes are disabled by configuration",
  "error.notPending": "the approval is already settled or missing",
  "error.unknown": "unknown error"
};

// src/client/panel.tsx
var import_react2 = require("react");

// src/shared/parse.ts
var DIRECT_DENY_PATTERN = /^Auto review rejected tool "[^"]+"; its body was not executed$/;
var REVIEW_FAILURE_PATTERN = /^Auto review of tool "[^"]+" failed; its body was not executed(?:$|: )/;
var DISPLAY_FALLBACK_PATTERN = /^Auto review 拒绝了此调用：(?<reason>[\s\S]+)$/;
function compileReviewerPattern(source) {
  if (typeof source !== "string" || source.trim() === "") {
    throw new TypeError("auto-review-feedback: reviewerReasonPattern must be a non-empty regular expression");
  }
  let pattern;
  try {
    pattern = new RegExp(source);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new TypeError(`auto-review-feedback: reviewerReasonPattern is not a valid regular expression: ${detail}`);
  }
  if (!pattern.source.includes("(?<tool>")) {
    throw new TypeError('auto-review-feedback: reviewerReasonPattern must declare a named "tool" group');
  }
  if (!pattern.source.includes("(?<reason>")) {
    throw new TypeError('auto-review-feedback: reviewerReasonPattern must declare a named "reason" group');
  }
  return pattern;
}
function parseReviewAsk(input, pattern) {
  const reason = input.reason;
  if (reason !== void 0) {
    if (DIRECT_DENY_PATTERN.test(reason) || REVIEW_FAILURE_PATTERN.test(reason)) return void 0;
    const match = pattern.exec(reason);
    if (match !== null) {
      const tool = match.groups?.["tool"];
      if (typeof tool === "string" && tool.length > 0) {
        const captured = match.groups?.["reason"];
        return {
          toolName: tool,
          reason: typeof captured === "string" && captured.length > 0 ? captured : void 0
        };
      }
    }
  }
  if (reason === void 0) {
    const localized = input.displayReason?.zh;
    if (typeof localized === "string") {
      const fallback = DISPLAY_FALLBACK_PATTERN.exec(localized);
      const captured = fallback?.groups?.["reason"];
      if (typeof captured === "string" && captured.length > 0) {
        return { toolName: input.toolName, reason: captured };
      }
    }
  }
  return void 0;
}

// src/client/select.ts
function isRecord2(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function isApprovalLike(value) {
  if (!isRecord2(value)) return false;
  return value["kind"] === "approval" && typeof value["key"] === "string" && typeof value["sessionId"] === "string" && typeof value["toolName"] === "string" && (value["callId"] === void 0 || typeof value["callId"] === "string") && (value["reason"] === void 0 || typeof value["reason"] === "string") && (value["displayReason"] === void 0 || isRecord2(value["displayReason"])) && typeof value["answerable"] === "boolean" && typeof value["answer"] === "function";
}
function compileClientPattern(config) {
  return compileReviewerPattern(config.reviewerReasonPattern);
}
function matchApproval(value, config, pattern) {
  if (!config.enabled) return null;
  if (!isApprovalLike(value)) return null;
  if (value.callId === void 0 || value.callId === "") return null;
  const review = parseReviewAsk({
    toolName: value.toolName,
    ...value.reason === void 0 ? {} : { reason: value.reason },
    ...value.displayReason === void 0 ? {} : { displayReason: value.displayReason }
  }, pattern) ?? null;
  if (review === null && (!config.noteForNonReviewApprovals || !config.noteEnabled)) return null;
  return { approval: value, review };
}
function initialForward(config) {
  switch (config.forwardMode) {
    case "always":
      return true;
    case "never":
      return false;
    case "ask":
      return config.defaultForward;
  }
}
function forwardVisible(config, matched) {
  return matched.review !== null && matched.review.reason !== void 0 && config.forwardMode !== "never";
}
function forwardForced(config) {
  return config.forwardMode === "always";
}

// src/client/toast.tsx
var import_react = require("react");
var import_jsx_runtime = require("react/jsx-runtime");
var nextId = 0;
var current = null;
var timer;
var listeners = /* @__PURE__ */ new Set();
function publish(next) {
  current = next;
  for (const listener of [...listeners]) listener();
}
function showFeedbackToast(text, error = false) {
  if (typeof document === "undefined") return;
  nextId += 1;
  publish({ id: nextId, text, error });
  if (timer !== void 0) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = void 0;
    publish(null);
  }, 4e3);
}
function subscribeFeedbackToast(listener) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function feedbackToastSnapshot() {
  return current;
}
function disposeFeedbackToast() {
  if (timer !== void 0) clearTimeout(timer);
  timer = void 0;
  publish(null);
  listeners.clear();
}
function FeedbackToastView() {
  const toast = (0, import_react.useSyncExternalStore)(subscribeFeedbackToast, feedbackToastSnapshot, feedbackToastSnapshot);
  if (toast === null) return null;
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: toast.error ? "arf-toast arf-toast-error" : "arf-toast", role: "status", "aria-live": "polite", children: toast.text });
}

// src/client/delivery-watch.ts
var WATCH_WINDOW_MS = 6e3;
var POLL_MS = 300;
var active = /* @__PURE__ */ new Set();
function watchDelivery(sessionId, callId, t) {
  if (typeof document === "undefined" || callId === "") return;
  const controller = new AbortController();
  active.add(controller);
  const deadline = Date.now() + WATCH_WINDOW_MS;
  let timer2;
  const finish = () => {
    if (timer2 !== void 0) clearTimeout(timer2);
    timer2 = void 0;
    active.delete(controller);
  };
  const tick = async () => {
    if (controller.signal.aborted) {
      finish();
      return;
    }
    const state = await fetchDeliveryStatus(sessionId, callId, controller.signal);
    if (controller.signal.aborted) {
      finish();
      return;
    }
    if (state === "failed") {
      showFeedbackToast(t("deliveryFailed"), true);
      finish();
      return;
    }
    if (state === "delivered") {
      finish();
      return;
    }
    if (Date.now() >= deadline) {
      finish();
      return;
    }
    timer2 = setTimeout(() => {
      void tick();
    }, POLL_MS);
  };
  timer2 = setTimeout(() => {
    void tick();
  }, POLL_MS);
}
function disposeDeliveryWatch() {
  for (const controller of active) controller.abort(new Error("auto-review-feedback disposed"));
  active.clear();
}

// src/client/shortcuts.ts
function activePlatform() {
  if (typeof document !== "undefined") {
    const declared = document.documentElement.dataset["platform"];
    if (declared !== void 0 && declared !== "") return declared;
  }
  if (typeof navigator !== "undefined" && typeof navigator.platform === "string") return navigator.platform;
  return "";
}
function usesCommand(platform) {
  return /darwin|mac|iphone|ipad/iu.test(platform);
}
function approvalShortcutAction(modifiers, platform = activePlatform()) {
  if (modifiers.shift) return null;
  if (modifiers.alt) {
    return modifiers.meta || modifiers.control ? null : "reject";
  }
  if (usesCommand(platform)) {
    return modifiers.meta && !modifiers.control ? "allow" : null;
  }
  return modifiers.control && !modifiers.meta ? "allow" : null;
}
function approvalShortcutHint(shortcut, platform = activePlatform()) {
  const command = usesCommand(platform);
  if (shortcut === "allow") {
    return command ? { keys: ["\u2318", "Enter"], aria: "Meta+Enter" } : { keys: ["Ctrl", "+", "Enter"], aria: "Control+Enter" };
  }
  return command ? { keys: ["\u2325", "Enter"], aria: "Alt+Enter" } : { keys: ["Alt", "+", "Enter"], aria: "Alt+Enter" };
}

// src/client/global-shortcuts.ts
var KEY_OWNERS = [
  "a[href]",
  "area[href]",
  "button",
  "summary",
  "input",
  "select",
  "textarea",
  '[contenteditable="true"]',
  '[contenteditable=""]',
  '[role="button"]',
  '[role="link"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="menuitemcheckbox"]',
  '[role="menuitemradio"]',
  '[role="option"]',
  '[role="combobox"]',
  '[role="textbox"]',
  '[role="searchbox"]',
  '[role="slider"]',
  '[role="spinbutton"]'
].join(", ");
function globalApprovalShortcut(input, state, platform) {
  if (input.type !== "keydown") return null;
  const { gesture, context } = input;
  if (!state.editable || gesture.defaultPrevented || gesture.composing || gesture.repeat) return null;
  if (context.modal !== null || context.region !== "page") return null;
  const target = context.target;
  if (target === null || target.closest("[data-auto-review-feedback-card]") !== null) return null;
  if (target.closest(KEY_OWNERS) !== null) return null;
  if (gesture.code !== "Enter") return null;
  const action = approvalShortcutAction(gesture, platform);
  return action === null ? null : { action };
}

// src/client/layout.ts
var REVIEW_LINE_LIMIT = 3;
var CARD_VIEWPORT_RATIO = 0.5;
function halfViewportHeight(viewportHeight) {
  if (!Number.isFinite(viewportHeight) || viewportHeight <= 0) return 0;
  return Math.floor(viewportHeight * CARD_VIEWPORT_RATIO);
}
function exceedsLineLimit(renderedHeight, lineHeight, lineLimit) {
  if (!Number.isFinite(renderedHeight) || !Number.isFinite(lineHeight)) return false;
  if (renderedHeight <= 0 || lineHeight <= 0 || lineLimit <= 0) return false;
  return renderedHeight > lineHeight * lineLimit + 0.5;
}
function resolveLineHeight(computedLineHeight, computedFontSize) {
  const explicit = Number.parseFloat(computedLineHeight);
  if (Number.isFinite(explicit) && explicit > 0) return explicit;
  const fontSize = Number.parseFloat(computedFontSize);
  return Number.isFinite(fontSize) && fontSize > 0 ? fontSize * 1.55 : 20.15;
}

// src/client/panel.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var useClientLayoutEffect = typeof window === "undefined" ? import_react2.useEffect : import_react2.useLayoutEffect;
function isRecord3(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function noteId(key) {
  return `auto-review-feedback-note-${key.replace(/[^A-Za-z0-9_-]/g, "-")}`;
}
function formatError(error, config, t) {
  switch (error.code) {
    case "note-too-long":
      return t("noteTooLong", { max: String(config.noteMaxChars) });
    case "note-disabled":
      return t("error.noteDisabled");
    case "approval-not-pending":
      return t("alreadySettled");
    case "network":
      return t("submitFailed", { message: t("error.network") });
    default:
      return t("submitFailed", { message: error.message === "" ? t("error.unknown") : error.message });
  }
}
function AutoReviewFeedbackPanel(props) {
  const { approval, review } = props.matched;
  const [busy, setBusy] = (0, import_react2.useState)(null);
  const [note, setNote] = (0, import_react2.useState)("");
  const [forward, setForward] = (0, import_react2.useState)(() => initialForward(props.config));
  const [error, setError] = (0, import_react2.useState)(null);
  const [translation, setTranslation] = (0, import_react2.useState)({ status: "idle" });
  const [showOriginalText, setShowOriginalText] = (0, import_react2.useState)(false);
  const [reviewExpanded, setReviewExpanded] = (0, import_react2.useState)(false);
  const [reviewOverflow, setReviewOverflow] = (0, import_react2.useState)(false);
  const [aborted, setAborted] = (0, import_react2.useState)(approval.signal?.aborted === true);
  const [settled, setSettled] = (0, import_react2.useState)(!approval.answerable);
  const root = (0, import_react2.useRef)(null);
  const reasonMeter = (0, import_react2.useRef)(null);
  const reasonId = (0, import_react2.useId)();
  const composing = (0, import_react2.useRef)(false);
  const compositionEnded = (0, import_react2.useRef)(false);
  const canForward = forwardVisible(props.config, props.matched);
  const forced = forwardForced(props.config);
  const noteVisible = props.config.noteEnabled;
  const noteTooLong = note.length > props.config.noteMaxChars;
  const editable = busy === null && !aborted && !settled && approval.answerable;
  useClientLayoutEffect(() => {
    const element = root.current;
    if (element === null) return;
    const scrollport = element.closest("[data-conversation-scroll]");
    if (scrollport === null) return;
    const update = () => {
      const height = scrollport.clientHeight > 0 ? scrollport.clientHeight : scrollport.getBoundingClientRect().height;
      const footprint = halfViewportHeight(height);
      if (footprint > 0) element.style.setProperty("--arf-footprint-max", `${footprint}px`);
    };
    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => {
        window.removeEventListener("resize", update);
      };
    }
    const observer = new ResizeObserver(update);
    observer.observe(scrollport);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);
  (0, import_react2.useEffect)(() => {
    const signal = approval.signal;
    if (signal === void 0) return;
    const onAbort = () => {
      setAborted(true);
      setBusy(null);
    };
    signal.addEventListener("abort", onAbort, { once: true });
    if (signal.aborted) onAbort();
    return () => {
      signal.removeEventListener("abort", onAbort);
    };
  }, [approval.signal]);
  const reviewerReason = review?.reason;
  const translationEnabled = props.config.translate && props.config.translationProvider !== "off";
  (0, import_react2.useEffect)(() => {
    if (reviewerReason === void 0 || !translationEnabled) {
      setTranslation({ status: "skipped" });
      return;
    }
    let cancelled = false;
    setTranslation({ status: "loading" });
    void fetchTranslation(
      approval.sessionId,
      approval.callId ?? "",
      props.getLocale(),
      props.config.translationTimeoutMs + 2e3
    ).then((view) => {
      if (cancelled) return;
      if (view === void 0) {
        setTranslation({ status: "failed" });
        return;
      }
      setTranslation(view.status === "ok" ? { status: "ok", text: view.text, targetLanguage: view.targetLanguage } : { status: view.status });
    }).catch(() => {
      if (!cancelled) setTranslation({ status: "failed" });
    });
    return () => {
      cancelled = true;
    };
  }, [
    approval.key,
    approval.sessionId,
    approval.callId,
    reviewerReason,
    translationEnabled,
    props.config.translationTimeoutMs,
    props.getLocale
  ]);
  const original = reviewerReason;
  const translated = translation.status === "ok" && translation.text.trim() !== "" ? translation.text : void 0;
  const showingOriginal = showOriginalText || translated === void 0;
  const plainReason = approval.displayReason !== void 0 ? props.resolveReason(approval.displayReason) : approval.reason;
  const displayedReason = review === null ? plainReason ?? props.t("reviewerMissing") : original !== void 0 && original !== "" ? showingOriginal ? original : translated ?? original : props.t("reviewerMissing");
  useClientLayoutEffect(() => {
    setReviewExpanded(false);
  }, [displayedReason, approval.key]);
  useClientLayoutEffect(() => {
    const meter = reasonMeter.current;
    if (meter === null) return;
    const measure = () => {
      const computed = window.getComputedStyle(meter);
      const lineHeight = resolveLineHeight(computed.lineHeight, computed.fontSize);
      const rectHeight = meter.getBoundingClientRect().height;
      const renderedHeight = rectHeight > 0 ? rectHeight : meter.offsetHeight;
      const overflowing = exceedsLineLimit(renderedHeight, lineHeight, REVIEW_LINE_LIMIT);
      setReviewOverflow(overflowing);
      if (!overflowing) setReviewExpanded(false);
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => {
        window.removeEventListener("resize", measure);
      };
    }
    const observer = new ResizeObserver(measure);
    observer.observe(meter);
    return () => {
      observer.disconnect();
    };
  }, [displayedReason, approval.key]);
  const allow = async () => {
    if (!editable) return;
    setBusy("allow");
    setError(null);
    try {
      await approval.answer("allowed-once");
      setSettled(true);
    } catch {
      setError({ code: "approval-not-pending", message: "" });
      setSettled(!approval.answerable);
    } finally {
      setBusy(null);
    }
  };
  const rejectWithoutNote = async () => {
    if (!editable) return;
    setBusy("reject");
    setError(null);
    try {
      await approval.answer("rejected");
      setSettled(true);
    } catch {
      setError({ code: "approval-not-pending", message: "" });
      setSettled(!approval.answerable);
    } finally {
      setBusy(null);
    }
  };
  const reject = async (withNote) => {
    if (!editable || noteTooLong) return;
    setBusy("reject");
    setError(null);
    const noteText = withNote && noteVisible ? note : "";
    const forwardChoice = withNote && canForward && forward;
    const feedbackSent = noteText.trim() !== "" || forwardChoice;
    try {
      if (feedbackSent) {
        const result = await submitNote({
          sessionId: approval.sessionId,
          callId: approval.callId ?? "",
          note: noteText,
          forward: forwardChoice,
          locale: props.getLocale()
        });
        if (!result.ok) {
          setError({ code: result.code, message: result.message });
          return;
        }
      }
      await approval.answer("rejected");
      setSettled(true);
      if (feedbackSent) {
        showFeedbackToast(props.t("feedbackSent"));
        if (approval.callId !== void 0) watchDelivery(approval.sessionId, approval.callId, props.t);
      }
    } catch {
      setError({ code: "approval-not-pending", message: "" });
      setSettled(!approval.answerable);
    } finally {
      setBusy(null);
    }
  };
  const sendsWithNote = noteVisible && note.trim() !== "" || canForward && forward;
  const shortcutState = (0, import_react2.useRef)({ editable, allow, reject });
  shortcutState.current = { editable, allow, reject };
  (0, import_react2.useEffect)(() => props.shortcuts.observeFixedInput((input) => {
    if (input.type !== "keydown") return;
    const state = shortcutState.current;
    const match = globalApprovalShortcut(input, state);
    if (match === null) return;
    input.consume();
    if (match.action === "allow") void state.allow();
    else void state.reject(true);
  }), [props.shortcuts]);
  const keydown = (event) => {
    if (event.defaultPrevented) return;
    const target = event.target;
    const inEditable = target.closest('textarea, input, select, [contenteditable="true"], [contenteditable=""]') !== null;
    const action = event.key === "Enter" ? approvalShortcutAction({
      meta: event.metaKey,
      control: event.ctrlKey,
      alt: event.altKey,
      shift: event.shiftKey
    }) : null;
    if (action !== null) {
      if (!editable) return;
      event.preventDefault();
      event.stopPropagation();
      if (event.repeat || composing.current || compositionEnded.current || event.nativeEvent.isComposing || event.keyCode === 229) return;
      if (action === "allow") void allow();
      else void reject(true);
      return;
    }
    if (inEditable) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        target.blur();
      }
      return;
    }
  };
  const rejectLabel = busy === "reject" ? props.t("submitting") : sendsWithNote ? props.t("rejectWithNote") : props.t("reject");
  const allowHint = approvalShortcutHint("allow");
  const rejectHint = approvalShortcutHint("reject");
  const privacyNotice = review !== null && translation.status === "ok" && props.config.translate ? props.t("translationPrivacy") : void 0;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
    "div",
    {
      ref: root,
      className: "arf-root",
      "aria-busy": busy !== null,
      "data-auto-review-feedback-card": approval.key,
      onKeyDown: keydown,
      onKeyUpCapture: () => {
        compositionEnded.current = false;
      },
      onCompositionStartCapture: () => {
        composing.current = true;
      },
      onCompositionEndCapture: () => {
        composing.current = false;
        compositionEnded.current = true;
      },
      children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-strip", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-dot", "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: busy === null ? props.t("waiting") : props.t("submitting") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-body", role: "group", "aria-label": props.t("dialog.aria"), tabIndex: 0, children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-title", children: review === null ? props.t("title.plain") : props.t("title.review") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-meta", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "arf-tool", children: [
              props.t("tool"),
              ": ",
              approval.toolName
            ] }),
            approval.callId !== void 0 && approval.callId !== "" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: props.t("call", { id: approval.callId.slice(-8) }) }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-detail", children: [
            review !== null && typeof props.useChat === "function" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              CommandDetail,
              {
                callId: approval.callId ?? "",
                useChat: props.useChat,
                label: props.t("command"),
                expandLabel: props.t("expandCommand"),
                collapseLabel: props.t("collapseCommand")
              }
            ) : null,
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-section arf-reason-section", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-section-head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "arf-label arf-reason-label", children: [
                  review === null ? props.t("approvalReason") : props.t("reviewerReason"),
                  privacyNotice !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "span",
                    {
                      className: "arf-info",
                      role: "img",
                      tabIndex: 0,
                      "aria-label": privacyNotice,
                      title: privacyNotice,
                      children: "i"
                    }
                  ) : null
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-section-actions", children: [
                  review !== null && translation.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-status", children: props.t("translating") }) : null,
                  review !== null && translation.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-status", children: props.t("translationFailed") }) : null,
                  review !== null && translated !== void 0 && props.config.showOriginal ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "arf-toggle", onClick: () => {
                    setShowOriginalText((value) => !value);
                  }, children: showOriginalText ? props.t("hideOriginal") : props.t("showOriginal") }) : null,
                  reviewOverflow ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "button",
                    {
                      type: "button",
                      className: "arf-toggle",
                      "aria-expanded": reviewExpanded,
                      "aria-controls": reasonId,
                      onClick: () => {
                        setReviewExpanded((value) => !value);
                      },
                      children: reviewExpanded ? props.t("collapseReviewer") : props.t("expandReviewer")
                    }
                  ) : null
                ] })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-reason", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-reason-scroll", tabIndex: reviewExpanded ? 0 : void 0, children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                  "div",
                  {
                    id: reasonId,
                    className: `arf-reason-text${reviewOverflow && !reviewExpanded ? " arf-reason-text--clamped" : ""}`,
                    "data-auto-review-feedback-reason": "",
                    children: displayedReason
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { ref: reasonMeter, className: "arf-reason-measure", "aria-hidden": "true", children: displayedReason })
              ] })
            ] })
          ] }),
          noteVisible ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-note", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-note-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { className: "arf-label", htmlFor: noteId(approval.key), children: props.t("noteLabel") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-counter", "data-over": noteTooLong, children: props.t("noteCounter", { count: String(note.length), max: String(props.config.noteMaxChars) }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "textarea",
              {
                id: noteId(approval.key),
                className: "arf-textarea",
                value: note,
                placeholder: props.t("notePlaceholder"),
                disabled: !editable,
                rows: 3,
                onChange: (event) => {
                  setNote(event.target.value);
                }
              }
            ),
            noteTooLong ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-error", role: "alert", children: props.t("noteTooLong", { max: String(props.config.noteMaxChars) }) }) : null
          ] }) : null,
          error !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-error", role: "alert", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: formatError(error, props.config, props.t) }),
            error.code !== "note-too-long" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "arf-btn arf-btn-ghost", disabled: !editable, onClick: () => {
                setError(null);
                void reject(true);
              }, children: props.t("retry") }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "arf-btn arf-btn-ghost", disabled: !editable, onClick: () => {
                setError(null);
                void rejectWithoutNote();
              }, children: props.t("rejectWithoutNote") })
            ] }) : null
          ] }) : null,
          !editable && busy === null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-status", children: aborted ? props.t("cancelled") : props.t("alreadySettled") }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-action-row", children: [
          canForward ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("label", { className: "arf-check", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
              "input",
              {
                type: "checkbox",
                checked: forward,
                disabled: !editable || forced,
                onChange: (event) => {
                  setForward(event.target.checked);
                }
              }
            ),
            forced ? props.t("forwardForced") : props.t("forwardReviewer")
          ] }) : null,
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                type: "button",
                className: "arf-btn arf-btn-outline arf-btn-reject",
                disabled: !editable || noteTooLong,
                "aria-keyshortcuts": rejectHint.aria,
                onClick: () => {
                  void reject(true);
                },
                children: [
                  rejectLabel,
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ShortcutHint, { hint: rejectHint })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
              "button",
              {
                type: "button",
                className: "arf-btn arf-btn-primary",
                disabled: !editable,
                "aria-keyshortcuts": allowHint.aria,
                onClick: () => {
                  void allow();
                },
                children: [
                  busy === "allow" ? props.t("submitting") : props.t("allowOnce"),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ShortcutHint, { hint: allowHint })
                ]
              }
            )
          ] })
        ] })
      ] })
    }
  );
}
function ShortcutHint({ hint }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-shortcut", "aria-hidden": "true", children: hint.keys.map((key, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("kbd", { className: key === "+" ? "arf-shortcut-separator" : void 0, children: key }, index)) });
}
function CommandDetail({ callId, useChat, label, expandLabel, collapseLabel }) {
  const [expanded, setExpanded] = (0, import_react2.useState)(false);
  const [overflow, setOverflow] = (0, import_react2.useState)(false);
  const code = (0, import_react2.useRef)(null);
  const commandId = (0, import_react2.useId)();
  const command = useChat((snapshot) => {
    for (const node of snapshot.nodes.values()) {
      if (node.kind !== "tool-call") continue;
      const root = node.data.root;
      if (root.callId !== callId || "kind" in root || root.phase !== "start") continue;
      try {
        const args = JSON.parse(root.argsRaw);
        if (isRecord3(args) && typeof args["command"] === "string") return args["command"];
      } catch {
        return void 0;
      }
    }
    return void 0;
  });
  useClientLayoutEffect(() => {
    setExpanded(false);
  }, [command, callId]);
  const multiline = command !== void 0 && /[\r\n]/.test(command);
  useClientLayoutEffect(() => {
    if (command === void 0 || command === "" || expanded) return;
    const element = code.current;
    if (element === null) return;
    const measure = () => {
      setOverflow(multiline || element.scrollWidth > element.clientWidth + 1);
    };
    measure();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", measure);
      return () => {
        window.removeEventListener("resize", measure);
      };
    }
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [command, expanded, multiline]);
  if (command === void 0 || command === "") return null;
  const toggle = multiline || overflow;
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: `arf-section arf-command${expanded ? " arf-command--expanded" : ""}`, children: expanded ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-command-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-label arf-command-heading", children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "arf-toggle arf-command-toggle",
          "aria-expanded": "true",
          "aria-controls": commandId,
          onClick: () => {
            setExpanded(false);
          },
          children: collapseLabel
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-command-full", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { id: commandId, ref: code, className: "arf-command-code arf-command-code--expanded", children: command }) })
  ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-command-row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-command-frame", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-command-label", children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { id: commandId, ref: code, className: "arf-command-code", children: command })
    ] }),
    toggle ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        className: "arf-toggle arf-command-toggle",
        "aria-expanded": "false",
        "aria-controls": commandId,
        onClick: () => {
          setExpanded(true);
        },
        children: expandLabel
      }
    ) : null
  ] }) });
}

// src/client/styles.ts
var STYLE_MARKER = "dsh-auto-review-feedback";
var STYLES = `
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
`;
function installStyles() {
  if (typeof document === "undefined") return () => {
  };
  const existing = document.querySelector(`style[data-auto-review-feedback="${STYLE_MARKER}"]`);
  if (existing !== null) return () => {
  };
  const style = document.createElement("style");
  style.dataset["autoReviewFeedback"] = STYLE_MARKER;
  style.textContent = STYLES;
  document.head.appendChild(style);
  return () => {
    style.remove();
  };
}

// src/client/index.tsx
var inject = ["slots", "locale", "shortcuts"];
function apply(ctx) {
  ctx.effect(() => ctx.locale.register(NS, { zh, en }), "auto-review-feedback: locale");
  ctx.effect(() => installStyles(), "auto-review-feedback: styles");
  const lifetime = new AbortController();
  ctx.effect(() => () => {
    lifetime.abort();
    disposeFeedbackToast();
    disposeDeliveryWatch();
  }, "auto-review-feedback: lifetime");
  const getLocale = () => uiLocale(ctx.locale.getSnapshot().active);
  void install(ctx, getLocale, lifetime.signal);
}
async function install(ctx, getLocale, signal) {
  const config = await fetchConfig(getLocale(), signal);
  if (signal.aborted) return;
  if (config === void 0) {
    console.warn("auto-review-feedback: config endpoint unavailable; keeping the official approval card");
    return;
  }
  if (!config.enabled) return;
  let pattern;
  try {
    pattern = compileClientPattern(config);
  } catch (error) {
    console.warn("auto-review-feedback: invalid recognition pattern; keeping the official approval card", error);
    return;
  }
  let entryDispose;
  let degraded = false;
  const select = ({ pendingInteraction }) => {
    if (degraded) return null;
    return matchApproval(pendingInteraction, config, pattern);
  };
  try {
    ctx.slots.inject("shell.overlay", () => ctx.slots.register({
      name: "shell.overlay",
      id: "auto-review-feedback.toast",
      order: 100
    }, FeedbackToastView));
  } catch (error) {
    console.warn("auto-review-feedback: toast overlay unavailable; card still active", error);
  }
  try {
    ctx.slots.inject("conversation.composer", () => {
      entryDispose = ctx.slots.register({
        name: "conversation.composer",
        priority: 0,
        select,
        locale: NS,
        inject: () => ({
          config,
          getLocale,
          resolveReason: (reason) => ctx.locale.resolveText(reason),
          shortcuts: ctx.shortcuts
        })
      }, AutoReviewFeedbackPanel);
      return entryDispose;
    });
  } catch (error) {
    console.warn("auto-review-feedback: could not register the approval card; keeping the official card", error);
    return;
  }
  ctx.effect(() => ctx.slots.onEntryError((key, entry, error) => {
    if (key !== "conversation.composer") return;
    if (entry.locale !== NS) return;
    degraded = true;
    console.error("auto-review-feedback: card crashed; falling back to the official approval card", error);
    entryDispose?.();
    entryDispose = void 0;
  }), "auto-review-feedback: crash fallback");
}
return module.exports
} });
//# sourceMappingURL=client.js.map
