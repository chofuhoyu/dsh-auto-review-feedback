/** Versioned host service consumed by sibling plugins such as dsh-bark. */
import type { DeliveryState, FeedbackSubmitRequest, FeedbackSubmitResult, ReviewCardAsset, ReviewServiceEvent, ReviewSnapshot } from '../shared/types.js';
/** Service name registered on the Cordis context. */
export declare const AUTO_REVIEW_FEEDBACK_SERVICE = "autoReviewFeedback";
/**
 * Public surface for reading a pending review and staging feedback. The
 * snapshot carries every display datum needed by a remote renderer, while the
 * plugin's own browser bundle is provided separately as an asset.
 */
export interface AutoReviewFeedbackService {
    readonly protocol: 1;
    /** Current snapshot for one pending approval, or undefined when unknown. */
    describe(sessionId: string, callId: string): ReviewSnapshot | undefined;
    /** Validate and stage a note/forward decision on one pending approval. */
    submit(request: FeedbackSubmitRequest): Promise<FeedbackSubmitResult>;
    /** Delivery state recorded for one rejected call. */
    delivery(sessionId: string, callId: string): DeliveryState | undefined;
    /** Follow snapshot updates and removals for live rendering. */
    subscribe(listener: (event: ReviewServiceEvent) => void): () => void;
    /** The plugin's own client bundle, when this installation ships one. */
    cardAsset(): Promise<ReviewCardAsset | undefined>;
}
