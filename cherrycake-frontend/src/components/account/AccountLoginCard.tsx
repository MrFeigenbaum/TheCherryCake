import type { FormEvent, RefObject } from 'react';
import type { TranslateFn } from '../../i18n/useTranslation';
import { CODE_TTL_SECONDS, formatCountdown } from './accountUtils';

interface AccountLoginCardProps {
  focusLogin: boolean;
  loginOpen: boolean;
  step: 'email' | 'code';
  loginEmail: string;
  loginCode: string;
  loginError: string;
  loginMessage: string;
  busy: boolean;
  cooldownSeconds: number;
  codeExpiresIn: number | null;
  isCodeExpired: boolean;
  codeInputRef: RefObject<HTMLInputElement | null>;
  onToggleOpen: () => void;
  onChangeEmail: (email: string) => void;
  onChangeCode: (code: string) => void;
  onSendCode: (event?: FormEvent) => void;
  onVerifyCode: (event: FormEvent) => void;
  onAlreadyHaveCode: (remainingTtl: number) => void;
  onResetToEmailStep: () => void;
  t: TranslateFn;
}

export function AccountLoginCard({
  focusLogin,
  loginOpen,
  step,
  loginEmail,
  loginCode,
  loginError,
  loginMessage,
  busy,
  cooldownSeconds,
  codeExpiresIn,
  isCodeExpired,
  codeInputRef,
  onToggleOpen,
  onChangeEmail,
  onChangeCode,
  onSendCode,
  onVerifyCode,
  onAlreadyHaveCode,
  onResetToEmailStep,
  t,
}: AccountLoginCardProps) {
  return (
    <section className={`account-login ${focusLogin ? 'is-focused' : ''}`}>
      <div className="account-login-top">
        <div>
          <h3>
            {focusLogin
              ? t('account.signInWithYourEmail', 'Sign in with your email')
              : t('account.signInAnyDevice', 'Sign in to see your orders on any device')}
          </h3>
          <p>
            {t(
              'account.noPassword',
              'No password: we email you a 6-digit code. You will see every order made with that email.',
            )}
          </p>
        </div>
        <button
          type="button"
          className="checkout-button secondary"
          aria-expanded={loginOpen}
          onClick={onToggleOpen}
        >
          {loginOpen ? t('account.close', 'Close') : t('account.signInWithEmail', 'Sign in with email')}
        </button>
      </div>

      {loginOpen && (
        <form onSubmit={step === 'email' ? onSendCode : onVerifyCode} noValidate>
          {step === 'code' && (isCodeExpired || loginMessage || codeExpiresIn !== null) && (
            <p role="status" className="account-login-message">
              <span>
                {isCodeExpired
                  ? t('account.codeExpired', 'This code has expired. Please request a new code.')
                  : loginMessage ||
                    t(
                      'account.codeSent',
                      'We sent a 6-digit code to {email}. It is valid for 5 minutes.',
                      { email: loginEmail.trim() },
                    )}
              </span>
              {codeExpiresIn !== null && (
                <span className={`account-code-timer${codeExpiresIn <= 60 ? ' is-urgent' : ''}`}>
                  {isCodeExpired
                    ? '00:00'
                    : t('account.codeExpiresIn', 'Expires in {time}', {
                        time: formatCountdown(codeExpiresIn),
                      })}
                </span>
              )}
            </p>
          )}

          <div className="checkout-fields two-columns">
            <div className="checkout-field">
              <label htmlFor="account-login-email">
                {t('account.emailAddress', 'Email address')}
              </label>
              <input
                id="account-login-email"
                type="email"
                value={loginEmail}
                disabled={step === 'code'}
                onChange={(e) => onChangeEmail(e.target.value)}
                placeholder={t('account.emailPlaceholder', 'you@example.com')}
              />
            </div>
            {step === 'code' && (
              <div className="checkout-field">
                <label htmlFor="account-login-code">
                  {t('account.codeLabel', '6-digit code')}
                </label>
                <input
                  ref={codeInputRef}
                  id="account-login-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={loginCode}
                  disabled={isCodeExpired}
                  onChange={(e) => onChangeCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="123456"
                />
              </div>
            )}
          </div>

          {loginError && (
            <p role="alert" className="checkout-field-error account-login-error">
              {loginError}
            </p>
          )}
          {cooldownSeconds > 0 && step === 'email' && (
            <p role="status" className="account-login-message">
              {t('account.waitSeconds', 'Please wait {seconds}s before requesting another code.', {
                seconds: cooldownSeconds,
              })}
            </p>
          )}

          <div className="checkout-form-actions">
            {step === 'email' && cooldownSeconds > 0 && (
              <button
                type="button"
                className="checkout-button secondary"
                onClick={() =>
                  onAlreadyHaveCode(
                    Math.max(1, CODE_TTL_SECONDS - Math.max(0, 60 - cooldownSeconds)),
                  )
                }
              >
                {t('account.alreadyHaveCode', 'I have a code')}
              </button>
            )}
            {step === 'code' && (
              <>
                <button
                  type="button"
                  className="checkout-button secondary"
                  onClick={onResetToEmailStep}
                >
                  {t('account.changeEmail', 'Change email')}
                </button>
                <button
                  type="button"
                  className="checkout-button secondary"
                  disabled={busy || cooldownSeconds > 0}
                  onClick={() => onSendCode()}
                >
                  {cooldownSeconds > 0
                    ? t('account.sendAgainWait', 'Send again ({seconds}s)', {
                        seconds: cooldownSeconds,
                      })
                    : t('account.sendAgain', 'Send again')}
                </button>
              </>
            )}
            <button
              type="submit"
              className="checkout-button primary"
              disabled={busy || (step === 'email' && cooldownSeconds > 0) || isCodeExpired}
            >
              {step === 'email'
                ? cooldownSeconds > 0
                  ? t('account.sendCodeWait', 'Send code ({seconds}s)', {
                      seconds: cooldownSeconds,
                    })
                  : busy
                    ? t('account.sending', 'Sending...')
                    : t('account.sendCode', 'Send code')
                : busy
                  ? t('account.checking', 'Checking...')
                  : t('account.signIn', 'Sign in')}{' '}
              <span>→</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
}
