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
  return value["protocol"] === 1 && isBoolean(value["enabled"]) && isBoolean(value["noteEnabled"]) && isBoolean(value["noteForNonReviewApprovals"]) && isNumber(value["noteMaxChars"]) && (value["forwardMode"] === "ask" || value["forwardMode"] === "always" || value["forwardMode"] === "never") && isBoolean(value["defaultForward"]) && isNumber(value["maxForwardChars"]) && isString(value["targetLanguage"]) && isString(value["resolvedTargetLanguage"]) && isBoolean(value["showOriginal"]) && isBoolean(value["translate"]) && isBoolean(value["translateForForward"]) && isBoolean(value["annotate"]) && isNumber(value["annotationTimeoutMs"]) && isNumber(value["maxAnnotations"]) && (value["translationProvider"] === "llm" || value["translationProvider"] === "translator" || value["translationProvider"] === "off") && isNumber(value["translationTimeoutMs"]) && isString(value["reviewerReasonPattern"]);
}
function isTranslationView(value) {
  if (!isRecord(value)) return false;
  if (!isString(value["targetLanguage"])) return false;
  if (value["status"] === "ok") return isString(value["text"]);
  return value["status"] === "skipped" || value["status"] === "failed";
}
function isReviewAnnotation(value) {
  if (!isRecord(value)) return false;
  return isString(value["quote"]) && isString(value["title"]) && isString(value["note"]) && isNumber(value["start"]) && isNumber(value["end"]) && value["start"] >= 0 && value["end"] > value["start"];
}
function isAnnotationView(value) {
  if (!isRecord(value)) return false;
  if (!isString(value["targetLanguage"])) return false;
  if (value["status"] === "ok") {
    return Array.isArray(value["annotations"]) && value["annotations"].every(isReviewAnnotation);
  }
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
async function fetchAnnotations(sessionId, callId, locale, timeoutMs) {
  const controller = new AbortController();
  const timer2 = setTimeout(() => {
    controller.abort(new Error("annotation request timed out"));
  }, timeoutMs);
  try {
    const query = new URLSearchParams({ sessionId, callId, locale });
    const response = await fetch(`${endpoint("annotations")}?${query.toString()}`, {
      method: "GET",
      headers: { accept: "application/json" },
      cache: "no-store",
      signal: controller.signal
    });
    if (!response.ok) return void 0;
    const value = await response.json();
    return isAnnotationView(value) ? value : void 0;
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
  "error.unknown": "\u672A\u77E5\u9519\u8BEF",
  "review.eyebrow": "COMMAND REVIEW",
  "review.title": "\u5148\u770B\u6E05\u8FD9\u6761\u547D\u4EE4\uFF0C\u518D\u51B3\u5B9A\u8981\u4E0D\u8981\u653E\u884C",
  "review.commandHeading": "\u4E3B agent \u60F3\u6267\u884C",
  "review.lines": "{count} \u884C",
  "review.annotations": "\u8BC4\u5BA1\u6279\u6CE8",
  "review.annotationsCount": "{count} \u5904\u6279\u6CE8",
  "review.sortedByPosition": "\u6309\u4F4D\u7F6E\u6392\u5E8F",
  "review.annotating": "\u8BC4\u5BA1 agent \u6B63\u5728\u5B9A\u4F4D\u95EE\u9898",
  "review.annotationsFailed": "\u6279\u6CE8\u6682\u65F6\u65E0\u6CD5\u751F\u6210\uFF0C\u4ECD\u53EF\u67E5\u770B\u8BC4\u5BA1\u610F\u89C1\u4E0E\u539F\u59CB\u547D\u4EE4\u3002",
  "review.annotationsEmpty": "\u8BC4\u5BA1 agent \u6CA1\u6709\u5708\u51FA\u5177\u4F53\u7247\u6BB5\uFF0C\u8BF7\u770B\u6574\u4F53\u8BC4\u5BA1\u610F\u89C1\u3002",
  "review.annotationsSkipped": "\u547D\u4EE4\u6279\u6CE8\u5DF2\u5173\u95ED\u3002",
  "review.focus": "\u805A\u7126\u95EE\u9898",
  "review.showAll": "\u663E\u793A\u5168\u90E8",
  "review.raw": "\u539F\u59CB\u547D\u4EE4",
  "review.formatted": "\u683C\u5F0F\u5316\u89C6\u56FE",
  "review.expand": "\u653E\u5927\u68C0\u67E5",
  "review.expandInline": "\u5168\u5C4F\u68C0\u67E5",
  "review.exitFullscreen": "\u9000\u51FA\u5168\u5C4F",
  "review.collapseWindow": "\u8FD8\u539F\u7A97\u53E3",
  "review.explainSeparators": "\u89E3\u91CA\u5206\u9694\u7B26",
  "review.copy": "\u590D\u5236\u539F\u59CB\u547D\u4EE4",
  "review.copied": "\u5DF2\u590D\u5236\u539F\u59CB\u547D\u4EE4",
  "review.copyFailed": "\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u526A\u8D34\u677F\u6743\u9650",
  "review.clickToLocate": "\u70B9\u51FB\u5B9A\u4F4D \u2192",
  "review.prev": "\u4E0A\u4E00\u5904\u6279\u6CE8",
  "review.next": "\u4E0B\u4E00\u5904\u6279\u6CE8",
  "review.annotationPin": "\u5B9A\u4F4D\u6279\u6CE8 {index}",
  "review.foldLines": "{count} \u884C\u5DF2\u6298\u53E0",
  "review.inspectorAria": "\u547D\u4EE4\u68C0\u67E5\u5668",
  "review.focusTitle": "\u53EA\u663E\u793A\u88AB\u6279\u6CE8\u7684\u539F\u59CB\u884C",
  "review.rawTitle": "\u67E5\u770B\u6216\u9000\u51FA\u539F\u59CB\u547D\u4EE4\u89C6\u56FE",
  "review.expandTitle": "\u628A\u6574\u5F20\u5361\u5C55\u5F00\u6210\u60AC\u6D6E\u68C0\u67E5\u7A97\u53E3",
  "review.forwardAnnotations": "\u4E00\u5E76\u8F6C\u4EA4\u8BC4\u5BA1\u610F\u89C1\u548C {count} \u6761\u6279\u6CE8",
  "review.forwardForcedAnnotations": "\u8BC4\u5BA1\u610F\u89C1\u548C {count} \u6761\u6279\u6CE8\u5C06\u4E00\u5E76\u8F6C\u4EA4",
  "review.forwardAnnotationsLazy": "\u4E00\u5E76\u8F6C\u4EA4\u5BA1\u67E5\u610F\u89C1\u4E0E\u6279\u6CE8",
  "review.forwardForcedAnnotationsLazy": "\u5BA1\u67E5\u610F\u89C1\u4E0E\u6279\u6CE8\u5C06\u4E00\u5E76\u8F6C\u4EA4",
  "review.opAria": "\u89E3\u91CA {token}",
  "review.op.semicolon": "; \u5206\u9694\u524D\u540E\u4E24\u6761\u547D\u4EE4",
  "review.op.and": "&& \u524D\u4E00\u6761\u6210\u529F\u540E\u624D\u6267\u884C\u540E\u4E00\u6761",
  "review.op.or": "|| \u524D\u4E00\u6761\u5931\u8D25\u540E\u624D\u6267\u884C\u540E\u4E00\u6761",
  "review.op.pipe": "| \u628A\u524D\u4E00\u6761\u547D\u4EE4\u7684\u8F93\u51FA\u4F20\u7ED9\u540E\u4E00\u6761",
  "review.op.amp": "& \u5728\u540E\u53F0\u6267\u884C\u524D\u4E00\u6761\u547D\u4EE4",
  "review.op.pipeAnd": "|& \u628A\u6807\u51C6\u8F93\u51FA\u548C\u6807\u51C6\u9519\u8BEF\u4E00\u8D77\u4F20\u7ED9\u4E0B\u4E00\u6761",
  "review.privacy": "\u8BC4\u5BA1\u610F\u89C1\u3001\u6279\u6CE8\u8BF7\u6C42\u548C\u7FFB\u8BD1\u4F1A\u53D1\u9001\u7ED9\u5F53\u524D\u6A21\u578B\u63D0\u4F9B\u65B9\u3002",
  "review.noteLabel": "\u8865\u5145\u8BF4\u660E\uFF08\u53EF\u9009\uFF0C\u4F1A\u968F\u88AB\u62D2\u8C03\u7528\u8F6C\u4EA4\u7ED9 agent\uFF09",
  "review.clickToLocateHint": "\u70B9\u51FB\u9AD8\u4EAE\u6216\u6279\u6CE8\u5B9A\u4F4D",
  "review.annotationsInlineHint": "\u68C0\u67E5\u547D\u4EE4\u539F\u6587\u4E0E\u8F6F\u6362\u884C",
  "review.pagerAria": "\u6279\u6CE8\u7FFB\u9875"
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
  "error.unknown": "unknown error",
  "review.eyebrow": "COMMAND REVIEW",
  "review.title": "Read the command before deciding",
  "review.commandHeading": "Main agent wants to run",
  "review.lines": "{count} lines",
  "review.annotations": "Reviewer annotations",
  "review.annotationsCount": "{count} annotations",
  "review.sortedByPosition": "In command order",
  "review.annotating": "Reviewer agent is locating the issues",
  "review.annotationsFailed": "Annotations are unavailable; the review reason and original command are still shown.",
  "review.annotationsEmpty": "The reviewer agent did not single out a specific fragment. See the overall review reason.",
  "review.annotationsSkipped": "Command annotations are disabled.",
  "review.focus": "Focus issues",
  "review.showAll": "Show all",
  "review.raw": "Original command",
  "review.formatted": "Formatted view",
  "review.expand": "Expand inspector",
  "review.expandInline": "Full-screen inspect",
  "review.exitFullscreen": "Exit full screen",
  "review.collapseWindow": "Restore card",
  "review.explainSeparators": "Explain separators",
  "review.copy": "Copy original command",
  "review.copied": "Original command copied",
  "review.copyFailed": "Copy failed; check clipboard permission",
  "review.clickToLocate": "Click to locate \u2192",
  "review.prev": "Previous annotation",
  "review.next": "Next annotation",
  "review.annotationPin": "Locate annotation {index}",
  "review.foldLines": "{count} lines folded",
  "review.inspectorAria": "Command inspector",
  "review.focusTitle": "Show only original lines with annotations",
  "review.rawTitle": "Show or leave the original command view",
  "review.expandTitle": "Expand the whole card into a floating inspector window",
  "review.forwardAnnotations": "Forward the reviewer reason and {count} annotations",
  "review.forwardForcedAnnotations": "The reviewer reason and {count} annotations will be forwarded",
  "review.forwardAnnotationsLazy": "Forward the reviewer reason and annotations",
  "review.forwardForcedAnnotationsLazy": "The reviewer reason and annotations will be forwarded",
  "review.opAria": "Explain {token}",
  "review.op.semicolon": "; separates two commands",
  "review.op.and": "&& runs the next command only if the previous succeeds",
  "review.op.or": "|| runs the next command only if the previous fails",
  "review.op.pipe": "| pipes the previous output into the next command",
  "review.op.amp": "& runs the previous command in the background",
  "review.op.pipeAnd": "|& pipes stdout and stderr into the next command",
  "review.privacy": "The reviewer reason, annotation request, and translations are sent to the current model provider.",
  "review.noteLabel": "Additional note (optional; forwarded with the rejected call)",
  "review.clickToLocateHint": "Click a highlight or annotation to locate",
  "review.annotationsInlineHint": "Inspect the original command with lossless soft wrapping",
  "review.pagerAria": "Annotation navigation"
};

// src/client/panel.tsx
var import_react3 = require("react");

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

// src/client/command-review-card.tsx
var import_react2 = require("react");
var import_react_dom = require("react-dom");

// src/client/shell.ts
var CONNECTORS = /* @__PURE__ */ new Set(["&&", "||", "|", "|&", ";", "&"]);
var OPERATORS = ["<<<", "<<-", "&>>", "&&", "||", "|&", ";;", ">>", "<<", "<>", ">&", "<&", ">|", "&>", ";", "|", "&", "<", ">", "(", ")"];
function isInlineWhitespace(char) {
  return char === " " || char === "	";
}
function splitPhysicalLines(command) {
  const lines = [];
  const pattern = /\r\n|\n|\r/g;
  let cursor = 0;
  let index = 0;
  for (; ; ) {
    pattern.lastIndex = cursor;
    const match = pattern.exec(command);
    const end = match === null ? command.length : match.index;
    lines.push({ index, text: command.slice(cursor, end), start: cursor, end });
    index += 1;
    if (match === null) break;
    cursor = match.index + match[0].length;
  }
  return lines;
}
function readQuoted(text, start, quote) {
  let index = start + 1;
  while (index < text.length) {
    const char = text.charAt(index);
    if (quote === '"' && char === "\\") {
      index += Math.min(2, text.length - index);
      continue;
    }
    index += 1;
    if (char === quote) return { end: index, closed: true };
  }
  return { end: text.length, closed: false };
}
function unquoteDelimiter(raw) {
  let value = raw;
  if (value.length >= 2) {
    const first = value.charAt(0);
    const last = value.charAt(value.length - 1);
    if ((first === "'" || first === '"') && last === first) value = value.slice(1, -1);
  }
  return value.replace(/\\(.)/gs, "$1");
}
function tokenizeShell(command) {
  const state = { quote: "none", heredocs: [] };
  const result = [];
  for (const physical of splitPhysicalLines(command)) {
    const text = physical.text;
    const tokens = [];
    if (state.heredocs.length > 0) {
      const current2 = state.heredocs[0];
      const check = current2.stripTabs ? text.replace(/^\t+/u, "") : text;
      if (check === current2.delimiter) {
        state.heredocs.shift();
        tokens.push({ start: 0, end: text.length, kind: "string" });
        result.push({ ...physical, tokens, kind: "heredoc-delimiter" });
      } else {
        tokens.push({ start: 0, end: text.length, kind: "heredoc" });
        result.push({ ...physical, tokens, kind: "heredoc" });
      }
      continue;
    }
    const push = (start, end, kind) => {
      if (end > start) tokens.push({ start, end, kind });
    };
    let index = 0;
    while (index < text.length) {
      if (state.quote !== "none") {
        const end2 = readQuoted(text, index - 1, state.quote === "single" ? "'" : '"');
        const start = index;
        index = end2.end;
        const closes = end2.closed;
        push(start, index, "string");
        if (closes) state.quote = "none";
        continue;
      }
      const char = text.charAt(index);
      if (isInlineWhitespace(char)) {
        let end2 = index + 1;
        while (end2 < text.length && isInlineWhitespace(text.charAt(end2))) end2 += 1;
        push(index, end2, "whitespace");
        index = end2;
        continue;
      }
      const previousChar = index === 0 ? " " : text.charAt(index - 1);
      const commentStart = index === 0 || isInlineWhitespace(previousChar) || ";|&()<>".includes(previousChar);
      if (char === "#" && commentStart) {
        push(index, text.length, "comment");
        index = text.length;
        continue;
      }
      if (char === "'" || char === '"') {
        const start = index;
        const quote = char === "'" ? "single" : "double";
        const quoteChar = char === "'" ? "'" : '"';
        const scanned = readQuoted(text, index, quoteChar);
        index = scanned.end;
        push(start, index, "string");
        if (!scanned.closed) state.quote = quote;
        continue;
      }
      if (char === "\\") {
        const start = index;
        index += Math.min(2, text.length - index);
        push(start, index, "operator");
        continue;
      }
      let operator;
      for (const candidate of OPERATORS) {
        if (text.startsWith(candidate, index)) {
          operator = candidate;
          break;
        }
      }
      if (operator !== void 0) {
        push(index, index + operator.length, "operator");
        index += operator.length;
        if (operator === "<<" || operator === "<<-") {
          let delimiterStart = index;
          while (delimiterStart < text.length && isInlineWhitespace(text.charAt(delimiterStart))) delimiterStart += 1;
          if (delimiterStart > index) {
            push(index, delimiterStart, "whitespace");
            index = delimiterStart;
          }
          let delimiterEnd = index;
          while (delimiterEnd < text.length && !isInlineWhitespace(text.charAt(delimiterEnd))) {
            const delimiterChar = text.charAt(delimiterEnd);
            if (delimiterChar === "'" || delimiterChar === '"') {
              const scanned = readQuoted(text, delimiterEnd, delimiterChar);
              delimiterEnd = scanned.end;
            } else if (delimiterChar === "\\") {
              delimiterEnd += Math.min(2, text.length - delimiterEnd);
            } else {
              delimiterEnd += 1;
            }
          }
          if (delimiterEnd > index) {
            const raw = text.slice(index, delimiterEnd);
            push(index, delimiterEnd, "string");
            const delimiter = unquoteDelimiter(raw);
            if (delimiter !== "") state.heredocs.push({ delimiter, stripTabs: operator === "<<-" });
            index = delimiterEnd;
          }
        }
        continue;
      }
      if (char === "$" && index + 1 < text.length) {
        const next = text.charAt(index + 1);
        if (next === "{") {
          const start = index;
          const close = text.indexOf("}", index + 2);
          index = close < 0 ? text.length : close + 1;
          push(start, index, "variable");
          continue;
        }
        if (/[A-Za-z_]/u.test(next)) {
          const start = index;
          let end2 = index + 2;
          while (end2 < text.length && /[A-Za-z0-9_]/u.test(text.charAt(end2))) end2 += 1;
          index = end2;
          push(start, index, "variable");
          continue;
        }
      }
      let end = index + 1;
      while (end < text.length) {
        const current2 = text.charAt(end);
        if (isInlineWhitespace(current2) || current2 === "'" || current2 === '"' || current2 === "\\" || current2 === "$" || current2 === "(" || current2 === ")") break;
        if (OPERATORS.some((candidate) => text.startsWith(candidate, end))) break;
        end += 1;
      }
      push(index, end, "word");
      index = end;
    }
    result.push({ ...physical, tokens: classifyTokens(text, tokens), kind: "code" });
  }
  return result;
}
function classifyTokens(text, tokens) {
  let atCommandStart = true;
  return tokens.map((token) => {
    if (token.kind === "whitespace" || token.kind === "comment") return token;
    if (token.kind === "operator") {
      const value = text.slice(token.start, token.end);
      if (value === "&&" || value === "||" || value === "|" || value === "|&" || value === ";" || value === "&" || value === "(") {
        atCommandStart = true;
      }
      return token;
    }
    if (token.kind === "string" || token.kind === "variable") {
      if (atCommandStart) atCommandStart = false;
      return token;
    }
    if (token.kind === "word") {
      const value = text.slice(token.start, token.end);
      let kind = "plain";
      if (value.startsWith("-")) kind = "option";
      else if (atCommandStart) kind = "command";
      if (kind === "command") atCommandStart = false;
      return { ...token, kind };
    }
    return token;
  });
}
function isConnector(value) {
  return CONNECTORS.has(value);
}
function isConnectorToken(text, token) {
  if (token.kind !== "operator") return false;
  const value = text.slice(token.start, token.end);
  return isConnector(value) || value === "\\";
}
var segmenter = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(void 0, { granularity: "grapheme" }) : void 0;
function graphemeRanges(text) {
  const ranges = [];
  if (segmenter !== void 0) {
    for (const segment of segmenter.segment(text)) ranges.push({ start: segment.index, end: segment.index + segment.segment.length });
    return ranges;
  }
  let offset = 0;
  for (const character of Array.from(text)) {
    ranges.push({ start: offset, end: offset + character.length });
    offset += character.length;
  }
  return ranges;
}
function splitRange(graphemes, text, start, end, maxWidth, measure) {
  const rows = [];
  let rowStart = -1;
  let rowEnd = -1;
  let width = 0;
  for (const grapheme of graphemes) {
    if (grapheme.end <= start || grapheme.start >= end) continue;
    const clippedStart = Math.max(start, grapheme.start);
    const clippedEnd = Math.min(end, grapheme.end);
    if (clippedEnd <= clippedStart) continue;
    const piece = text.slice(clippedStart, clippedEnd);
    const pieceWidth = measure(piece);
    if (rowStart >= 0 && width + pieceWidth > maxWidth + 0.01) {
      rows.push({ start: rowStart, end: rowEnd });
      rowStart = -1;
      width = 0;
    }
    if (rowStart < 0) rowStart = clippedStart;
    rowEnd = clippedEnd;
    width += pieceWidth;
  }
  if (rowStart >= 0) rows.push({ start: rowStart, end: rowEnd });
  return rows.length > 0 ? rows : [{ start, end }];
}
function buildUnits(text, tokens) {
  const units = [];
  let current2 = [];
  let hasNonWhitespace = false;
  let previousNonWhitespace = null;
  let whitespaceSince = false;
  const flush = () => {
    if (current2.length === 0) return;
    const first = current2[0];
    const last = current2[current2.length - 1];
    units.push({ start: first.start, end: last.end, tokens: current2 });
    current2 = [];
    hasNonWhitespace = false;
    previousNonWhitespace = null;
    whitespaceSince = false;
  };
  for (const token of tokens) {
    if (token.kind === "whitespace") {
      current2.push(token);
      whitespaceSince = true;
      continue;
    }
    const connector = isConnectorToken(text, token);
    const breakBefore = hasNonWhitespace && !connector && (previousNonWhitespace !== null && isConnectorToken(text, previousNonWhitespace) || whitespaceSince);
    if (breakBefore) flush();
    current2.push(token);
    hasNonWhitespace = true;
    previousNonWhitespace = token;
    whitespaceSince = false;
  }
  flush();
  return units;
}
function wrapShellLine(line, maxWidth, measure) {
  const text = line.text;
  if (text === "") return [{ start: 0, end: 0 }];
  if (!(maxWidth > 0)) return [{ start: 0, end: text.length }];
  const graphemes = graphemeRanges(text);
  let tokens = line.tokens;
  let cursor = 0;
  let covered = true;
  for (const token of tokens) {
    if (token.start > cursor) {
      covered = false;
      break;
    }
    cursor = Math.max(cursor, token.end);
  }
  if (cursor < text.length) covered = false;
  if (!covered || tokens.length === 0) {
    tokens = [{ start: 0, end: text.length, kind: line.kind === "heredoc" ? "heredoc" : "plain" }];
  }
  const units = buildUnits(text, tokens);
  const rows = [];
  let rowStart = -1;
  let rowEnd = -1;
  let rowWidth = 0;
  const flushRow = () => {
    if (rowStart >= 0) rows.push({ start: rowStart, end: rowEnd });
    rowStart = -1;
    rowEnd = -1;
    rowWidth = 0;
  };
  const appendToRow = (start, end, width) => {
    if (rowStart < 0) rowStart = start;
    rowEnd = end;
    rowWidth += width;
  };
  for (const unit of units) {
    const unitText = text.slice(unit.start, unit.end);
    const unitWidth = measure(unitText);
    if (unitWidth <= maxWidth + 0.01) {
      if (rowStart >= 0 && rowWidth + unitWidth > maxWidth + 0.01) flushRow();
      appendToRow(unit.start, unit.end, unitWidth);
      continue;
    }
    flushRow();
    let suffixStart = unit.end;
    for (let index = unit.tokens.length - 1; index >= 0; index -= 1) {
      const token = unit.tokens[index];
      if (token.kind === "whitespace") continue;
      if (isConnectorToken(text, token)) suffixStart = token.start;
      break;
    }
    const suffix = suffixStart < unit.end ? text.slice(suffixStart, unit.end) : "";
    const suffixWidth = suffix === "" ? 0 : measure(suffix);
    const reserve = suffix !== "" && suffixWidth < maxWidth ? suffixWidth : 0;
    if (reserve > 0 && suffixStart > unit.start) {
      const prefixLimit = Math.max(1, maxWidth - reserve);
      const prefixRows = splitRange(graphemes, text, unit.start, suffixStart, prefixLimit, measure);
      prefixRows.forEach((row, rowIndex) => {
        appendToRow(row.start, row.end, measure(text.slice(row.start, row.end)));
        if (rowIndex === prefixRows.length - 1) appendToRow(suffixStart, unit.end, suffixWidth);
        else flushRow();
      });
      continue;
    }
    const parts = splitRange(graphemes, text, unit.start, unit.end, maxWidth, measure);
    parts.forEach((row, rowIndex) => {
      appendToRow(row.start, row.end, measure(text.slice(row.start, row.end)));
      if (rowIndex < parts.length - 1) flushRow();
    });
  }
  flushRow();
  return rows.length > 0 ? rows : [{ start: 0, end: text.length }];
}
function layoutShell(command, maxWidth, measure) {
  return tokenizeShell(command).map((line) => ({
    ...line,
    rows: wrapShellLine(line, maxWidth, measure)
  }));
}

// src/shared/annotations.ts
function lineNumberAtOffset(command, offset) {
  const upto = Math.max(1, Math.min(command.length, offset));
  let line = 1;
  for (let index = 0; index < upto; index += 1) {
    if (command.charCodeAt(index) === 10) line += 1;
  }
  return line;
}

// src/client/command-review-card.tsx
var import_jsx_runtime2 = require("react/jsx-runtime");
var useClientLayoutEffect = typeof window === "undefined" ? import_react2.useEffect : import_react2.useLayoutEffect;
var EMPTY_ANNOTATIONS = [];
var REASON_LINE_LIMIT = 2;
var FALLBACK_WIDTH = 560;
var CODE_GUTTER_WIDTH = 44;
var CODE_RIGHT_PADDING = 10;
var CODE_PIN_RESERVE = 28;
var CODE_SAFETY = 8;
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
function tokenClassName(kind) {
  switch (kind) {
    case "command":
      return "arf-tok arf-tok-cmd";
    case "option":
      return "arf-tok arf-tok-opt";
    case "string":
    case "heredoc":
      return "arf-tok arf-tok-str";
    case "operator":
      return "arf-tok arf-tok-op";
    case "variable":
      return "arf-tok arf-tok-var";
    case "comment":
      return "arf-tok arf-tok-comment";
    default:
      return "arf-tok";
  }
}
function renderInlineCode(text) {
  const pieces = text.split(/(`[^`\n]+`)/g);
  return pieces.map((piece, index) => {
    if (piece.length >= 2 && piece.startsWith("`") && piece.endsWith("`")) {
      return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { children: piece.slice(1, -1) }, index);
    }
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: piece }, index);
  });
}
function fallbackMeasure(value) {
  return Array.from(value).length * 7.8;
}
function layoutSignature(lines) {
  return lines.map((line) => `${line.text.length}/${line.rows.map((row) => `${row.start}-${row.end}`).join(",")}`).join("|");
}
function useShellLayout(command, viewport, expanded) {
  const [layout, setLayout] = (0, import_react2.useState)(() => layoutShell(command, FALLBACK_WIDTH, fallbackMeasure));
  const signature = (0, import_react2.useRef)("");
  useClientLayoutEffect(() => {
    const element = viewport.current;
    if (element === null) return;
    const compute = () => {
      const measured = element.clientWidth > 0 ? element.clientWidth : FALLBACK_WIDTH;
      const maxContent = Math.max(
        96,
        measured - CODE_GUTTER_WIDTH - CODE_RIGHT_PADDING - CODE_PIN_RESERVE - CODE_SAFETY
      );
      let measure = fallbackMeasure;
      if (element.clientWidth > 0) {
        try {
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d");
          if (context !== null) {
            const style = window.getComputedStyle(element);
            context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
            const cache = /* @__PURE__ */ new Map();
            measure = (value) => {
              const known = cache.get(value);
              if (known !== void 0) return known;
              const width = context.measureText(value).width;
              cache.set(value, width);
              return width;
            };
          }
        } catch {
          measure = fallbackMeasure;
        }
      }
      const next = layoutShell(command, maxContent, measure);
      const nextSignature = layoutSignature(next);
      if (nextSignature !== signature.current) {
        signature.current = nextSignature;
        setLayout(next);
      }
    };
    compute();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", compute);
      return () => {
        window.removeEventListener("resize", compute);
      };
    }
    const observer = new ResizeObserver(compute);
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, [command, expanded, viewport]);
  return layout;
}
function rowPieces(line, row, annotations) {
  if (row.end <= row.start) return [];
  const cuts = /* @__PURE__ */ new Set([row.start, row.end]);
  for (const token of line.tokens) {
    const start = Math.max(row.start, token.start);
    const end = Math.min(row.end, token.end);
    if (end > start) {
      cuts.add(start);
      cuts.add(end);
    }
  }
  for (const annotation of annotations) {
    const start = annotation.start - line.start;
    const end = annotation.end - line.start;
    const overlapStart = Math.max(row.start, start);
    const overlapEnd = Math.min(row.end, end);
    if (overlapEnd <= overlapStart) continue;
    cuts.add(overlapStart);
    cuts.add(overlapEnd);
  }
  const sorted = [...cuts].sort((left, right) => left - right);
  const pieces = [];
  for (let index = 0; index + 1 < sorted.length; index += 1) {
    const start = sorted[index];
    const end = sorted[index + 1];
    if (end <= start) continue;
    let kind = "plain";
    for (const token of line.tokens) {
      if (start >= token.start && start < token.end) {
        kind = token.kind;
        break;
      }
    }
    let note;
    for (let annotationIndex = 0; annotationIndex < annotations.length; annotationIndex += 1) {
      const annotation = annotations[annotationIndex];
      if (annotation.start <= line.start + start && line.start + end <= annotation.end) {
        note = annotationIndex;
        break;
      }
    }
    const previous = pieces[pieces.length - 1];
    if (previous !== void 0 && previous.end === start && previous.kind === kind && previous.note === note) {
      pieces[pieces.length - 1] = { ...previous, end };
    } else {
      pieces.push({ start, end, kind, note });
    }
  }
  return pieces;
}
function lineHasAnnotation(line, annotations) {
  if (line.end === line.start) return false;
  return annotations.some((annotation) => annotation.start < line.end && annotation.end > line.start);
}
function FocusIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className: "arf-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 9V6a2 2 0 0 1 2-2h3" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M20 9V6a2 2 0 0 0-2-2h-3" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M4 15v3a2 2 0 0 0 2 2h3" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M20 15v3a2 2 0 0 1-2 2h-3" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "12", r: "2.2" })
  ] });
}
function RawIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className: "arf-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m8 8-4 4 4 4" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m16 8 4 4-4 4" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "m13.5 5-3 14" })
  ] });
}
function CopyIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className: "arf-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("rect", { x: "9", y: "9", width: "11", height: "11", rx: "2" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" })
  ] });
}
function ChatIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className: "arf-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M21 11.5a8.4 8.4 0 0 1-8.5 8.4 9 9 0 0 1-3.5-.7L4 21l1.5-4.3a8 8 0 0 1-1-4A8.4 8.4 0 0 1 12.5 4 8.4 8.4 0 0 1 21 11.5Z" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M8.5 11.5h.01" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12.5 11.5h.01" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M16.5 11.5h.01" })
  ] });
}
function VerdictIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className: "arf-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M9.5 8.5a3.3 3.3 0 0 1 5.5 2.4c0 2.1-2 2.5-3 3.5" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 18.5h.01" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 3 4.5 6v5.6c0 4.5 3.1 8.1 7.5 9.4 4.4-1.3 7.5-4.9 7.5-9.4V6L12 3Z" })
  ] });
}
function CountIcon() {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("svg", { className: "arf-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { cx: "12", cy: "12", r: "9" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 8v5" }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: "M12 16h.01" })
  ] });
}
function ChevronIcon({ direction }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className: "arf-icon", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { d: direction === "up" ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6" }) });
}
function ShortcutHint({ hint }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-shortcut", "aria-hidden": "true", children: hint.keys.map((key, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("kbd", { className: key === "+" ? "arf-shortcut-separator" : void 0, children: key }, index)) });
}
function CommandReviewCard(props) {
  const { approval, review } = props.matched;
  const { config, t } = props;
  const annotationEnabled = config.annotate !== false;
  const [busy, setBusy] = (0, import_react2.useState)(null);
  const [note, setNote] = (0, import_react2.useState)("");
  const [forward, setForward] = (0, import_react2.useState)(() => initialForward(config));
  const [error, setError] = (0, import_react2.useState)(null);
  const [translation, setTranslation] = (0, import_react2.useState)({ status: "idle" });
  const [showOriginalText, setShowOriginalText] = (0, import_react2.useState)(false);
  const [reasonExpanded, setReasonExpanded] = (0, import_react2.useState)(false);
  const [reasonOverflow, setReasonOverflow] = (0, import_react2.useState)(false);
  const [annotationsState, setAnnotationsState] = (0, import_react2.useState)(() => annotationEnabled ? { status: "idle" } : { status: "skipped" });
  const [pinned, setPinned] = (0, import_react2.useState)(0);
  const [hover, setHover] = (0, import_react2.useState)(null);
  const [focusMode, setFocusMode] = (0, import_react2.useState)(false);
  const [rawMode, setRawMode] = (0, import_react2.useState)(false);
  const [expanded, setExpanded] = (0, import_react2.useState)(false);
  const [explainOperators, setExplainOperators] = (0, import_react2.useState)(false);
  const [operatorHint, setOperatorHint] = (0, import_react2.useState)(null);
  const [overlayRect, setOverlayRect] = (0, import_react2.useState)(null);
  const [link, setLink] = (0, import_react2.useState)(null);
  const [aborted, setAborted] = (0, import_react2.useState)(approval.signal?.aborted === true);
  const [settled, setSettled] = (0, import_react2.useState)(!approval.answerable);
  const root = (0, import_react2.useRef)(null);
  const inspectorRef = (0, import_react2.useRef)(null);
  const stageRef = (0, import_react2.useRef)(null);
  const viewportRef = (0, import_react2.useRef)(null);
  const reasonMeter = (0, import_react2.useRef)(null);
  const reasonId = (0, import_react2.useId)();
  const composing = (0, import_react2.useRef)(false);
  const compositionEnded = (0, import_react2.useRef)(false);
  const updateLinkRef = (0, import_react2.useRef)(() => {
  });
  const annotationId = (0, import_react2.useId)();
  const prefersReducedMotion = typeof window !== "undefined" && typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)").matches : true;
  const layout = useShellLayout(props.command, viewportRef, expanded);
  const annotationList = annotationsState.status === "ok" ? annotationsState.annotations : EMPTY_ANNOTATIONS;
  const annotationCount = annotationList.length;
  const pinnedIndex = annotationCount === 0 ? 0 : Math.min(pinned, annotationCount - 1);
  const canForward = forwardVisible(config, props.matched);
  const forced = forwardForced(config);
  const noteVisible = config.noteEnabled;
  const noteTooLong = note.length > config.noteMaxChars;
  const editable = busy === null && !aborted && !settled && approval.answerable;
  const annotating = annotationsState.status === "loading" || annotationsState.status === "idle";
  const lineCount = layout.length;
  useClientLayoutEffect(() => {
    const element = root.current;
    if (element === null) return;
    const scrollport = element.closest("[data-conversation-scroll]");
    if (scrollport === null) return;
    const update = () => {
      const height = scrollport.clientHeight > 0 ? scrollport.clientHeight : scrollport.getBoundingClientRect().height;
      if (height <= 0) return;
      element.style.setProperty("--arf-footprint-max", `${Math.floor(height * 0.5)}px`);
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
  (0, import_react2.useEffect)(() => {
    setPinned(0);
    setHover(null);
    setFocusMode(false);
    setRawMode(false);
    setExpanded(false);
  }, [approval.key]);
  const reviewerReason = review?.reason;
  const translationEnabled = config.translate && config.translationProvider !== "off";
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
      config.translationTimeoutMs + 2e3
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
    config.translationTimeoutMs,
    props.getLocale
  ]);
  (0, import_react2.useEffect)(() => {
    if (!annotationEnabled) {
      setAnnotationsState({ status: "skipped" });
      return;
    }
    if (!expanded) {
      setAnnotationsState({ status: "idle" });
      setPinned(0);
      setHover(null);
      return;
    }
    let cancelled = false;
    setAnnotationsState({ status: "loading" });
    void fetchAnnotations(
      approval.sessionId,
      approval.callId ?? "",
      props.getLocale(),
      config.annotationTimeoutMs + 2e3
    ).then((view) => {
      if (cancelled) return;
      if (view === void 0) {
        setAnnotationsState({ status: "failed" });
        return;
      }
      setAnnotationsState(view.status === "ok" ? { status: "ok", annotations: view.annotations } : { status: view.status });
      setPinned(0);
      setHover(null);
    }).catch(() => {
      if (!cancelled) setAnnotationsState({ status: "failed" });
    });
    return () => {
      cancelled = true;
    };
  }, [
    approval.key,
    approval.sessionId,
    approval.callId,
    annotationEnabled,
    expanded,
    props.command,
    reviewerReason,
    config.annotationTimeoutMs,
    props.getLocale
  ]);
  const original = reviewerReason;
  const translated = translation.status === "ok" && translation.text.trim() !== "" ? translation.text : void 0;
  const showingOriginal = showOriginalText || translated === void 0;
  const plainReason = approval.displayReason !== void 0 ? props.resolveReason(approval.displayReason) : approval.reason;
  const displayedReason = review === null ? plainReason ?? t("reviewerMissing") : original !== void 0 && original !== "" ? showingOriginal ? original : translated ?? original : t("reviewerMissing");
  useClientLayoutEffect(() => {
    setReasonExpanded(expanded);
  }, [displayedReason, approval.key, expanded]);
  useClientLayoutEffect(() => {
    if (!expanded || typeof window === "undefined") {
      setOverlayRect(null);
      return;
    }
    const update = () => {
      const scrollport = root.current?.closest("[data-conversation-scroll]");
      const container2 = scrollport?.parentElement;
      if (container2 === null || container2 === void 0) {
        setOverlayRect(null);
        return;
      }
      const rect = container2.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) {
        setOverlayRect(null);
        return;
      }
      setOverlayRect({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });
    };
    update();
    window.addEventListener("resize", update);
    if (typeof ResizeObserver === "undefined") return () => {
      window.removeEventListener("resize", update);
    };
    const observer = new ResizeObserver(update);
    const container = root.current?.closest("[data-conversation-scroll]")?.parentElement;
    if (container !== null && container !== void 0) observer.observe(container);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [expanded]);
  useClientLayoutEffect(() => {
    const meter = reasonMeter.current;
    if (meter === null) return;
    const measure = () => {
      const computed = window.getComputedStyle(meter);
      const lineHeight = resolveLineHeight(computed.lineHeight, computed.fontSize);
      const rectHeight = meter.getBoundingClientRect().height;
      const renderedHeight = rectHeight > 0 ? rectHeight : meter.offsetHeight;
      const overflowing = exceedsLineLimit(renderedHeight, lineHeight, REASON_LINE_LIMIT);
      setReasonOverflow(overflowing);
      if (!overflowing) setReasonExpanded(false);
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
  }, [displayedReason, approval.key, expanded]);
  const allow = async () => {
    if (!editable) return;
    setBusy("allow");
    setError(null);
    try {
      await approval.answer("allowed-once");
      setSettled(true);
      setExpanded(false);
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
        showFeedbackToast(t("feedbackSent"));
        if (approval.callId !== void 0) watchDelivery(approval.sessionId, approval.callId, t);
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
    const action = event.key === "Enter" ? approvalShortcutAction({ meta: event.metaKey, control: event.ctrlKey, alt: event.altKey, shift: event.shiftKey }) : null;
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
  function collapseWindow() {
    setExpanded(false);
    if (typeof document === "undefined") return;
    requestAnimationFrame(() => {
      document.querySelector("[data-arf-expand]")?.focus();
    });
  }
  (0, import_react2.useEffect)(() => {
    if (!expanded || typeof document === "undefined" || typeof window === "undefined") return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event) => {
      if (event.key !== "Escape") return;
      const target = event.target instanceof Element ? event.target : null;
      if (target !== null && target.closest('textarea, input, select, [contenteditable="true"], [contenteditable=""]') !== null) return;
      event.preventDefault();
      event.stopPropagation();
      collapseWindow();
    };
    window.addEventListener("keydown", onKey, true);
    const frame = requestAnimationFrame(() => {
      document.querySelector("[data-arf-overlay] .arf-body")?.focus({ preventScroll: true });
    });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = previousOverflow;
    };
  }, [expanded]);
  function scrollToAnnotation(index, behavior = "smooth") {
    if (typeof window === "undefined") return;
    const viewportElement = viewportRef.current;
    const host = inspectorRef.current;
    if (viewportElement === null || host === null) return;
    const pin = host.querySelector(`[data-arf-pin="${index}"]`);
    if (pin === null) return;
    const viewportRect = viewportElement.getBoundingClientRect();
    const pinRect = pin.getBoundingClientRect();
    const top = viewportElement.scrollTop + (pinRect.top - viewportRect.top) - viewportElement.clientHeight / 2 + pinRect.height / 2;
    const targetTop = Math.max(0, top);
    if (typeof viewportElement.scrollTo === "function") {
      viewportElement.scrollTo({ top: targetTop, behavior: prefersReducedMotion ? "auto" : behavior });
    } else {
      viewportElement.scrollTop = targetTop;
    }
  }
  function selectAnnotation(index, options = {}) {
    if (annotationCount === 0) return;
    const target = (index + annotationCount) % annotationCount;
    setPinned(target);
    setHover(null);
    if (options.scroll === false) return;
    if (rawMode) {
      setRawMode(false);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          scrollToAnnotation(target, options.behavior);
        });
      });
      return;
    }
    scrollToAnnotation(target, options.behavior);
  }
  function enterAnnotation(index) {
    setHover(index);
  }
  function leaveAnnotation(index) {
    setHover((current2) => current2 === index ? null : current2);
  }
  const pinsByEnd = /* @__PURE__ */ new Map();
  annotationList.forEach((annotation, index) => {
    const bucket = pinsByEnd.get(annotation.end);
    if (bucket === void 0) pinsByEnd.set(annotation.end, [index]);
    else bucket.push(index);
  });
  const updateLink = () => {
    if (annotationCount === 0 || rawMode || !annotationEnabled) {
      setLink((previous) => previous === null ? previous : null);
      return;
    }
    const host = inspectorRef.current;
    const stageElement = stageRef.current;
    const viewportElement = viewportRef.current;
    if (host === null || stageElement === null || viewportElement === null) {
      setLink((previous) => previous === null ? previous : null);
      return;
    }
    const pin = host.querySelector(`[data-arf-pin="${pinnedIndex}"]`);
    const noteCard = host.querySelector(`[data-arf-note-card="${pinnedIndex}"]`);
    if (pin === null || noteCard === null) {
      setLink((previous) => previous === null ? previous : null);
      return;
    }
    const hostRect = host.getBoundingClientRect();
    const stageRect = stageElement.getBoundingClientRect();
    const viewRect = viewportElement.getBoundingClientRect();
    const pinRect = pin.getBoundingClientRect();
    const noteRect = noteCard.getBoundingClientRect();
    if (pinRect.bottom < viewRect.top || pinRect.top > viewRect.bottom || noteRect.top > hostRect.bottom || noteRect.bottom < hostRect.top) {
      setLink((previous) => previous === null ? previous : null);
      return;
    }
    const startX = stageRect.right - hostRect.left - 1;
    const startY = Math.max(viewRect.top + 4, Math.min(viewRect.bottom - 4, pinRect.top + pinRect.height / 2)) - hostRect.top;
    const endX = noteRect.left - hostRect.left + 1;
    const endY = noteRect.top - hostRect.top + 26;
    const bend = Math.max(18, (endX - startX) * 0.46);
    const d = `M ${startX} ${startY} C ${startX + bend} ${startY}, ${endX - bend} ${endY}, ${endX} ${endY}`;
    setLink((previous) => previous !== null && previous.d === d ? previous : { d, x1: startX, y1: startY, x2: endX, y2: endY });
  };
  updateLinkRef.current = updateLink;
  (0, import_react2.useEffect)(() => {
    if (typeof requestAnimationFrame === "undefined") {
      updateLinkRef.current();
      return;
    }
    const frame = requestAnimationFrame(() => {
      updateLinkRef.current();
    });
    return () => {
      cancelAnimationFrame(frame);
    };
  });
  (0, import_react2.useEffect)(() => {
    const host = inspectorRef.current;
    const viewportElement = viewportRef.current;
    if (host === null || viewportElement === null) return;
    const update = () => {
      updateLinkRef.current();
    };
    viewportElement.addEventListener("scroll", update, { passive: true });
    host.addEventListener("transitionend", update);
    let observer;
    if (typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(update);
      observer.observe(host);
      observer.observe(viewportElement);
    } else {
      window.addEventListener("resize", update);
    }
    return () => {
      viewportElement.removeEventListener("scroll", update);
      host.removeEventListener("transitionend", update);
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [expanded, annotationEnabled, rawMode]);
  const allowHint = approvalShortcutHint("allow");
  const rejectHint = approvalShortcutHint("reject");
  const rejectLabel = busy === "reject" ? t("submitting") : sendsWithNote ? t("rejectWithNote") : t("reject");
  const privacyNotice = review !== null && translationEnabled && translation.status !== "skipped" ? t("review.privacy") : void 0;
  const operatorHintText = (token) => {
    switch (token) {
      case ";":
        return t("review.op.semicolon");
      case "&&":
        return t("review.op.and");
      case "||":
        return t("review.op.or");
      case "|":
        return t("review.op.pipe");
      case "&":
        return t("review.op.amp");
      case "|&":
        return t("review.op.pipeAnd");
      default:
        return void 0;
    }
  };
  const showOperatorHint = (token, element) => {
    const text = operatorHintText(token);
    if (text === void 0 || typeof window === "undefined") return;
    const rect = element.getBoundingClientRect();
    const width = 246;
    const left = Math.min(Math.max(8, rect.left + rect.width / 2 - width / 2), Math.max(8, window.innerWidth - width - 8));
    const below = rect.top < 96;
    setOperatorHint({ text, left, top: below ? rect.bottom + 8 : rect.top - 8, below });
  };
  const renderPins = (pins) => {
    if (pins === void 0 || pins.length === 0) return null;
    return pins.map((index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "button",
      {
        type: "button",
        className: "arf-pin",
        "data-arf-pin": index,
        "aria-label": t("review.annotationPin", { index: String(index + 1) }),
        "aria-pressed": pinnedIndex === index,
        onMouseEnter: () => {
          enterAnnotation(index);
        },
        onMouseLeave: () => {
          leaveAnnotation(index);
        },
        onFocus: () => {
          enterAnnotation(index);
        },
        onBlur: () => {
          leaveAnnotation(index);
        },
        onClick: (event) => {
          event.stopPropagation();
          selectAnnotation(index);
        },
        children: index + 1
      },
      `pin-${index}`
    ));
  };
  const renderCodeRow = (line, row, rowIndex) => {
    const pieces = rowPieces(line, row, annotationList);
    const nodes = [];
    let runNote;
    let runPieces = [];
    const flushRun = () => {
      if (runPieces.length === 0) return;
      const endOffset = runPieces[runPieces.length - 1].end;
      const pins = pinsByEnd.get(line.start + endOffset);
      const spans = runPieces.map((piece, pieceIndex) => {
        const text = line.text.slice(piece.start, piece.end);
        if (explainOperators && piece.kind === "operator" && operatorHintText(text) !== void 0) {
          return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "button",
            {
              type: "button",
              className: "arf-opbtn",
              "aria-label": t("review.opAria", { token: text }),
              onMouseEnter: (event) => {
                showOperatorHint(text, event.currentTarget);
              },
              onMouseLeave: () => {
                setOperatorHint(null);
              },
              onFocus: (event) => {
                showOperatorHint(text, event.currentTarget);
              },
              onBlur: () => {
                setOperatorHint(null);
              },
              onClick: (event) => {
                event.stopPropagation();
                showOperatorHint(text, event.currentTarget);
              },
              children: text
            },
            pieceIndex
          );
        }
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: tokenClassName(piece.kind), children: text }, pieceIndex);
      });
      if (runNote === void 0) {
        nodes.push(/* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { children: [
          spans,
          renderPins(pins)
        ] }, `run-${rowIndex}-${nodes.length}`));
      } else {
        const noteIndex = runNote;
        const classes = ["arf-hit"];
        if (pinnedIndex === noteIndex) classes.push("arf-hit--pinned");
        if (hover === noteIndex) classes.push("arf-hit--hovered");
        nodes.push(
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "mark",
            {
              className: classes.join(" "),
              "data-arf-hit": noteIndex,
              style: { "--arf-order": noteIndex },
              onMouseEnter: () => {
                enterAnnotation(noteIndex);
              },
              onMouseLeave: () => {
                leaveAnnotation(noteIndex);
              },
              onClick: () => {
                selectAnnotation(noteIndex);
              },
              title: annotationList[noteIndex]?.title,
              children: [
                spans,
                renderPins(pins)
              ]
            },
            `run-${rowIndex}-${nodes.length}`
          )
        );
      }
      runPieces = [];
    };
    for (const piece of pieces) {
      if (piece.note !== runNote) {
        flushRun();
        runNote = piece.note;
      }
      runPieces.push(piece);
    }
    flushRun();
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-code-row", children: nodes }, rowIndex);
  };
  const renderLine = (line, collapsed) => {
    const annotated = lineHasAnnotation(line, annotationList);
    const classes = ["arf-code-line"];
    if (annotated) classes.push("arf-code-line--annotated");
    if (collapsed) classes.push("arf-code-line--collapsed");
    const rows = line.rows.length > 0 ? line.rows : [{ start: 0, end: 0 }];
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "div",
      {
        className: classes.join(" "),
        "data-arf-line": line.index + 1,
        "aria-hidden": collapsed ? true : void 0,
        children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-code-line-clip", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-code-line-inner", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-code-gutter", "aria-hidden": "true", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-ln", children: line.index + 1 }),
            rows.slice(1).map((_, index) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-cont", children: "\u21B3" }, index))
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-code-rows", children: rows.map((row, rowIndex) => renderCodeRow(line, row, rowIndex)) })
        ] }) })
      },
      line.index
    );
  };
  const renderedLines = [];
  let hiddenCount = 0;
  for (const line of layout) {
    const annotated = lineHasAnnotation(line, annotationList);
    const collapsed = focusMode && !annotated;
    if (focusMode && annotated && hiddenCount > 0) {
      renderedLines.push(
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-fold-row", "aria-hidden": "true", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-fold-gutter" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("review.foldLines", { count: String(hiddenCount) }) }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {})
        ] }, `fold-${line.index}`)
      );
      hiddenCount = 0;
    }
    if (collapsed) hiddenCount += 1;
    renderedLines.push(renderLine(line, collapsed));
  }
  if (focusMode && hiddenCount > 0) {
    renderedLines.push(
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-fold-row", "aria-hidden": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-fold-gutter" }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("review.foldLines", { count: String(hiddenCount) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {})
      ] }, "fold-end")
    );
  }
  const renderAnnotationsRail = () => {
    if (!annotationEnabled) return null;
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("aside", { className: "arf-rail", "aria-label": t("review.annotations"), children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-rail-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-rail-head-icon", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ChatIcon, {}) }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("review.annotations") }),
        annotationsState.status === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-rail-count", children: annotationCount }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-rail-hint", children: t("review.sortedByPosition") })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-rail-list", children: annotating ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-rail-skeleton", "aria-hidden": "true", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-skeleton-caption", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-skeleton-spinner" }),
          t("review.annotating")
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-skeleton-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {})
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-skeleton-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {})
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-skeleton-card", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {})
        ] })
      ] }) : annotationsState.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-rail-state", children: t("review.annotationsFailed") }) : annotationsState.status === "skipped" || annotationCount === 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-rail-state", children: annotationsState.status === "skipped" ? t("review.annotationsSkipped") : t("review.annotationsEmpty") }) : annotationList.map((annotation, index) => {
        const classes = ["arf-note-card"];
        if (pinnedIndex === index) classes.push("arf-note-card--pinned");
        if (hover === index) classes.push("arf-note-card--hovered");
        return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
          "button",
          {
            type: "button",
            className: classes.join(" "),
            "data-arf-note-card": index,
            style: { "--arf-order": index },
            "aria-pressed": pinnedIndex === index,
            onMouseEnter: () => {
              enterAnnotation(index);
            },
            onMouseLeave: () => {
              leaveAnnotation(index);
            },
            onFocus: () => {
              enterAnnotation(index);
            },
            onBlur: () => {
              leaveAnnotation(index);
            },
            onClick: () => {
              selectAnnotation(index);
            },
            children: [
              /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "arf-note-top", children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-note-num", children: index + 1 }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-note-kind", children: annotation.title }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-note-loc", children: `L${lineNumberAtOffset(props.command, annotation.start)}` }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-note-go", "aria-hidden": "true", children: t("review.clickToLocate") })
              ] }),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-note-body", children: renderInlineCode(annotation.note) })
            ]
          },
          `${annotation.start}-${annotation.end}-${index}`
        );
      }) })
    ] });
  };
  const renderReason = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("section", { className: "arf-verdict arf-verdict--card", "aria-label": t("reviewerReason"), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-verdict-icon", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(VerdictIcon, {}) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-verdict-main", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-verdict-head", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-verdict-label", children: t("reviewerReason") }),
        translation.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-status", children: t("translating") }) : null,
        translation.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-status", children: t("translationFailed") }) : null,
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
        ) : null,
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-verdict-actions", children: review !== null && translated !== void 0 && config.showOriginal ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "arf-verdict-toggle", onClick: () => {
          setShowOriginalText((value) => !value);
        }, children: showOriginalText ? t("hideOriginal") : t("showOriginal") }) : null })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: `arf-verdict-reason${reasonOverflow ? " arf-verdict-reason--overflow" : ""}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "div",
          {
            id: reasonId,
            ref: reasonMeter,
            className: "arf-verdict-measure",
            "aria-hidden": "true",
            children: displayedReason
          }
        ),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "div",
          {
            className: `arf-verdict-text${reasonOverflow && !reasonExpanded ? " arf-verdict-text--collapsed" : ""}${reasonExpanded ? " arf-verdict-text--expanded" : ""}`,
            "data-auto-review-feedback-reason": "",
            tabIndex: 0,
            children: displayedReason
          }
        ),
        reasonOverflow && !reasonExpanded ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-verdict-fade", "aria-hidden": "true" }) : null
      ] }),
      reasonOverflow ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
        "button",
        {
          type: "button",
          className: "arf-verdict-more",
          "aria-expanded": reasonExpanded,
          "aria-controls": reasonId,
          onClick: () => {
            setReasonExpanded((value) => !value);
          },
          children: reasonExpanded ? t("collapseReviewer") : t("expandReviewer")
        }
      ) : null
    ] })
  ] });
  const renderNote = () => noteVisible ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-note arf-note--review", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-note-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("label", { className: "arf-label", htmlFor: noteId(approval.key), children: t("review.noteLabel") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-counter", "data-over": noteTooLong, children: t("noteCounter", { count: String(note.length), max: String(config.noteMaxChars) }) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
      "textarea",
      {
        id: noteId(approval.key),
        className: "arf-textarea",
        value: note,
        placeholder: t("notePlaceholder"),
        disabled: !editable,
        rows: 3,
        onChange: (event) => {
          setNote(event.target.value);
        }
      }
    ),
    noteTooLong ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-error", role: "alert", children: t("noteTooLong", { max: String(config.noteMaxChars) }) }) : null
  ] }) : null;
  const renderProblem = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
    error !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-error", role: "alert", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: formatError(error, config, t) }),
      error.code !== "note-too-long" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "arf-btn arf-btn-ghost", disabled: !editable, onClick: () => {
          setError(null);
          void reject(true);
        }, children: t("retry") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "arf-btn arf-btn-ghost", disabled: !editable, onClick: () => {
          setError(null);
          void rejectWithoutNote();
        }, children: t("rejectWithoutNote") })
      ] }) : null
    ] }) : null,
    !editable && busy === null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-status", children: aborted ? t("cancelled") : t("alreadySettled") }) : null
  ] });
  const renderActionRow = (compactCard) => {
    const annotationsKnown = annotationsState.status === "ok";
    const forwardLabel = compactCard || !annotationsKnown ? t(forced ? "review.forwardForcedAnnotationsLazy" : "review.forwardAnnotationsLazy") : t(forced ? "review.forwardForcedAnnotations" : "review.forwardAnnotations", { count: String(annotationCount) });
    return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-action-row", children: [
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
        forwardLabel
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
              busy === "allow" ? t("submitting") : t("allowOnce"),
              /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ShortcutHint, { hint: allowHint })
            ]
          }
        )
      ] })
    ] });
  };
  const renderCard = (inOverlay) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      className: `arf-card arf-card--review${inOverlay ? " arf-card--window" : ""}`,
      "data-arf-card": inOverlay ? "window" : "inline",
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-strip", children: [
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-dot", "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: busy === null ? t("waiting") : t("submitting") }),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-strip-sub", children: t("title.review") }),
          inOverlay ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("button", { type: "button", className: "arf-window-exit", onClick: collapseWindow, children: t("review.exitFullscreen") }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-body arf-body--review", role: "group", "aria-label": t("dialog.aria"), tabIndex: 0, children: [
          inOverlay && (annotating || translation.status === "loading") ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-window-loading", role: "progressbar", "aria-label": t("review.annotating") }) : null,
          inOverlay ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-review-heading", children: [
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-review-eyebrow", children: t("review.eyebrow") }),
            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-review-title", children: t("review.title") })
          ] }) : null,
          renderReason(),
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "section",
            {
              className: `arf-inspector${annotationEnabled ? "" : " arf-inspector--single"}`,
              ref: inspectorRef,
              "aria-label": t("review.inspectorAria"),
              "aria-busy": annotating,
              "data-arf-pinned": String(pinnedIndex),
              "data-arf-hover": hover === null ? "" : String(hover),
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-stage", ref: stageRef, children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-stage-bar", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-stage-title", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("span", { className: "arf-stage-glyph", "aria-hidden": "true", children: [
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
                        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {})
                      ] }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("review.commandHeading") }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-stage-meta", children: `${approval.toolName} \xB7 ${t("review.lines", { count: String(lineCount) })}` })
                    ] }),
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-stage-tools", children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                        "button",
                        {
                          type: "button",
                          role: "switch",
                          className: "arf-explain-toggle",
                          "aria-checked": explainOperators,
                          title: t("review.explainSeparators"),
                          onClick: () => {
                            setExplainOperators((value) => !value);
                          },
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-switch", "aria-hidden": "true", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}) }),
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("review.explainSeparators") })
                          ]
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                        "button",
                        {
                          type: "button",
                          className: "arf-toolbtn",
                          "aria-pressed": focusMode,
                          disabled: annotationCount === 0,
                          title: t("review.focusTitle"),
                          onClick: () => {
                            setFocusMode((value) => !value);
                          },
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(FocusIcon, {}),
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-toolbtn-label", children: focusMode ? t("review.showAll") : t("review.focus") })
                          ]
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
                        "button",
                        {
                          type: "button",
                          className: "arf-toolbtn",
                          "aria-pressed": rawMode,
                          title: t("review.rawTitle"),
                          onClick: () => {
                            setRawMode((value) => !value);
                          },
                          children: [
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(RawIcon, {}),
                            /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-toolbtn-label", children: rawMode ? t("review.formatted") : t("review.raw") })
                          ]
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "arf-toolbtn arf-toolbtn--icon",
                          title: t("review.copy"),
                          "aria-label": t("review.copy"),
                          onClick: () => {
                            const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : void 0;
                            if (clipboard?.writeText === void 0) {
                              showFeedbackToast(t("review.copyFailed"), true);
                              return;
                            }
                            void clipboard.writeText(props.command).then(() => {
                              showFeedbackToast(t("review.copied"));
                            }, () => {
                              showFeedbackToast(t("review.copyFailed"), true);
                            });
                          },
                          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CopyIcon, {})
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                    "div",
                    {
                      className: "arf-code-viewport",
                      ref: viewportRef,
                      onScroll: () => {
                        setOperatorHint(null);
                        updateLinkRef.current();
                      },
                      children: rawMode ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("pre", { className: "arf-raw-code", "aria-label": t("review.raw"), children: props.command }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-code-lines", id: annotationId, children: renderedLines })
                    }
                  ),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-stage-foot", children: [
                    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-annotation-summary", children: annotating ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-annotating", children: t("review.annotating") }) : annotationsState.status === "ok" && annotationCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(CountIcon, {}),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("review.annotationsCount", { count: String(annotationCount) }) }),
                      annotationsState.status === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-stage-hint", children: t("review.clickToLocateHint") }) : null
                    ] }) : /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-stage-hint", children: t("review.annotationsInlineHint") }) }),
                    annotationCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-pager", "aria-label": t("review.pagerAria"), children: [
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "arf-pager-btn",
                          "aria-label": t("review.prev"),
                          title: t("review.prev"),
                          onClick: () => {
                            selectAnnotation(pinnedIndex - 1);
                          },
                          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ChevronIcon, { direction: "up" })
                        }
                      ),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: `${pinnedIndex + 1} / ${annotationCount}` }),
                      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
                        "button",
                        {
                          type: "button",
                          className: "arf-pager-btn",
                          "aria-label": t("review.next"),
                          title: t("review.next"),
                          onClick: () => {
                            selectAnnotation(pinnedIndex + 1);
                          },
                          children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(ChevronIcon, { direction: "down" })
                        }
                      )
                    ] }) : null
                  ] })
                ] }),
                renderAnnotationsRail(),
                annotationEnabled ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("svg", { className: `arf-links${link !== null ? " arf-links--visible" : ""}`, "aria-hidden": "true", children: link !== null ? /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(import_jsx_runtime2.Fragment, { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("path", { className: "arf-link-path", d: link.d }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { className: "arf-link-port", cx: link.x1, cy: link.y1, r: "3.5" }),
                  /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("circle", { className: "arf-link-dot", cx: link.x2, cy: link.y2, r: "3" })
                ] }) : null }) : null
              ]
            }
          ),
          renderNote(),
          renderProblem()
        ] }),
        renderActionRow(false)
      ]
    }
  );
  const renderCompactCard = () => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-card arf-card--review arf-card--compact", "data-arf-card": "inline", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-strip", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-dot", "aria-hidden": "true" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: busy === null ? t("waiting") : t("submitting") }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-strip-sub", children: t("title.review") })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-body arf-body--review arf-body--compact", role: "group", "aria-label": t("dialog.aria"), tabIndex: 0, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "arf-compact-command", children: [
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { className: "arf-compact-command-label", children: t("review.commandHeading") }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("code", { className: "arf-compact-command-code", title: props.command, children: props.command }),
        /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
          "button",
          {
            type: "button",
            className: "arf-compact-expand",
            "data-arf-expand": "",
            "aria-expanded": expanded,
            onClick: () => {
              setExpanded(true);
            },
            children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: t("review.expandInline") })
          }
        )
      ] }),
      renderReason(),
      renderNote(),
      renderProblem()
    ] }),
    renderActionRow(true)
  ] });
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
    "div",
    {
      ref: root,
      className: `arf-root arf-root--review${expanded ? " arf-root--expanded" : " arf-root--compact"}${!expanded && reasonExpanded ? " arf-root--reading" : ""}`,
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
      children: [
        expanded ? null : renderCompactCard(),
        expanded && typeof document !== "undefined" ? (0, import_react_dom.createPortal)(
          /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)(
            "div",
            {
              className: "arf-overlay",
              "data-arf-overlay": "",
              style: overlayRect === null ? void 0 : {
                left: overlayRect.left,
                top: overlayRect.top,
                width: overlayRect.width,
                height: overlayRect.height,
                right: "auto",
                bottom: "auto"
              },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-overlay-backdrop", "aria-hidden": "true", onClick: collapseWindow }),
                /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "arf-overlay-card", role: "dialog", "aria-modal": "true", "aria-label": t("dialog.aria"), children: renderCard(true) })
              ]
            }
          ),
          document.body
        ) : null,
        operatorHint !== null && typeof document !== "undefined" ? (0, import_react_dom.createPortal)(
          /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(
            "div",
            {
              className: `arf-optip${operatorHint.below ? " arf-optip--below" : ""}`,
              role: "tooltip",
              style: { left: operatorHint.left, top: operatorHint.top },
              children: operatorHint.text
            }
          ),
          document.body
        ) : null
      ]
    }
  );
}

// src/client/panel.tsx
var import_jsx_runtime3 = require("react/jsx-runtime");
var useClientLayoutEffect2 = typeof window === "undefined" ? import_react3.useEffect : import_react3.useLayoutEffect;
function isRecord3(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function noteId2(key) {
  return `auto-review-feedback-note-${key.replace(/[^A-Za-z0-9_-]/g, "-")}`;
}
function commandFromChat(snapshot, callId) {
  if (callId === void 0 || callId === "") return void 0;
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
}
function formatError2(error, config, t) {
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
  if (props.matched.review === null || typeof props.useChat !== "function") {
    return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LegacyAutoReviewFeedbackPanel, { ...props });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ReviewWithChat, { ...props, useChat: props.useChat });
}
function ReviewWithChat(props) {
  const command = props.useChat((snapshot) => commandFromChat(snapshot, props.matched.approval.callId));
  if (command === void 0 || command === "") return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(LegacyAutoReviewFeedbackPanel, { ...props });
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(CommandReviewCard, { ...props, command });
}
function LegacyAutoReviewFeedbackPanel(props) {
  const { approval, review } = props.matched;
  const [busy, setBusy] = (0, import_react3.useState)(null);
  const [note, setNote] = (0, import_react3.useState)("");
  const [forward, setForward] = (0, import_react3.useState)(() => initialForward(props.config));
  const [error, setError] = (0, import_react3.useState)(null);
  const [translation, setTranslation] = (0, import_react3.useState)({ status: "idle" });
  const [showOriginalText, setShowOriginalText] = (0, import_react3.useState)(false);
  const [reviewExpanded, setReviewExpanded] = (0, import_react3.useState)(false);
  const [reviewOverflow, setReviewOverflow] = (0, import_react3.useState)(false);
  const [aborted, setAborted] = (0, import_react3.useState)(approval.signal?.aborted === true);
  const [settled, setSettled] = (0, import_react3.useState)(!approval.answerable);
  const root = (0, import_react3.useRef)(null);
  const reasonMeter = (0, import_react3.useRef)(null);
  const reasonId = (0, import_react3.useId)();
  const composing = (0, import_react3.useRef)(false);
  const compositionEnded = (0, import_react3.useRef)(false);
  const canForward = forwardVisible(props.config, props.matched);
  const forced = forwardForced(props.config);
  const noteVisible = props.config.noteEnabled;
  const noteTooLong = note.length > props.config.noteMaxChars;
  const editable = busy === null && !aborted && !settled && approval.answerable;
  useClientLayoutEffect2(() => {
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
  (0, import_react3.useEffect)(() => {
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
  (0, import_react3.useEffect)(() => {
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
  useClientLayoutEffect2(() => {
    setReviewExpanded(false);
  }, [displayedReason, approval.key]);
  useClientLayoutEffect2(() => {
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
  const shortcutState = (0, import_react3.useRef)({ editable, allow, reject });
  shortcutState.current = { editable, allow, reject };
  (0, import_react3.useEffect)(() => props.shortcuts.observeFixedInput((input) => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
      children: /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-card", children: [
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-strip", children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "arf-dot", "aria-hidden": "true" }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: busy === null ? props.t("waiting") : props.t("submitting") })
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-body", role: "group", "aria-label": props.t("dialog.aria"), tabIndex: 0, children: [
          /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "arf-title", children: review === null ? props.t("title.plain") : props.t("title.review") }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-meta", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "arf-tool", children: [
              props.t("tool"),
              ": ",
              approval.toolName
            ] }),
            approval.callId !== void 0 && approval.callId !== "" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: props.t("call", { id: approval.callId.slice(-8) }) }) : null
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-detail", children: [
            review !== null && typeof props.useChat === "function" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              CommandDetail,
              {
                callId: approval.callId ?? "",
                useChat: props.useChat,
                label: props.t("command"),
                expandLabel: props.t("expandCommand"),
                collapseLabel: props.t("collapseCommand")
              }
            ) : null,
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-section arf-reason-section", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-section-head", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("span", { className: "arf-label arf-reason-label", children: [
                  review === null ? props.t("approvalReason") : props.t("reviewerReason"),
                  privacyNotice !== void 0 ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
                /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-section-actions", children: [
                  review !== null && translation.status === "loading" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "arf-status", children: props.t("translating") }) : null,
                  review !== null && translation.status === "failed" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "arf-status", children: props.t("translationFailed") }) : null,
                  review !== null && translated !== void 0 && props.config.showOriginal ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "arf-toggle", onClick: () => {
                    setShowOriginalText((value) => !value);
                  }, children: showOriginalText ? props.t("hideOriginal") : props.t("showOriginal") }) : null,
                  reviewOverflow ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
              /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-reason", children: [
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "arf-reason-scroll", tabIndex: reviewExpanded ? 0 : void 0, children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
                  "div",
                  {
                    id: reasonId,
                    className: `arf-reason-text${reviewOverflow && !reviewExpanded ? " arf-reason-text--clamped" : ""}`,
                    "data-auto-review-feedback-reason": "",
                    children: displayedReason
                  }
                ) }),
                /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { ref: reasonMeter, className: "arf-reason-measure", "aria-hidden": "true", children: displayedReason })
              ] })
            ] })
          ] }),
          noteVisible ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-note", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-note-head", children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("label", { className: "arf-label", htmlFor: noteId2(approval.key), children: props.t("noteLabel") }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "arf-counter", "data-over": noteTooLong, children: props.t("noteCounter", { count: String(note.length), max: String(props.config.noteMaxChars) }) })
            ] }),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
              "textarea",
              {
                id: noteId2(approval.key),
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
            noteTooLong ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "arf-error", role: "alert", children: props.t("noteTooLong", { max: String(props.config.noteMaxChars) }) }) : null
          ] }) : null,
          error !== null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-error", role: "alert", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { children: formatError2(error, props.config, props.t) }),
            error.code !== "note-too-long" ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "arf-btn arf-btn-ghost", disabled: !editable, onClick: () => {
                setError(null);
                void reject(true);
              }, children: props.t("retry") }),
              /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("button", { type: "button", className: "arf-btn arf-btn-ghost", disabled: !editable, onClick: () => {
                setError(null);
                void rejectWithoutNote();
              }, children: props.t("rejectWithoutNote") })
            ] }) : null
          ] }) : null,
          !editable && busy === null ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "arf-status", children: aborted ? props.t("cancelled") : props.t("alreadySettled") }) : null
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-action-row", children: [
          canForward ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("label", { className: "arf-check", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
          /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-actions", children: [
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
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
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ShortcutHint2, { hint: rejectHint })
                ]
              }
            ),
            /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(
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
                  /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(ShortcutHint2, { hint: allowHint })
                ]
              }
            )
          ] })
        ] })
      ] })
    }
  );
}
function ShortcutHint2({ hint }) {
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "arf-shortcut", "aria-hidden": "true", children: hint.keys.map((key, index) => /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("kbd", { className: key === "+" ? "arf-shortcut-separator" : void 0, children: key }, index)) });
}
function CommandDetail({ callId, useChat, label, expandLabel, collapseLabel }) {
  const [expanded, setExpanded] = (0, import_react3.useState)(false);
  const [overflow, setOverflow] = (0, import_react3.useState)(false);
  const code = (0, import_react3.useRef)(null);
  const commandId = (0, import_react3.useId)();
  const command = useChat((snapshot) => commandFromChat(snapshot, callId));
  useClientLayoutEffect2(() => {
    setExpanded(false);
  }, [command, callId]);
  const multiline = command !== void 0 && /[\r\n]/.test(command);
  useClientLayoutEffect2(() => {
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
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: `arf-section arf-command${expanded ? " arf-command--expanded" : ""}`, children: expanded ? /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)(import_jsx_runtime3.Fragment, { children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-command-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "arf-label arf-command-heading", children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
    /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "arf-command-full", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("pre", { id: commandId, ref: code, className: "arf-command-code arf-command-code--expanded", children: command }) })
  ] }) : /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-command-row", children: [
    /* @__PURE__ */ (0, import_jsx_runtime3.jsxs)("div", { className: "arf-command-frame", children: [
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("span", { className: "arf-command-label", children: label }),
      /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("pre", { id: commandId, ref: code, className: "arf-command-code", children: command })
    ] }),
    toggle ? /* @__PURE__ */ (0, import_jsx_runtime3.jsx)(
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
