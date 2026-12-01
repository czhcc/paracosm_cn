/**
 * ForkModal (Tier 2 Spec 2B). Opens when the user clicks the
 * `↳ Fork at {Time} N` button in a Reports-tab turn row. Lets the
 * user override the leader, optionally override the seed, and
 * optionally inject custom events, then fires the fork-POST to
 * `/setup` via the `onConfirm` callback.
 *
 * Thin wrapper over {@link ForkModal.helpers} for all non-presentation
 * logic (preset resolution, cost estimate, event parsing).
 *
 * @module reports/ForkModal
 */
import { useState, useEffect, useId } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useScenarioContext } from '../../App';
import { useScenarioLabels } from '../../hooks/useScenarioLabels';
import {
  resolveLeaderPresets,
  estimateForkCost,
  inspectCustomEventLines,
} from './ForkModal.helpers';
import type { ActorInput } from '../../../../engine/types.js';
import type { RunArtifact } from '../../../../engine/schema/index.js';
import styles from './ForkModal.module.scss';

/** Payload produced on confirm, consumed by the caller (ReportView). */
export interface ForkConfirmPayload {
  parentArtifact: RunArtifact;
  atTurn: number;
  leader: ActorInput;
  seedOverride?: number;
  customEvents?: Array<{ turn: number; title: string; description: string }>;
}

export interface ForkModalProps {
  /** Parent run to fork from; dashboard passes in the full artifact
   *  so the server can resume from the embedded kernel snapshot. */
  parentArtifact: RunArtifact;
  /** Turn index selected by the user (from the ReportView button). */
  atTurn: number;
  /** The last turn the fork plays, once the server's limits are known. */
  maxTurns: number | undefined;
  /** Whether each turn keeps only its first custom event (a fork on the hosted demo's keys). */
  onePerTurn?: boolean;
  /** Why the server's limits are unavailable. */
  limitsMessage?: string;
  /** Current session cost preset (from Settings). */
  costPreset: 'quality' | 'economy';
  /** Current session provider (from Settings). */
  provider: 'openai' | 'anthropic';
  /** Session-custom leaders (optional; from SettingsPanel state). */
  sessionCustomLeaders?: ActorInput[];
  /** Called with the validated payload when the user confirms. */
  onConfirm: (payload: ForkConfirmPayload) => void;
  /** Called when the user dismisses without confirming. */
  onClose: () => void;
}

export function ForkModal(props: ForkModalProps) {
  const {
    parentArtifact, atTurn, maxTurns, onePerTurn = false, limitsMessage, costPreset, provider,
    sessionCustomLeaders = [], onConfirm, onClose,
  } = props;

  const scenario = useScenarioContext();
  const labels = useScenarioLabels();
  const dialogRef = useFocusTrap<HTMLDivElement>(true);

  const presets = resolveLeaderPresets(scenario as never, sessionCustomLeaders);
  const [actorIndex, setLeaderIndex] = useState(0);
  const [seedText, setSeedText] = useState('');
  const [customEventsText, setCustomEventsText] = useState('');
  const eventFeedbackId = useId();
  const limitsFeedbackId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const firstPlayableTurn = atTurn + 1;
  const turnsRemaining = maxTurns === undefined ? 0 : Math.max(0, maxTurns - atTurn);
  const turnProblem = maxTurns !== undefined && turnsRemaining === 0
    ? `No turns remain after ${labels.Time} ${atTurn}.`
    : limitsMessage;
  const parentSeed = parentArtifact.metadata.seed;
  const eventLines = maxTurns === undefined ? [] : inspectCustomEventLines(customEventsText, atTurn, maxTurns, { onePerTurn });
  const eventProblems = eventLines.filter(line => line.status !== 'used');
  const hasEventProblems = eventProblems.length > 0;
  const forkDescription = [
    ...(turnProblem ? [limitsFeedbackId] : []),
    ...(hasEventProblems ? [eventFeedbackId] : []),
  ].join(' ') || undefined;

  const handleConfirm = () => {
    const leader = presets[actorIndex];
    if (!leader || turnsRemaining === 0 || hasEventProblems) return;
    const parsedSeed = seedText.trim() ? parseInt(seedText, 10) : undefined;
    const seedOverride = parsedSeed !== undefined && Number.isFinite(parsedSeed)
      ? parsedSeed
      : undefined;
    const customEvents = eventLines.length
      ? eventLines.flatMap(line => line.status === 'used' ? [line.event] : [])
      : undefined;
    onConfirm({ parentArtifact, atTurn, leader, seedOverride, customEvents });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="fork-modal-title"
      className={styles.backdrop}
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={styles.dialog}
        onClick={e => e.stopPropagation()}
      >
        <header className={styles.header}>
          <h3 id="fork-modal-title">

            创建分支于 {labels.Time} {atTurn}
          </h3>
          <button
            type="button"
            className={styles.closeButton}
            onClick={onClose}
            aria-label="关闭分支弹窗"
          >
            ×
          </button>
        </header>

        <div className={styles.field}>
          <label htmlFor="fork-leader-select">替换决策者</label>
          {presets.length === 0 ? (
            <p className={styles.warning}>

              此场景没有可用的预设决策者。请在设置中添加，或选择带预设的场景。
            </p>
          ) : (
            <select
              id="fork-leader-select"
              value={actorIndex}
              onChange={e => setLeaderIndex(parseInt(e.target.value, 10))}
            >
              {presets.map((p, i) => (
                <option key={`${p.name}-${i}`} value={i}>
                  {p.name} ({p.archetype})
                </option>
              ))}
            </select>
          )}
        </div>

        <div className={styles.field}>
          <label htmlFor="fork-seed">替换随机种子（可选）</label>
          <input
            id="fork-seed"
            type="number"
            placeholder={
              parentSeed !== undefined
                ? `Parent seed: ${parentSeed}`
                : "（使用父运行随机种子）"
            }
            value={seedText}
            onChange={e => setSeedText(e.target.value)}
          />
          <span className={styles.hint}>

            留空则沿用父运行的随机数状态。
          </span>
        </div>

        <details className={styles.advanced}>
          <summary>高级：自定义事件</summary>
          <textarea
            aria-label="Custom events"
            aria-invalid={hasEventProblems || undefined}
            aria-describedby={hasEventProblems ? eventFeedbackId : undefined}
            rows={4}
            placeholder={
              `每行一个事件，格式：“${labels.Time}: 标题: 描述”\n` +
              `示例：${firstPlayableTurn}: 物资补给: 救援队送来可供使用 3 个月的食物。`
            }
            value={customEventsText}
            onChange={e => setCustomEventsText(e.target.value)}
          />
          <div id={eventFeedbackId} role="status" className={`${styles.hint} ${styles.eventFeedback}`}>
            {hasEventProblems && (
              <>
                <p>Fork is disabled until you fix or remove these lines.</p>
                {eventProblems.map(line => (
                  <p key={line.lineNumber}>
                    {line.status === 'malformed'
                      ? `Line ${line.lineNumber} is not in the form ${labels.Time}: title: description.`
                      : line.status === 'same-turn'
                        ? `Line ${line.lineNumber} is a second event for ${labels.Time} ${line.turn}. ` +
                          `This fork keeps only the first, line ${line.firstLineNumber}.`
                        : `Line ${line.lineNumber} is for ${labels.Time} ${line.turn}. ` +
                          (line.status === 'before-fork'
                            ? `This fork starts at ${labels.Time} ${firstPlayableTurn}.`
                            : `This fork ends at ${labels.Time} ${maxTurns}.`)}
                  </p>
                ))}
              </>
            )}
          </div>
        </details>

        <div id={limitsFeedbackId} className={styles.costEstimate} role="status">
          {turnProblem ? <span>{turnProblem}</span> : maxTurns !== undefined && (
            <>
              <span>预计费用</span>
              <strong>{estimateForkCost(atTurn, maxTurns, costPreset, provider)}</strong>
              <span className={styles.costDetail}>
                剩余 {turnsRemaining} {turnsRemaining === 1 ? labels.time : labels.times}
              </span>
            </>
          )}
        </div>

        <footer className={styles.footer}>
          <button type="button" onClick={onClose} className={styles.cancelButton}>
            取消
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={presets.length === 0 || turnsRemaining === 0 || hasEventProblems}
            aria-describedby={forkDescription}
            className={styles.confirmButton}
          >

            创建分支
          </button>
        </footer>
      </div>
    </div>
  );
}
