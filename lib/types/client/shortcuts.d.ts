/**
 * Shortcut labels for the approval card's keycap hints. DSH's review composer
 * names the platform on the document and falls back to the browser platform.
 */
export type ApprovalShortcut = 'allow' | 'send' | 'reject';
export interface ApprovalShortcutHint {
    /** Unboxed keycap labels, with '+' kept as its own token for a Ctrl chord. */
    readonly keys: readonly string[];
    /** `aria-keyshortcuts` value for the same action. */
    readonly aria: string;
}
/**
 * Describe one approval shortcut in the platform's native keycap spelling.
 * @param shortcut - the card action whose keys should be shown.
 * @param platform - optional platform override for tests.
 * @returns the visible key tokens and the accessible shortcut value.
 */
export declare function approvalShortcutHint(shortcut: ApprovalShortcut, platform?: string): ApprovalShortcutHint;
