/** DSH-wide keyboard ownership for the mounted review card. */
import type { ShortcutFixedInput } from '@deepseek-ai/dsh-client-shortcuts/client';
export type ApprovalShortcutAction = 'allow' | 'send' | 'reject';
export interface GlobalApprovalShortcutState {
    /** The approval can still be answered. */
    readonly editable: boolean;
    /** Rejecting would send a note or the reviewer reason. */
    readonly sendsWithNote: boolean;
}
export interface ApprovalShortcutMatch {
    readonly action: ApprovalShortcutAction;
}
/**
 * Resolve a DSH-wide keydown that belongs to the mounted review card.
 *
 * The card's own keydown handler keeps its textarea rules, focused action
 * buttons, and IME handling. This resolver widens the same keys to the rest of
 * the DSH page. Editable fields, terminals, local controls, and an open
 * menu/dialog still own Enter, Escape, and the send chord.
 * @param input - fixed keyboard input from the DSH shortcut service.
 * @param state - current answerability and whether rejecting would send feedback.
 * @returns the approval action to run, or null when another owner keeps the key.
 */
export declare function globalApprovalShortcut(input: ShortcutFixedInput, state: GlobalApprovalShortcutState): ApprovalShortcutMatch | null;
