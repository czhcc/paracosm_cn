import * as React from 'react';
import type { CSSProperties } from 'react';
import type { ProviderErrorState } from '../../hooks/useSSE';
import { CHECK_KEY_IN_SETTINGS, VISITOR_KEY_REFUSED } from '../quickstart/first-screen/words';
import { knownProviderLink } from './providerLinks';
import styles from './ProviderErrorBanner.module.scss';

void React; // dashboard SSR tests run without the automatic JSX runtime

/**
 * Persistent banner shown at the top of the dashboard when a simulation
 * hit a terminal provider error (quota exhausted, invalid API key).
 *
 * This is deliberately NOT a toast because:
 *   1. Toasts auto-dismiss; the underlying account problem does not.
 *   2. Toasts disappear when the user switches tabs; the banner survives
 *      tab navigation and any further runs until the user dismisses it or
 *      clears state.
 *   3. The message has actionable content (billing URL, provider docs)
 *      that the user needs to click, and click targets should not fade.
 *
 * Rendered inline at the top of the app shell above TopBar so it is
 * visible no matter which tab is active.
 *
 * Uses inline styles to stay consistent with the rest of the dashboard's
 * inline-styled layout components; the banner has no SCSS module.
 */
export function ProviderErrorBanner({
  providerError,
  onDismiss,
  settingsKeyHref,
}: {
  providerError: ProviderErrorState;
  onDismiss?: () => void;
  settingsKeyHref?: string;
}) {
  if (settingsKeyHref && providerError.kind === 'auth') {
    return (
      <div role="alert" className={`${styles.banner} ${styles.keyRefusal}`} data-testid="visitor-key-refusal">
        <span aria-hidden="true" className={styles.icon}>!</span>
        <p className={styles.refusalMessage} data-text="body">{VISITOR_KEY_REFUSED}</p>
        <div className={styles.refusalActions}>
          <a className={styles.refusalLink} href={settingsKeyHref}>{CHECK_KEY_IN_SETTINGS}</a>
          {onDismiss && <button onClick={onDismiss} aria-label="Dismiss banner" className={styles.dismissBtn}>Dismiss</button>}
        </div>
      </div>
    );
  }

  // Color scheme differs by severity. Quota and auth are the terminal
  // kinds we actually abort on, so they both get the red treatment. Rate
  // limit / network / unknown are informational (we keep running) so they
  // would never reach the banner as-is — but we handle them defensively
  // in case future code paths surface non-terminal classifications here.
  const severity = providerError.kind === 'quota' || providerError.kind === 'auth' ? 'critical' : 'warning';

  const colors = severity === 'critical'
    ? {
        bg: 'rgba(196, 74, 30, 0.14)',
        border: 'var(--red, #c44a1e)',
        text: 'var(--red, #c44a1e)',
        actionBg: 'var(--red, #c44a1e)',
        actionText: 'var(--bg-primary, #14110e)',
      }
    : {
        bg: 'rgba(232, 180, 74, 0.14)',
        border: 'var(--amber, #e8b44a)',
        text: 'var(--amber, #e8b44a)',
        actionBg: 'var(--amber, #e8b44a)',
        actionText: 'var(--bg-primary, #14110e)',
      };

  // Per-kind heading. Kept short so the banner fits one line on mobile.
  const heading = providerError.kind === 'quota'
    ? `${providerLabel(providerError.provider)} 额度已用尽`
    : providerError.kind === 'auth'
      ? `${providerLabel(providerError.provider)} API 密钥无效`
      : providerError.kind === 'rate_limit'
        ? `${providerLabel(providerError.provider)} 请求频率受限`
        : providerError.kind === 'network'
          ? `网络连接失败，服务商： ${providerLabel(providerError.provider)}`
          : "模型服务错误";

  // The address comes with the event, and a run loaded from a file or a
  // ?load= link carries whatever its author wrote there. Only the provider
  // pages the server sends become a link; any other address shows as text.
  const actionHref = knownProviderLink(providerError.actionUrl);

  const bannerVars = {
    '--banner-bg': colors.bg,
    '--banner-border': colors.border,
    '--banner-text': colors.text,
    '--action-bg': colors.actionBg,
    '--action-text': colors.actionText,
  } as CSSProperties;

  return (
    <div role="alert" aria-live="assertive" className={styles.banner} style={bannerVars}>
      <span aria-hidden="true" className={styles.icon}>!</span>
      <div className={styles.body}>
        <div className={styles.heading}>{heading}</div>
        <div className={styles.message}>
          {providerError.message}
          {providerError.leader ? (
            <span className={styles.messageActor}>  （影响调用： {providerError.leader})</span>
          ) : null}
        </div>
      </div>
      {actionHref ? (
        <a
          href={actionHref}
          target="_blank"
          rel="noreferrer noopener"
          className={styles.actionLink}
        >
          {providerError.kind === 'quota' ? "充值 →" : "修正密钥 →"}
        </a>
      ) : typeof providerError.actionUrl === 'string' && providerError.actionUrl ? (
        <span className={styles.actionText}>{providerError.actionUrl}</span>
      ) : null}
      {onDismiss ? (
        <button onClick={onDismiss} aria-label="关闭横幅" className={styles.dismissBtn}>
          关闭
        </button>
      ) : null}
    </div>
  );
}

function providerLabel(provider?: string): string {
  if (provider === 'openai') return 'OpenAI';
  if (provider === 'anthropic') return 'Anthropic';
  if (provider === 'openrouter') return 'OpenRouter';
  if (provider === 'gemini') return 'Gemini';
  return "模型服务商";
}
