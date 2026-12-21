import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';

import { api } from '../api/client';
import EmptyState from '../components/ui/EmptyState';
import ErrorState from '../components/ui/ErrorState';
import Loader from '../components/ui/Loader';
import { clearAuth, getAuthEmail, getAuthToken, isRole, saveAuth, type Role } from '../utils/auth';
import { useTranslation } from '../i18n/useTranslation';
import {
  CODE_TTL_SECONDS,
  extractErrorMessage,
  parseRetryAfterSeconds,
  readEmailCodeLink,
  type HistoryOrder,
} from '../components/account/accountUtils';
import { AccountLoginCard } from '../components/account/AccountLoginCard';
import { AccountOrderList } from '../components/account/AccountOrderList';
import { AccountProfileSidebar } from '../components/account/AccountProfileSidebar';
import '../components/ui/ExtraComponents.css';
import './Checkout.css';
import './Account.css';

export default function Account() {
  const { t } = useTranslation();
  const location = useLocation();
  const cameFrom = (location.state as { from?: unknown } | null)?.from;
  const from = typeof cameFrom === 'string' && cameFrom.startsWith('/') ? cameFrom : null;

  const [orders, setOrders] = useState<HistoryOrder[] | null>(null);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [reloadKey, setReloadKey] = useState(0);

  const [authEmail, setAuthEmail] = useState<string | null>(getAuthToken() ? getAuthEmail() : null);
  const [initialLink] = useState(() => readEmailCodeLink(location.search));
  const startInCodeStep = !authEmail && initialLink.shouldOpenCodeStep;
  const [step, setStep] = useState<'email' | 'code'>(startInCodeStep ? 'code' : 'email');
  const [loginOpen, setLoginOpen] = useState(from !== null || startInCodeStep);
  const [loginEmail, setLoginEmail] = useState(startInCodeStep ? initialLink.email : '');
  const [loginCode, setLoginCode] = useState(startInCodeStep ? initialLink.code : '');
  const [loginError, setLoginError] = useState('');
  const [loginMessage, setLoginMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);
  const [codeExpiresIn, setCodeExpiresIn] = useState<number | null>(
    startInCodeStep ? CODE_TTL_SECONDS : null,
  );
  const codeInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!location.search) return;
    const link = readEmailCodeLink(location.search);
    if (!link.shouldOpenCodeStep) return;

    window.history.replaceState(null, '', location.pathname);
    if (authEmail) return;

    setLoginOpen(true);
    setStep('code');
    if (link.email) setLoginEmail(link.email);
    if (link.code) setLoginCode(link.code);
    setCodeExpiresIn((prev) => prev ?? CODE_TTL_SECONDS);

    const frame = window.requestAnimationFrame(() => {
      codeInputRef.current?.focus();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [location.search, location.pathname, authEmail]);

  useEffect(() => {
    if (cooldownSeconds <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSeconds((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSeconds]);

  useEffect(() => {
    if (step !== 'code' || codeExpiresIn === null || codeExpiresIn <= 0) return;
    const timer = window.setInterval(() => {
      setCodeExpiresIn((prev) => (prev === null || prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [step, codeExpiresIn]);

  useEffect(() => {
    let active = true;
    setOrders(null);
    setError('');

    if (!getAuthToken()) {
      setOrders([]);
      return () => {
        active = false;
      };
    }

    api
      .get<HistoryOrder[]>('/orders/my')
      .then(({ data }) => {
        if (active) setOrders(data);
      })
      .catch((err: { response?: { status?: number } }) => {
        if (!active) return;
        if (err.response?.status === 401) {
          clearAuth();
          setAuthEmail(null);
          setReloadKey((key) => key + 1);
          return;
        }
        setError(t('account.loadError', 'Unable to load your orders. Please try again.'));
      });

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  const toggleOrder = (orderNumber: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(orderNumber)) next.delete(orderNumber);
      else next.add(orderNumber);
      return next;
    });
  };

  const sendCode = (event?: FormEvent) => {
    event?.preventDefault();
    if (busy || cooldownSeconds > 0) return;
    const email = loginEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLoginError(t('account.errorEmail', 'Please enter a valid email address.'));
      return;
    }

    setLoginError('');
    setLoginMessage('');
    setBusy(true);
    api
      .post('/auth/request-code', { email }, { timeout: 30000, silent: true })
      .then(() => {
        setStep('code');
        setLoginCode('');
        setCooldownSeconds(60);
        setCodeExpiresIn(CODE_TTL_SECONDS);
        setLoginMessage(
          t('account.codeSent', 'We sent a 6-digit code to {email}. It is valid for 5 minutes.', {
            email,
          }),
        );
      })
      .catch((err: {
        response?: { status?: number; headers?: Record<string, unknown>; data?: { message?: string } };
      }) => {
        if (err.response?.status === 429) {
          setCooldownSeconds(Math.max(1, parseRetryAfterSeconds(err)));
          setLoginError('');
          return;
        }
        setLoginError(
          extractErrorMessage(
            err,
            t('account.sendCodeError', 'Unable to send the code. Please try again.'),
          ),
        );
      })
      .finally(() => setBusy(false));
  };

  const verifyCode = (event: FormEvent) => {
    event.preventDefault();
    if (codeExpiresIn === 0) {
      setLoginError(t('account.codeExpired', 'This code has expired. Please request a new code.'));
      return;
    }
    const code = loginCode.trim();
    if (!/^[0-9]{6}$/.test(code)) {
      setLoginError(t('account.errorCode', 'Enter the 6-digit code from the email.'));
      return;
    }

    setLoginError('');
    setBusy(true);
    api
      .post<{ token: string; email: string; role?: Role }>('/auth/verify-code', {
        email: loginEmail.trim(),
        code,
      })
      .then(({ data }) => {
        saveAuth(data.token, data.email, isRole(data.role) ? data.role : 'CUSTOMER');
        setAuthEmail(data.email);
        setLoginOpen(false);
        setStep('email');
        setLoginEmail('');
        setLoginCode('');
        setLoginMessage('');
        setCodeExpiresIn(null);
        setReloadKey((key) => key + 1);
      })
      .catch((err) =>
        setLoginError(
          extractErrorMessage(
            err,
            t('account.verifyCodeError', 'Unable to verify the code. Please try again.'),
          ),
        ),
      )
      .finally(() => setBusy(false));
  };

  const signOut = () => {
    clearAuth();
    setAuthEmail(null);
    setOrders([]);
    setExpanded(new Set());
    setError('');
    setReloadKey((key) => key + 1);
    api.post('/auth/logout').catch(() => undefined);
  };

  const latest = orders && orders.length > 0 ? orders[0] : null;

  if (from && authEmail) {
    return <Navigate to={from} replace />;
  }

  const isCodeExpired = step === 'code' && codeExpiresIn === 0;
  const focusLogin = from !== null && !authEmail;

  const loginCard =
    !authEmail && (focusLogin || (!error && orders !== null)) ? (
      <AccountLoginCard
        focusLogin={focusLogin}
        loginOpen={loginOpen}
        step={step}
        loginEmail={loginEmail}
        loginCode={loginCode}
        loginError={loginError}
        loginMessage={loginMessage}
        busy={busy}
        cooldownSeconds={cooldownSeconds}
        codeExpiresIn={codeExpiresIn}
        isCodeExpired={isCodeExpired}
        codeInputRef={codeInputRef}
        onToggleOpen={() => setLoginOpen((open) => !open)}
        onChangeEmail={setLoginEmail}
        onChangeCode={setLoginCode}
        onSendCode={sendCode}
        onVerifyCode={verifyCode}
        onAlreadyHaveCode={(remainingTtl) => {
          setStep('code');
          setLoginError('');
          setCodeExpiresIn(remainingTtl);
        }}
        onResetToEmailStep={() => {
          setStep('email');
          setLoginError('');
          setLoginMessage('');
          setCooldownSeconds(0);
          setCodeExpiresIn(null);
        }}
        t={t}
      />
    ) : null;

  return (
    <div className="checkout-page account-page">
      <div className="checkout-heading">
        <div>
          <p className="checkout-eyebrow">
            {focusLogin
              ? t('account.eyebrowAlmostThere', 'CHERRY CAKE · ALMOST THERE')
              : t('account.eyebrowMyAccount', 'CHERRY CAKE · MY ACCOUNT')}
          </p>
          <h2>
            {focusLogin ? t('account.signInToOrder', 'Sign in to order') : t('account.title', 'My account')}
          </h2>
          {(focusLogin || authEmail) && (
            <p className="checkout-subtitle">
              {focusLogin
                ? t('account.oneQuickStep', 'One quick step before your cart.')
                : t('account.ordersOverview', 'Review your order history and delivery details.')}
            </p>
          )}
        </div>
        <Link to="/menu" className="checkout-back-link">
          {t('account.browseMenu', '← Browse the menu')}
        </Link>
      </div>

      {focusLogin && (
        <div className="account-welcome">
          <span className="account-welcome-icon" aria-hidden="true">
            <img
              src="/TransparentSakuraFlower.png?v=3"
              alt=""
              className="account-welcome-logo"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/android-chrome-192x192.png';
              }}
            />
          </span>
          <div>
            <h3>{t('account.welcomeTitle', 'Sweet things take a moment ♡')}</h3>
            <p>
              {t(
                'account.welcomeText',
                'Confirm your email with a one-time code first. Then we will take you straight back to your cart, and your orders will wait for you here.',
              )}
            </p>
          </div>
        </div>
      )}

      {focusLogin && loginCard}

      {authEmail && (
        <div className="account-signed">
          <span>
            {t('account.signedInAs', 'Signed in as')} <strong>{authEmail}</strong>
          </span>
          <button type="button" className="account-toggle" onClick={signOut}>
            {t('account.signOut', 'Sign out')}
          </button>
        </div>
      )}

      {!focusLogin && error && (
        <ErrorState
          title={t('account.ordersUnavailable', 'Orders are unavailable')}
          message={error}
          onRetry={() => setReloadKey((key) => key + 1)}
          retryLabel={t('common.retry', 'Try again')}
        />
      )}

      {!focusLogin && authEmail && !error && orders === null && (
        <Loader label={t('common.loading', 'Loading…')} />
      )}

      {!focusLogin && authEmail && !error && orders !== null && orders.length === 0 && (
        <EmptyState
          title={t('account.noOrdersTitle', 'No orders yet')}
          description={t(
            'account.noOrdersText',
            'Orders associated with your signed-in email will appear here.',
          )}
          action={
            <Link to="/menu" className="account-empty-link">
              {t('account.orderSomethingSweet', 'Order something sweet')}
            </Link>
          }
        />
      )}

      {!focusLogin && authEmail && !error && orders !== null && orders.length > 0 && latest && (
        <div className="checkout-layout">
          <AccountOrderList
            orders={orders}
            expanded={expanded}
            onToggleOrder={toggleOrder}
            t={t}
          />
          <AccountProfileSidebar
            latestOrder={latest}
            ordersCount={orders.length}
            authEmail={authEmail}
            t={t}
          />
        </div>
      )}

      {!focusLogin && loginCard}
    </div>
  );
}
