/** Interactive shell command inspector for Auto review denials. */
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from 'react'
import { createPortal } from 'react-dom'
import type { AnnotationView, ReviewAnnotation, TranslationView } from '../shared/types.js'
import type { AutoReviewFeedbackPanelProps } from './panel.js'
import { fetchAnnotations, fetchTranslation, submitNote } from './api.js'
import { showFeedbackToast } from './toast.js'
import { watchDelivery } from './delivery-watch.js'
import { approvalShortcutAction, approvalShortcutHint, type ApprovalShortcutHint } from './shortcuts.js'
import { globalApprovalShortcut } from './global-shortcuts.js'
import { exceedsLineLimit, resolveLineHeight } from './layout.js'
import { forwardForced, forwardVisible, initialForward } from './select.js'
import {
  layoutShell,
  type ShellLayoutLine,
  type ShellTokenKind,
  type VisualRow,
} from './shell.js'
import { lineNumberAtOffset } from '../shared/annotations.js'

/** Use layout timing in the browser without warning during SSR tests. */
const useClientLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

type TranslationState =
  | { readonly status: 'idle' | 'loading' | 'skipped' | 'failed' }
  | { readonly status: 'ok'; readonly text: string; readonly targetLanguage: string }

type AnnotationState =
  | { readonly status: 'idle' | 'loading' | 'skipped' | 'failed' }
  | { readonly status: 'ok'; readonly annotations: readonly ReviewAnnotation[] }

interface SubmitError {
  readonly code: string
  readonly message: string
}

interface LinkGeometry {
  readonly d: string
  readonly x1: number
  readonly y1: number
  readonly x2: number
  readonly y2: number
}

interface RowPiece {
  readonly start: number
  readonly end: number
  readonly kind: ShellTokenKind
  readonly note: number | undefined
}

const EMPTY_ANNOTATIONS: readonly ReviewAnnotation[] = []
const REASON_LINE_LIMIT = 2
const FALLBACK_WIDTH = 560
const CODE_GUTTER_WIDTH = 44
const CODE_RIGHT_PADDING = 10
const CODE_PIN_RESERVE = 28
const CODE_SAFETY = 8

function noteId(key: string): string {
  return `auto-review-feedback-note-${key.replace(/[^A-Za-z0-9_-]/g, '-')}`
}

function formatError(error: SubmitError, config: AutoReviewFeedbackPanelProps['config'], t: AutoReviewFeedbackPanelProps['t']): string {
  switch (error.code) {
    case 'note-too-long':
      return t('noteTooLong', { max: String(config.noteMaxChars) })
    case 'note-disabled':
      return t('error.noteDisabled')
    case 'approval-not-pending':
      return t('alreadySettled')
    case 'network':
      return t('submitFailed', { message: t('error.network') })
    default:
      return t('submitFailed', { message: error.message === '' ? t('error.unknown') : error.message })
  }
}

function tokenClassName(kind: ShellTokenKind): string {
  switch (kind) {
    case 'command': return 'arf-tok arf-tok-cmd'
    case 'option': return 'arf-tok arf-tok-opt'
    case 'string':
    case 'heredoc': return 'arf-tok arf-tok-str'
    case 'operator': return 'arf-tok arf-tok-op'
    case 'variable': return 'arf-tok arf-tok-var'
    case 'comment': return 'arf-tok arf-tok-comment'
    default: return 'arf-tok'
  }
}

function renderInlineCode(text: string): ReactNode[] {
  const pieces = text.split(/(`[^`\n]+`)/g)
  return pieces.map((piece, index) => {
    if (piece.length >= 2 && piece.startsWith('`') && piece.endsWith('`')) {
      return <code key={index}>{piece.slice(1, -1)}</code>
    }
    return <span key={index}>{piece}</span>
  })
}

function fallbackMeasure(value: string): number {
  return Array.from(value).length * 7.8
}

function layoutSignature(lines: readonly ShellLayoutLine[]): string {
  return lines.map(line => `${line.text.length}/${line.rows.map(row => `${row.start}-${row.end}`).join(',')}`).join('|')
}

/** Measure and wrap the original command inside the actual code viewport. */
function useShellLayout(
  command: string,
  viewport: RefObject<HTMLDivElement | null>,
  expanded: boolean,
): ShellLayoutLine[] {
  const [layout, setLayout] = useState<ShellLayoutLine[]>(() => layoutShell(command, FALLBACK_WIDTH, fallbackMeasure))
  const signature = useRef('')
  useClientLayoutEffect(() => {
    const element = viewport.current
    if (element === null) return
    const compute = (): void => {
      const measured = element.clientWidth > 0 ? element.clientWidth : FALLBACK_WIDTH
      const maxContent = Math.max(
        96,
        measured - CODE_GUTTER_WIDTH - CODE_RIGHT_PADDING - CODE_PIN_RESERVE - CODE_SAFETY,
      )
      let measure: (value: string) => number = fallbackMeasure
      if (element.clientWidth > 0) {
        try {
          const canvas = document.createElement('canvas')
          const context = canvas.getContext('2d')
          if (context !== null) {
            const style = window.getComputedStyle(element)
            context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
            const cache = new Map<string, number>()
            measure = (value: string): number => {
              const known = cache.get(value)
              if (known !== undefined) return known
              const width = context.measureText(value).width
              cache.set(value, width)
              return width
            }
          }
        } catch {
          measure = fallbackMeasure
        }
      }
      const next = layoutShell(command, maxContent, measure)
      const nextSignature = layoutSignature(next)
      if (nextSignature !== signature.current) {
        signature.current = nextSignature
        setLayout(next)
      }
    }
    compute()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', compute)
      return () => { window.removeEventListener('resize', compute) }
    }
    const observer = new ResizeObserver(compute)
    observer.observe(element)
    return () => { observer.disconnect() }
  }, [command, expanded, viewport])
  return layout
}

/** Split one visual row at token styles and annotation boundaries without changing its text. */
function rowPieces(
  line: ShellLayoutLine,
  row: VisualRow,
  annotations: readonly ReviewAnnotation[],
): RowPiece[] {
  if (row.end <= row.start) return []
  const cuts = new Set<number>([row.start, row.end])
  for (const token of line.tokens) {
    const start = Math.max(row.start, token.start)
    const end = Math.min(row.end, token.end)
    if (end > start) {
      cuts.add(start)
      cuts.add(end)
    }
  }
  for (const annotation of annotations) {
    const start = annotation.start - line.start
    const end = annotation.end - line.start
    const overlapStart = Math.max(row.start, start)
    const overlapEnd = Math.min(row.end, end)
    if (overlapEnd <= overlapStart) continue
    cuts.add(overlapStart)
    cuts.add(overlapEnd)
  }
  const sorted = [...cuts].sort((left, right) => left - right)
  const pieces: RowPiece[] = []
  for (let index = 0; index + 1 < sorted.length; index += 1) {
    const start = sorted[index]!
    const end = sorted[index + 1]!
    if (end <= start) continue
    let kind: ShellTokenKind = 'plain'
    for (const token of line.tokens) {
      if (start >= token.start && start < token.end) {
        kind = token.kind
        break
      }
    }
    let note: number | undefined
    for (let annotationIndex = 0; annotationIndex < annotations.length; annotationIndex += 1) {
      const annotation = annotations[annotationIndex]!
      if (annotation.start <= line.start + start && line.start + end <= annotation.end) {
        note = annotationIndex
        break
      }
    }
    const previous = pieces[pieces.length - 1]
    if (previous !== undefined && previous.end === start && previous.kind === kind && previous.note === note) {
      pieces[pieces.length - 1] = { ...previous, end }
    } else {
      pieces.push({ start, end, kind, note })
    }
  }
  return pieces
}

function lineHasAnnotation(line: ShellLayoutLine, annotations: readonly ReviewAnnotation[]): boolean {
  if (line.end === line.start) return false
  return annotations.some(annotation => annotation.start < line.end && annotation.end > line.start)
}

/** Small inline SVG icons for the inspector controls. */
function FocusIcon(): ReactNode {
  return <svg className="arf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 9V6a2 2 0 0 1 2-2h3"/><path d="M20 9V6a2 2 0 0 0-2-2h-3"/><path d="M4 15v3a2 2 0 0 0 2 2h3"/><path d="M20 15v3a2 2 0 0 1-2 2h-3"/><circle cx="12" cy="12" r="2.2"/></svg>
}

function RawIcon(): ReactNode {
  return <svg className="arf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m8 8-4 4 4 4"/><path d="m16 8 4 4-4 4"/><path d="m13.5 5-3 14"/></svg>
}

function CopyIcon(): ReactNode {
  return <svg className="arf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
}

function ChatIcon(): ReactNode {
  return <svg className="arf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4 9 9 0 0 1-3.5-.7L4 21l1.5-4.3a8 8 0 0 1-1-4A8.4 8.4 0 0 1 12.5 4 8.4 8.4 0 0 1 21 11.5Z"/><path d="M8.5 11.5h.01"/><path d="M12.5 11.5h.01"/><path d="M16.5 11.5h.01"/></svg>
}

function VerdictIcon(): ReactNode {
  return <svg className="arf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.5 8.5a3.3 3.3 0 0 1 5.5 2.4c0 2.1-2 2.5-3 3.5"/><path d="M12 18.5h.01"/><path d="M12 3 4.5 6v5.6c0 4.5 3.1 8.1 7.5 9.4 4.4-1.3 7.5-4.9 7.5-9.4V6L12 3Z"/></svg>
}

function CountIcon(): ReactNode {
  return <svg className="arf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><path d="M12 16h.01"/></svg>
}

function ChevronIcon({ direction }: { readonly direction: 'up' | 'down' }): ReactNode {
  return <svg className="arf-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={direction === 'up' ? 'm18 15-6-6-6 6' : 'm6 9 6 6 6-6'} /></svg>
}

function ShortcutHint({ hint }: { readonly hint: ApprovalShortcutHint }): ReactNode {
  return (
    <span className="arf-shortcut" aria-hidden="true">
      {hint.keys.map((key, index) => (
        <kbd key={index} className={key === '+' ? 'arf-shortcut-separator' : undefined}>{key}</kbd>
      ))}
    </span>
  )
}

/** Props consumed by the command inspector. */
export interface CommandReviewCardProps extends AutoReviewFeedbackPanelProps {
  readonly command: string
}

/**
 * Render the interactive command inspector, its annotations and approval decisions.
 * @param props - matched approval, shell command and injected card helpers.
 * @returns the inspector card.
 */
export function CommandReviewCard(props: CommandReviewCardProps): ReactNode {
  const { approval, review } = props.matched
  const { config, t } = props
  const annotationEnabled = config.annotate !== false
  const [busy, setBusy] = useState<'allow' | 'reject' | null>(null)
  const [note, setNote] = useState('')
  const [forward, setForward] = useState(() => initialForward(config))
  const [error, setError] = useState<SubmitError | null>(null)
  const [translation, setTranslation] = useState<TranslationState>({ status: 'idle' })
  const [showOriginalText, setShowOriginalText] = useState(false)
  const [reasonExpanded, setReasonExpanded] = useState(false)
  const [reasonOverflow, setReasonOverflow] = useState(false)
  const [annotationsState, setAnnotationsState] = useState<AnnotationState>(() => annotationEnabled ? { status: 'idle' } : { status: 'skipped' })
  const [pinned, setPinned] = useState(0)
  const [hover, setHover] = useState<number | null>(null)
  const [focusMode, setFocusMode] = useState(false)
  const [rawMode, setRawMode] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [explainOperators, setExplainOperators] = useState(false)
  const [operatorHint, setOperatorHint] = useState<{ readonly text: string; readonly left: number; readonly top: number; readonly below: boolean } | null>(null)
  const [overlayRect, setOverlayRect] = useState<{ readonly left: number; readonly top: number; readonly width: number; readonly height: number } | null>(null)
  const [link, setLink] = useState<LinkGeometry | null>(null)
  const [aborted, setAborted] = useState(approval.signal?.aborted === true)
  const [settled, setSettled] = useState(!approval.answerable)
  const root = useRef<HTMLDivElement | null>(null)
  const inspectorRef = useRef<HTMLDivElement | null>(null)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const reasonMeter = useRef<HTMLDivElement | null>(null)
  const reasonId = useId()
  const composing = useRef(false)
  const compositionEnded = useRef(false)
  const updateLinkRef = useRef<() => void>(() => {})
  const annotationId = useId()
  const prefersReducedMotion = typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : true

  const layout = useShellLayout(props.command, viewportRef, expanded)
  const annotationList = annotationsState.status === 'ok' ? annotationsState.annotations : EMPTY_ANNOTATIONS
  const annotationCount = annotationList.length
  const pinnedIndex = annotationCount === 0 ? 0 : Math.min(pinned, annotationCount - 1)
  const canForward = forwardVisible(config, props.matched)
  const forced = forwardForced(config)
  const noteVisible = config.noteEnabled
  const noteTooLong = note.length > config.noteMaxChars
  const editable = busy === null && !aborted && !settled && approval.answerable
  const annotating = annotationsState.status === 'loading' || annotationsState.status === 'idle'
  const lineCount = layout.length

  useClientLayoutEffect(() => {
    const element = root.current
    if (element === null) return
    const scrollport = element.closest<HTMLElement>('[data-conversation-scroll]')
    if (scrollport === null) return
    const update = (): void => {
      const height = scrollport.clientHeight > 0 ? scrollport.clientHeight : scrollport.getBoundingClientRect().height
      if (height <= 0) return
      element.style.setProperty('--arf-footprint-max', `${Math.floor(height * 0.5)}px`)
    }
    update()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', update)
      return () => { window.removeEventListener('resize', update) }
    }
    const observer = new ResizeObserver(update)
    observer.observe(scrollport)
    window.addEventListener('resize', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [])

  useEffect(() => {
    const signal = approval.signal
    if (signal === undefined) return
    const onAbort = (): void => {
      setAborted(true)
      setBusy(null)
    }
    signal.addEventListener('abort', onAbort, { once: true })
    if (signal.aborted) onAbort()
    return () => { signal.removeEventListener('abort', onAbort) }
  }, [approval.signal])

  useEffect(() => {
    setPinned(0)
    setHover(null)
    setFocusMode(false)
    setRawMode(false)
    setExpanded(false)
  }, [approval.key])

  const reviewerReason = review?.reason
  const translationEnabled = config.translate && config.translationProvider !== 'off'
  useEffect(() => {
    if (reviewerReason === undefined || !translationEnabled) {
      setTranslation({ status: 'skipped' })
      return
    }
    let cancelled = false
    setTranslation({ status: 'loading' })
    void fetchTranslation(
      approval.sessionId,
      approval.callId ?? '',
      props.getLocale(),
      config.translationTimeoutMs + 2000,
    ).then((view: TranslationView | undefined) => {
      if (cancelled) return
      if (view === undefined) {
        setTranslation({ status: 'failed' })
        return
      }
      setTranslation(view.status === 'ok'
        ? { status: 'ok', text: view.text, targetLanguage: view.targetLanguage }
        : { status: view.status })
    }).catch(() => {
      if (!cancelled) setTranslation({ status: 'failed' })
    })
    return () => { cancelled = true }
  }, [
    approval.key,
    approval.sessionId,
    approval.callId,
    reviewerReason,
    translationEnabled,
    config.translationTimeoutMs,
    props.getLocale,
  ])

  useEffect(() => {
    if (!annotationEnabled) {
      setAnnotationsState({ status: 'skipped' })
      return
    }
    if (!expanded) {
      setAnnotationsState({ status: 'idle' })
      setPinned(0)
      setHover(null)
      return
    }
    let cancelled = false
    setAnnotationsState({ status: 'loading' })
    void fetchAnnotations(
      approval.sessionId,
      approval.callId ?? '',
      props.getLocale(),
      config.annotationTimeoutMs + 2000,
    ).then((view: AnnotationView | undefined) => {
      if (cancelled) return
      if (view === undefined) {
        setAnnotationsState({ status: 'failed' })
        return
      }
      setAnnotationsState(view.status === 'ok'
        ? { status: 'ok', annotations: view.annotations }
        : { status: view.status })
      setPinned(0)
      setHover(null)
    }).catch(() => {
      if (!cancelled) setAnnotationsState({ status: 'failed' })
    })
    return () => { cancelled = true }
  }, [
    approval.key,
    approval.sessionId,
    approval.callId,
    annotationEnabled,
    expanded,
    props.command,
    reviewerReason,
    config.annotationTimeoutMs,
    props.getLocale,
  ])

  const original = reviewerReason
  const translated = translation.status === 'ok' && translation.text.trim() !== '' ? translation.text : undefined
  const showingOriginal = showOriginalText || translated === undefined
  const plainReason = approval.displayReason !== undefined
    ? props.resolveReason(approval.displayReason)
    : approval.reason
  const displayedReason = review === null
    ? plainReason ?? t('reviewerMissing')
    : original !== undefined && original !== ''
      ? showingOriginal ? original : translated ?? original
      : t('reviewerMissing')

  useClientLayoutEffect(() => {
    setReasonExpanded(expanded)
  }, [displayedReason, approval.key, expanded])

  useClientLayoutEffect(() => {
    if (!expanded || typeof window === 'undefined') {
      setOverlayRect(null)
      return
    }
    const update = (): void => {
      const scrollport = root.current?.closest<HTMLElement>('[data-conversation-scroll]')
      const container = scrollport?.parentElement
      if (container === null || container === undefined) {
        setOverlayRect(null)
        return
      }
      const rect = container.getBoundingClientRect()
      if (rect.width <= 0 || rect.height <= 0) {
        setOverlayRect(null)
        return
      }
      setOverlayRect({ left: rect.left, top: rect.top, width: rect.width, height: rect.height })
    }
    update()
    window.addEventListener('resize', update)
    if (typeof ResizeObserver === 'undefined') return () => { window.removeEventListener('resize', update) }
    const observer = new ResizeObserver(update)
    const container = root.current?.closest<HTMLElement>('[data-conversation-scroll]')?.parentElement
    if (container !== null && container !== undefined) observer.observe(container)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [expanded])

  useClientLayoutEffect(() => {
    const meter = reasonMeter.current
    if (meter === null) return
    const measure = (): void => {
      const computed = window.getComputedStyle(meter)
      const lineHeight = resolveLineHeight(computed.lineHeight, computed.fontSize)
      const rectHeight = meter.getBoundingClientRect().height
      const renderedHeight = rectHeight > 0 ? rectHeight : meter.offsetHeight
      const overflowing = exceedsLineLimit(renderedHeight, lineHeight, REASON_LINE_LIMIT)
      setReasonOverflow(overflowing)
      if (!overflowing) setReasonExpanded(false)
    }
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => { window.removeEventListener('resize', measure) }
    }
    const observer = new ResizeObserver(measure)
    observer.observe(meter)
    return () => { observer.disconnect() }
  }, [displayedReason, approval.key, expanded])

  const allow = async (): Promise<void> => {
    if (!editable) return
    setBusy('allow')
    setError(null)
    try {
      await approval.answer('allowed-once')
      setSettled(true)
      setExpanded(false)
    } catch {
      setError({ code: 'approval-not-pending', message: '' })
      setSettled(!approval.answerable)
    } finally {
      setBusy(null)
    }
  }

  const rejectWithoutNote = async (): Promise<void> => {
    if (!editable) return
    setBusy('reject')
    setError(null)
    try {
      await approval.answer('rejected')
      setSettled(true)
    } catch {
      setError({ code: 'approval-not-pending', message: '' })
      setSettled(!approval.answerable)
    } finally {
      setBusy(null)
    }
  }

  const reject = async (withNote: boolean): Promise<void> => {
    if (!editable || noteTooLong) return
    setBusy('reject')
    setError(null)
    const noteText = withNote && noteVisible ? note : ''
    const forwardChoice = withNote && canForward && forward
    const feedbackSent = noteText.trim() !== '' || forwardChoice
    try {
      if (feedbackSent) {
        const result = await submitNote({
          sessionId: approval.sessionId,
          callId: approval.callId ?? '',
          note: noteText,
          forward: forwardChoice,
          locale: props.getLocale(),
        })
        if (!result.ok) {
          setError({ code: result.code, message: result.message })
          return
        }
      }
      await approval.answer('rejected')
      setSettled(true)
      if (feedbackSent) {
        showFeedbackToast(t('feedbackSent'))
        if (approval.callId !== undefined) watchDelivery(approval.sessionId, approval.callId, t)
      }
    } catch {
      setError({ code: 'approval-not-pending', message: '' })
      setSettled(!approval.answerable)
    } finally {
      setBusy(null)
    }
  }

  const sendsWithNote = (noteVisible && note.trim() !== '') || (canForward && forward)
  const shortcutState = useRef({ editable, allow, reject })
  shortcutState.current = { editable, allow, reject }
  useEffect(() => props.shortcuts.observeFixedInput((input) => {
    if (input.type !== 'keydown') return
    const state = shortcutState.current
    const match = globalApprovalShortcut(input, state)
    if (match === null) return
    input.consume()
    if (match.action === 'allow') void state.allow()
    else void state.reject(true)
  }), [props.shortcuts])

  const keydown = (event: KeyboardEvent<HTMLDivElement>): void => {
    if (event.defaultPrevented) return
    const target = event.target as HTMLElement
    const inEditable = target.closest('textarea, input, select, [contenteditable="true"], [contenteditable=""]') !== null
    const action = event.key === 'Enter'
      ? approvalShortcutAction({ meta: event.metaKey, control: event.ctrlKey, alt: event.altKey, shift: event.shiftKey })
      : null
    if (action !== null) {
      if (!editable) return
      event.preventDefault()
      event.stopPropagation()
      if (event.repeat || composing.current || compositionEnded.current || event.nativeEvent.isComposing || event.keyCode === 229) return
      if (action === 'allow') void allow()
      else void reject(true)
      return
    }
    if (inEditable) {
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopPropagation()
        target.blur()
      }
      return
    }
  }

  function collapseWindow(): void {
    setExpanded(false)
    if (typeof document === 'undefined') return
    requestAnimationFrame(() => {
      document.querySelector<HTMLButtonElement>('[data-arf-expand]')?.focus()
    })
  }

  useEffect(() => {
    if (!expanded || typeof document === 'undefined' || typeof window === 'undefined') return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: globalThis.KeyboardEvent): void => {
      if (event.key !== 'Escape') return
      const target = event.target instanceof Element ? event.target : null
      if (target !== null && target.closest('textarea, input, select, [contenteditable="true"], [contenteditable=""]') !== null) return
      event.preventDefault()
      event.stopPropagation()
      collapseWindow()
    }
    window.addEventListener('keydown', onKey, true)
    const frame = requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('[data-arf-overlay] .arf-body')?.focus({ preventScroll: true })
    })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey, true)
      document.body.style.overflow = previousOverflow
    }
  }, [expanded])

  function scrollToAnnotation(index: number, behavior: ScrollBehavior = 'smooth'): void {
    if (typeof window === 'undefined') return
    const viewportElement = viewportRef.current
    const host = inspectorRef.current
    if (viewportElement === null || host === null) return
    const pin = host.querySelector<HTMLElement>(`[data-arf-pin="${index}"]`)
    if (pin === null) return
    const viewportRect = viewportElement.getBoundingClientRect()
    const pinRect = pin.getBoundingClientRect()
    const top = viewportElement.scrollTop + (pinRect.top - viewportRect.top) - viewportElement.clientHeight / 2 + pinRect.height / 2
    const targetTop = Math.max(0, top)
    if (typeof viewportElement.scrollTo === 'function') {
      viewportElement.scrollTo({ top: targetTop, behavior: prefersReducedMotion ? 'auto' : behavior })
    } else {
      viewportElement.scrollTop = targetTop
    }
  }

  function selectAnnotation(index: number, options: { readonly scroll?: boolean; readonly behavior?: ScrollBehavior } = {}): void {
    if (annotationCount === 0) return
    const target = (index + annotationCount) % annotationCount
    setPinned(target)
    setHover(null)
    if (options.scroll === false) return
    if (rawMode) {
      setRawMode(false)
      requestAnimationFrame(() => { requestAnimationFrame(() => { scrollToAnnotation(target, options.behavior) }) })
      return
    }
    scrollToAnnotation(target, options.behavior)
  }

  function enterAnnotation(index: number): void {
    setHover(index)
  }

  function leaveAnnotation(index: number): void {
    setHover(current => current === index ? null : current)
  }

  const pinsByEnd = new Map<number, number[]>()
  annotationList.forEach((annotation, index) => {
    const bucket = pinsByEnd.get(annotation.end)
    if (bucket === undefined) pinsByEnd.set(annotation.end, [index])
    else bucket.push(index)
  })

  const updateLink = (): void => {
    if (annotationCount === 0 || rawMode || !annotationEnabled) {
      setLink(previous => previous === null ? previous : null)
      return
    }
    const host = inspectorRef.current
    const stageElement = stageRef.current
    const viewportElement = viewportRef.current
    if (host === null || stageElement === null || viewportElement === null) {
      setLink(previous => previous === null ? previous : null)
      return
    }
    const pin = host.querySelector<HTMLElement>(`[data-arf-pin="${pinnedIndex}"]`)
    const noteCard = host.querySelector<HTMLElement>(`[data-arf-note-card="${pinnedIndex}"]`)
    if (pin === null || noteCard === null) {
      setLink(previous => previous === null ? previous : null)
      return
    }
    const hostRect = host.getBoundingClientRect()
    const stageRect = stageElement.getBoundingClientRect()
    const viewRect = viewportElement.getBoundingClientRect()
    const pinRect = pin.getBoundingClientRect()
    const noteRect = noteCard.getBoundingClientRect()
    if (
      pinRect.bottom < viewRect.top
      || pinRect.top > viewRect.bottom
      || noteRect.top > hostRect.bottom
      || noteRect.bottom < hostRect.top
    ) {
      setLink(previous => previous === null ? previous : null)
      return
    }
    const startX = stageRect.right - hostRect.left - 1
    const startY = Math.max(viewRect.top + 4, Math.min(viewRect.bottom - 4, pinRect.top + pinRect.height / 2)) - hostRect.top
    const endX = noteRect.left - hostRect.left + 1
    const endY = noteRect.top - hostRect.top + 26
    const bend = Math.max(18, (endX - startX) * 0.46)
    const d = `M ${startX} ${startY} C ${startX + bend} ${startY}, ${endX - bend} ${endY}, ${endX} ${endY}`
    setLink(previous => previous !== null && previous.d === d ? previous : { d, x1: startX, y1: startY, x2: endX, y2: endY })
  }
  updateLinkRef.current = updateLink

  useEffect(() => {
    if (typeof requestAnimationFrame === 'undefined') {
      updateLinkRef.current()
      return
    }
    const frame = requestAnimationFrame(() => { updateLinkRef.current() })
    return () => { cancelAnimationFrame(frame) }
  })

  useEffect(() => {
    const host = inspectorRef.current
    const viewportElement = viewportRef.current
    if (host === null || viewportElement === null) return
    const update = (): void => { updateLinkRef.current() }
    viewportElement.addEventListener('scroll', update, { passive: true })
    host.addEventListener('transitionend', update)
    let observer: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(update)
      observer.observe(host)
      observer.observe(viewportElement)
    } else {
      window.addEventListener('resize', update)
    }
    return () => {
      viewportElement.removeEventListener('scroll', update)
      host.removeEventListener('transitionend', update)
      observer?.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [expanded, annotationEnabled, rawMode])

  const allowHint = approvalShortcutHint('allow')
  const rejectHint = approvalShortcutHint('reject')
  const rejectLabel = busy === 'reject'
    ? t('submitting')
    : sendsWithNote
      ? t('rejectWithNote')
      : t('reject')
  const privacyNotice = review !== null && translationEnabled && translation.status !== 'skipped'
    ? t('review.privacy')
    : undefined

  const operatorHintText = (token: string): string | undefined => {
    switch (token) {
      case ';': return t('review.op.semicolon')
      case '&&': return t('review.op.and')
      case '||': return t('review.op.or')
      case '|': return t('review.op.pipe')
      case '&': return t('review.op.amp')
      case '|&': return t('review.op.pipeAnd')
      default: return undefined
    }
  }

  const showOperatorHint = (token: string, element: HTMLElement): void => {
    const text = operatorHintText(token)
    if (text === undefined || typeof window === 'undefined') return
    const rect = element.getBoundingClientRect()
    const width = 246
    const left = Math.min(Math.max(8, rect.left + rect.width / 2 - width / 2), Math.max(8, window.innerWidth - width - 8))
    const below = rect.top < 96
    setOperatorHint({ text, left, top: below ? rect.bottom + 8 : rect.top - 8, below })
  }

  const renderPins = (pins: readonly number[] | undefined): ReactNode => {
    if (pins === undefined || pins.length === 0) return null
    return pins.map(index => (
      <button
        key={`pin-${index}`}
        type="button"
        className="arf-pin"
        data-arf-pin={index}
        aria-label={t('review.annotationPin', { index: String(index + 1) })}
        aria-pressed={pinnedIndex === index}
        onMouseEnter={() => { enterAnnotation(index) }}
        onMouseLeave={() => { leaveAnnotation(index) }}
        onFocus={() => { enterAnnotation(index) }}
        onBlur={() => { leaveAnnotation(index) }}
        onClick={(event) => {
          event.stopPropagation()
          selectAnnotation(index)
        }}
      >
        {index + 1}
      </button>
    ))
  }

  const renderCodeRow = (line: ShellLayoutLine, row: VisualRow, rowIndex: number): ReactNode => {
    const pieces = rowPieces(line, row, annotationList)
    const nodes: ReactNode[] = []
    let runNote: number | undefined
    let runPieces: RowPiece[] = []
    const flushRun = (): void => {
      if (runPieces.length === 0) return
      const endOffset = runPieces[runPieces.length - 1]!.end
      const pins = pinsByEnd.get(line.start + endOffset)
      const spans = runPieces.map((piece, pieceIndex) => {
        const text = line.text.slice(piece.start, piece.end)
        if (explainOperators && piece.kind === 'operator' && operatorHintText(text) !== undefined) {
          return (
            <button
              key={pieceIndex}
              type="button"
              className="arf-opbtn"
              aria-label={t('review.opAria', { token: text })}
              onMouseEnter={(event) => { showOperatorHint(text, event.currentTarget) }}
              onMouseLeave={() => { setOperatorHint(null) }}
              onFocus={(event) => { showOperatorHint(text, event.currentTarget) }}
              onBlur={() => { setOperatorHint(null) }}
              onClick={(event) => {
                event.stopPropagation()
                showOperatorHint(text, event.currentTarget)
              }}
            >
              {text}
            </button>
          )
        }
        return (
          <span key={pieceIndex} className={tokenClassName(piece.kind)}>
            {text}
          </span>
        )
      })
      if (runNote === undefined) {
        nodes.push(<span key={`run-${rowIndex}-${nodes.length}`}>{spans}{renderPins(pins)}</span>)
      } else {
        const noteIndex = runNote
        const classes = ['arf-hit']
        if (pinnedIndex === noteIndex) classes.push('arf-hit--pinned')
        if (hover === noteIndex) classes.push('arf-hit--hovered')
        nodes.push(
          <mark
            key={`run-${rowIndex}-${nodes.length}`}
            className={classes.join(' ')}
            data-arf-hit={noteIndex}
            style={{ '--arf-order': noteIndex } as CSSProperties}
            onMouseEnter={() => { enterAnnotation(noteIndex) }}
            onMouseLeave={() => { leaveAnnotation(noteIndex) }}
            onClick={() => { selectAnnotation(noteIndex) }}
            title={annotationList[noteIndex]?.title}
          >
            {spans}
            {renderPins(pins)}
          </mark>,
        )
      }
      runPieces = []
    }
    for (const piece of pieces) {
      if (piece.note !== runNote) {
        flushRun()
        runNote = piece.note
      }
      runPieces.push(piece)
    }
    flushRun()
    return <div key={rowIndex} className="arf-code-row">{nodes}</div>
  }

  const renderLine = (line: ShellLayoutLine, collapsed: boolean): ReactNode => {
    const annotated = lineHasAnnotation(line, annotationList)
    const classes = ['arf-code-line']
    if (annotated) classes.push('arf-code-line--annotated')
    if (collapsed) classes.push('arf-code-line--collapsed')
    const rows = line.rows.length > 0 ? line.rows : [{ start: 0, end: 0 }]
    return (
      <div
        key={line.index}
        className={classes.join(' ')}
        data-arf-line={line.index + 1}
        aria-hidden={collapsed ? true : undefined}
      >
        <div className="arf-code-line-clip">
          <div className="arf-code-line-inner">
            <div className="arf-code-gutter" aria-hidden="true">
              <span className="arf-ln">{line.index + 1}</span>
              {rows.slice(1).map((_, index) => <span key={index} className="arf-cont">↳</span>)}
            </div>
            <div className="arf-code-rows">
              {rows.map((row, rowIndex) => renderCodeRow(line, row, rowIndex))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  const renderedLines: ReactNode[] = []
  let hiddenCount = 0
  for (const line of layout) {
    const annotated = lineHasAnnotation(line, annotationList)
    const collapsed = focusMode && !annotated
    if (focusMode && annotated && hiddenCount > 0) {
      renderedLines.push(
        <div key={`fold-${line.index}`} className="arf-fold-row" aria-hidden="true">
          <span className="arf-fold-gutter" />
          <i />
          <span>{t('review.foldLines', { count: String(hiddenCount) })}</span>
          <i />
        </div>,
      )
      hiddenCount = 0
    }
    if (collapsed) hiddenCount += 1
    renderedLines.push(renderLine(line, collapsed))
  }
  if (focusMode && hiddenCount > 0) {
    renderedLines.push(
      <div key="fold-end" className="arf-fold-row" aria-hidden="true">
        <span className="arf-fold-gutter" />
        <i />
        <span>{t('review.foldLines', { count: String(hiddenCount) })}</span>
        <i />
      </div>,
    )
  }

  const renderAnnotationsRail = (): ReactNode => {
    if (!annotationEnabled) return null
    return (
      <aside className="arf-rail" aria-label={t('review.annotations')}>
        <div className="arf-rail-head">
          <span className="arf-rail-head-icon"><ChatIcon /></span>
          <span>{t('review.annotations')}</span>
          {annotationsState.status === 'ok' ? <span className="arf-rail-count">{annotationCount}</span> : null}
          <span className="arf-rail-hint">{t('review.sortedByPosition')}</span>
        </div>
        <div className="arf-rail-list">
          {annotating
            ? (
              <div className="arf-rail-skeleton" aria-hidden="true">
                <div className="arf-skeleton-caption"><span className="arf-skeleton-spinner" />{t('review.annotating')}</div>
                <div className="arf-skeleton-card"><i /><i /><i /></div>
                <div className="arf-skeleton-card"><i /><i /><i /></div>
                <div className="arf-skeleton-card"><i /><i /><i /></div>
              </div>
            )
            : annotationsState.status === 'failed'
              ? <div className="arf-rail-state">{t('review.annotationsFailed')}</div>
              : annotationsState.status === 'skipped' || annotationCount === 0
                ? <div className="arf-rail-state">{annotationsState.status === 'skipped' ? t('review.annotationsSkipped') : t('review.annotationsEmpty')}</div>
                : annotationList.map((annotation, index) => {
                  const classes = ['arf-note-card']
                  if (pinnedIndex === index) classes.push('arf-note-card--pinned')
                  if (hover === index) classes.push('arf-note-card--hovered')
                  return (
                    <button
                      key={`${annotation.start}-${annotation.end}-${index}`}
                      type="button"
                      className={classes.join(' ')}
                      data-arf-note-card={index}
                      style={{ '--arf-order': index } as CSSProperties}
                      aria-pressed={pinnedIndex === index}
                      onMouseEnter={() => { enterAnnotation(index) }}
                      onMouseLeave={() => { leaveAnnotation(index) }}
                      onFocus={() => { enterAnnotation(index) }}
                      onBlur={() => { leaveAnnotation(index) }}
                      onClick={() => { selectAnnotation(index) }}
                    >
                      <span className="arf-note-top">
                        <span className="arf-note-num">{index + 1}</span>
                        <span className="arf-note-kind">{annotation.title}</span>
                        <span className="arf-note-loc">{`L${lineNumberAtOffset(props.command, annotation.start)}`}</span>
                        <span className="arf-note-go" aria-hidden="true">{t('review.clickToLocate')}</span>
                      </span>
                      <span className="arf-note-body">{renderInlineCode(annotation.note)}</span>
                    </button>
                  )
                })}
        </div>
      </aside>
    )
  }

  const renderReason = (): ReactNode => (
    <section className="arf-verdict arf-verdict--card" aria-label={t('reviewerReason')}>
      <span className="arf-verdict-icon"><VerdictIcon /></span>
      <div className="arf-verdict-main">
        <div className="arf-verdict-head">
          <span className="arf-verdict-label">{t('reviewerReason')}</span>
          {translation.status === 'loading' ? <span className="arf-status">{t('translating')}</span> : null}
          {translation.status === 'failed' ? <span className="arf-status">{t('translationFailed')}</span> : null}
          {privacyNotice !== undefined
            ? (
              <span
                className="arf-info"
                role="img"
                tabIndex={0}
                aria-label={privacyNotice}
                title={privacyNotice}
              >
                i
              </span>
            )
            : null}
          <div className="arf-verdict-actions">
            {review !== null && translated !== undefined && config.showOriginal
              ? (
                <button type="button" className="arf-verdict-toggle" onClick={() => { setShowOriginalText(value => !value) }}>
                  {showOriginalText ? t('hideOriginal') : t('showOriginal')}
                </button>
              )
              : null}
          </div>
        </div>
        <div className={`arf-verdict-reason${reasonOverflow ? ' arf-verdict-reason--overflow' : ''}`}>
          <div
            id={reasonId}
            ref={reasonMeter}
            className="arf-verdict-measure"
            aria-hidden="true"
          >
            {displayedReason}
          </div>
          <div
            className={`arf-verdict-text${reasonOverflow && !reasonExpanded ? ' arf-verdict-text--collapsed' : ''}${reasonExpanded ? ' arf-verdict-text--expanded' : ''}`}
            data-auto-review-feedback-reason=""
            tabIndex={0}
          >
            {displayedReason}
          </div>
          {reasonOverflow && !reasonExpanded ? <div className="arf-verdict-fade" aria-hidden="true" /> : null}
        </div>
        {reasonOverflow
          ? (
            <button
              type="button"
              className="arf-verdict-more"
              aria-expanded={reasonExpanded}
              aria-controls={reasonId}
              onClick={() => { setReasonExpanded(value => !value) }}
            >
              {reasonExpanded ? t('collapseReviewer') : t('expandReviewer')}
            </button>
          )
          : null}
      </div>
    </section>
  )

  const renderNote = (): ReactNode => (
    noteVisible
      ? (
        <div className="arf-note arf-note--review">
          <div className="arf-note-head">
            <label className="arf-label" htmlFor={noteId(approval.key)}>{t('review.noteLabel')}</label>
            <span className="arf-counter" data-over={noteTooLong}>{t('noteCounter', { count: String(note.length), max: String(config.noteMaxChars) })}</span>
          </div>
          <textarea
            id={noteId(approval.key)}
            className="arf-textarea"
            value={note}
            placeholder={t('notePlaceholder')}
            disabled={!editable}
            rows={3}
            onChange={(event) => { setNote(event.target.value) }}
          />
          {noteTooLong
            ? <div className="arf-error" role="alert">{t('noteTooLong', { max: String(config.noteMaxChars) })}</div>
            : null}
        </div>
      )
      : null
  )

  const renderProblem = (): ReactNode => (
    <>
      {error !== null
        ? (
          <div className="arf-error" role="alert">
            <span>{formatError(error, config, t)}</span>
            {error.code !== 'note-too-long'
              ? (
                <>
                  <button type="button" className="arf-btn arf-btn-ghost" disabled={!editable} onClick={() => { setError(null); void reject(true) }}>
                    {t('retry')}
                  </button>
                  <button type="button" className="arf-btn arf-btn-ghost" disabled={!editable} onClick={() => { setError(null); void rejectWithoutNote() }}>
                    {t('rejectWithoutNote')}
                  </button>
                </>
              )
              : null}
          </div>
        )
        : null}

      {!editable && busy === null
        ? <div className="arf-status">{aborted ? t('cancelled') : t('alreadySettled')}</div>
        : null}
    </>
  )

  const renderActionRow = (compactCard: boolean): ReactNode => {
    const annotationsKnown = annotationsState.status === 'ok'
    const forwardLabel = compactCard || !annotationsKnown
      ? t(forced ? 'review.forwardForcedAnnotationsLazy' : 'review.forwardAnnotationsLazy')
      : t(forced ? 'review.forwardForcedAnnotations' : 'review.forwardAnnotations', { count: String(annotationCount) })
    return (
      <div className="arf-action-row">
        {canForward
          ? (
            <label className="arf-check">
              <input
                type="checkbox"
                checked={forward}
                disabled={!editable || forced}
                onChange={(event) => { setForward(event.target.checked) }}
              />
              {forwardLabel}
            </label>
          )
          : null}
        <div className="arf-actions">
          <button
            type="button"
            className="arf-btn arf-btn-outline arf-btn-reject"
            disabled={!editable || noteTooLong}
            aria-keyshortcuts={rejectHint.aria}
            onClick={() => { void reject(true) }}
          >
            {rejectLabel}
            <ShortcutHint hint={rejectHint} />
          </button>
          <button
            type="button"
            className="arf-btn arf-btn-primary"
            disabled={!editable}
            aria-keyshortcuts={allowHint.aria}
            onClick={() => { void allow() }}
          >
            {busy === 'allow' ? t('submitting') : t('allowOnce')}
            <ShortcutHint hint={allowHint} />
          </button>
        </div>
      </div>
    )
  }

  const renderCard = (inOverlay: boolean): ReactNode => (
    <div
      className={`arf-card arf-card--review${inOverlay ? ' arf-card--window' : ''}`}
      data-arf-card={inOverlay ? 'window' : 'inline'}
    >
      <div className="arf-strip">
        <span className="arf-dot" aria-hidden="true" />
        <span>{busy === null ? t('waiting') : t('submitting')}</span>
        <span className="arf-strip-sub">{t('title.review')}</span>
        {inOverlay
          ? (
            <button type="button" className="arf-window-exit" onClick={collapseWindow}>
              {t('review.exitFullscreen')}
            </button>
          )
          : null}
      </div>
      <div className="arf-body arf-body--review" role="group" aria-label={t('dialog.aria')} tabIndex={0}>
        {inOverlay && (annotating || translation.status === 'loading')
          ? <div className="arf-window-loading" role="progressbar" aria-label={t('review.annotating')} />
          : null}
        {inOverlay
          ? (
            <div className="arf-review-heading">
              <span className="arf-review-eyebrow">{t('review.eyebrow')}</span>
              <span className="arf-review-title">{t('review.title')}</span>
            </div>
          )
          : null}
        {renderReason()}

        <section
          className={`arf-inspector${annotationEnabled ? '' : ' arf-inspector--single'}`}
          ref={inspectorRef}
          aria-label={t('review.inspectorAria')}
          aria-busy={annotating}
          data-arf-pinned={String(pinnedIndex)}
          data-arf-hover={hover === null ? '' : String(hover)}
        >
          <div className="arf-stage" ref={stageRef}>
            <div className="arf-stage-bar">
              <div className="arf-stage-title">
                <span className="arf-stage-glyph" aria-hidden="true"><i /><i /><i /></span>
                <span>{t('review.commandHeading')}</span>
                <span className="arf-stage-meta">{`${approval.toolName} · ${t('review.lines', { count: String(lineCount) })}`}</span>
              </div>
              <div className="arf-stage-tools">
                <button
                  type="button"
                  role="switch"
                  className="arf-explain-toggle"
                  aria-checked={explainOperators}
                  title={t('review.explainSeparators')}
                  onClick={() => { setExplainOperators(value => !value) }}
                >
                  <span className="arf-switch" aria-hidden="true"><i /></span>
                  <span>{t('review.explainSeparators')}</span>
                </button>
                <button
                  type="button"
                  className="arf-toolbtn"
                  aria-pressed={focusMode}
                  disabled={annotationCount === 0}
                  title={t('review.focusTitle')}
                  onClick={() => { setFocusMode(value => !value) }}
                >
                  <FocusIcon />
                  <span className="arf-toolbtn-label">{focusMode ? t('review.showAll') : t('review.focus')}</span>
                </button>
                <button
                  type="button"
                  className="arf-toolbtn"
                  aria-pressed={rawMode}
                  title={t('review.rawTitle')}
                  onClick={() => { setRawMode(value => !value) }}
                >
                  <RawIcon />
                  <span className="arf-toolbtn-label">{rawMode ? t('review.formatted') : t('review.raw')}</span>
                </button>
                <button
                  type="button"
                  className="arf-toolbtn arf-toolbtn--icon"
                  title={t('review.copy')}
                  aria-label={t('review.copy')}
                  onClick={() => {
                    const clipboard = typeof navigator !== 'undefined' ? navigator.clipboard : undefined
                    if (clipboard?.writeText === undefined) {
                      showFeedbackToast(t('review.copyFailed'), true)
                      return
                    }
                    void clipboard.writeText(props.command).then(() => {
                      showFeedbackToast(t('review.copied'))
                    }, () => {
                      showFeedbackToast(t('review.copyFailed'), true)
                    })
                  }}
                >
                  <CopyIcon />
                </button>
              </div>
            </div>
            <div
              className="arf-code-viewport"
              ref={viewportRef}
              onScroll={() => { setOperatorHint(null); updateLinkRef.current() }}
            >
              {rawMode
                ? <pre className="arf-raw-code" aria-label={t('review.raw')}>{props.command}</pre>
                : (
                  <div className="arf-code-lines" id={annotationId}>
                    {renderedLines}
                  </div>
                )}
            </div>
            <div className="arf-stage-foot">
              <div className="arf-annotation-summary">
                {annotating
                  ? <span className="arf-annotating">{t('review.annotating')}</span>
                  : annotationsState.status === 'ok' && annotationCount > 0
                    ? (
                      <>
                        <CountIcon />
                        <span>{t('review.annotationsCount', { count: String(annotationCount) })}</span>
                        {annotationsState.status === 'ok' ? <span className="arf-stage-hint">{t('review.clickToLocateHint')}</span> : null}
                      </>
                    )
                    : <span className="arf-stage-hint">{t('review.annotationsInlineHint')}</span>}
              </div>
              {annotationCount > 0
                ? (
                  <div className="arf-pager" aria-label={t('review.pagerAria')}>
                    <button
                      type="button"
                      className="arf-pager-btn"
                      aria-label={t('review.prev')}
                      title={t('review.prev')}
                      onClick={() => { selectAnnotation(pinnedIndex - 1) }}
                    >
                      <ChevronIcon direction="up" />
                    </button>
                    <span>{`${pinnedIndex + 1} / ${annotationCount}`}</span>
                    <button
                      type="button"
                      className="arf-pager-btn"
                      aria-label={t('review.next')}
                      title={t('review.next')}
                      onClick={() => { selectAnnotation(pinnedIndex + 1) }}
                    >
                      <ChevronIcon direction="down" />
                    </button>
                  </div>
                )
                : null}
            </div>
          </div>
          {renderAnnotationsRail()}
          {annotationEnabled
            ? (
              <svg className={`arf-links${link !== null ? ' arf-links--visible' : ''}`} aria-hidden="true">
                {link !== null
                  ? (
                    <>
                      <path className="arf-link-path" d={link.d} />
                      <circle className="arf-link-port" cx={link.x1} cy={link.y1} r="3.5" />
                      <circle className="arf-link-dot" cx={link.x2} cy={link.y2} r="3" />
                    </>
                  )
                  : null}
              </svg>
            )
            : null}
        </section>

        {renderNote()}
        {renderProblem()}
      </div>
      {renderActionRow(false)}
    </div>
  )

  const renderCompactCard = (): ReactNode => (
    <div className="arf-card arf-card--review arf-card--compact" data-arf-card="inline">
      <div className="arf-strip">
        <span className="arf-dot" aria-hidden="true" />
        <span>{busy === null ? t('waiting') : t('submitting')}</span>
        <span className="arf-strip-sub">{t('title.review')}</span>
      </div>
      <div className="arf-body arf-body--review arf-body--compact" role="group" aria-label={t('dialog.aria')} tabIndex={0}>
        <div className="arf-compact-command">
          <span className="arf-compact-command-label">{t('review.commandHeading')}</span>
          <code className="arf-compact-command-code" title={props.command}>{props.command}</code>
          <button
            type="button"
            className="arf-compact-expand"
            data-arf-expand=""
            aria-expanded={expanded}
            onClick={() => { setExpanded(true) }}
          >
            <span>{t('review.expandInline')}</span>
          </button>
        </div>
        {renderReason()}
        {renderNote()}
        {renderProblem()}
      </div>
      {renderActionRow(true)}
    </div>
  )

  return (
    <div
      ref={root}
      className={`arf-root arf-root--review${expanded ? ' arf-root--expanded' : ' arf-root--compact'}${!expanded && reasonExpanded ? ' arf-root--reading' : ''}`}
      aria-busy={busy !== null}
      data-auto-review-feedback-card={approval.key}
      onKeyDown={keydown}
      onKeyUpCapture={() => { compositionEnded.current = false }}
      onCompositionStartCapture={() => { composing.current = true }}
      onCompositionEndCapture={() => { composing.current = false; compositionEnded.current = true }}
    >
      {expanded ? null : renderCompactCard()}
      {expanded && typeof document !== 'undefined'
        ? createPortal(
          <div
            className="arf-overlay"
            data-arf-overlay=""
            style={overlayRect === null ? undefined : {
              left: overlayRect.left,
              top: overlayRect.top,
              width: overlayRect.width,
              height: overlayRect.height,
              right: 'auto',
              bottom: 'auto',
            }}
          >
            <div className="arf-overlay-backdrop" aria-hidden="true" onClick={collapseWindow} />
            <div className="arf-overlay-card" role="dialog" aria-modal="true" aria-label={t('dialog.aria')}>
              {renderCard(true)}
            </div>
          </div>,
          document.body,
        )
        : null}
      {operatorHint !== null && typeof document !== 'undefined'
        ? createPortal(
          <div
            className={`arf-optip${operatorHint.below ? ' arf-optip--below' : ''}`}
            role="tooltip"
            style={{ left: operatorHint.left, top: operatorHint.top }}
          >
            {operatorHint.text}
          </div>,
          document.body,
        )
        : null}
    </div>
  )
}
