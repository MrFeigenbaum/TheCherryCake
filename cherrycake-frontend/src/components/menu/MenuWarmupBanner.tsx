import Button from '../ui/Button';
import type { TranslateFn } from '../../i18n/useTranslation';
import { formatDbClock } from './menuTypes';

interface MenuWarmupBannerProps {
  remainingSeconds: number;
  elapsedSeconds: number;
  progressPercent: number;
  isAutoRetrying: boolean;
  retryCountdown: number;
  onCheckNow: () => void;
  t: TranslateFn;
}

export function MenuWarmupBanner({
  remainingSeconds,
  elapsedSeconds,
  progressPercent,
  isAutoRetrying,
  retryCountdown,
  onCheckNow,
  t,
}: MenuWarmupBannerProps) {
  return (
    <>
      <div className="cc-menu-db-timer" role="status" aria-live="polite">
        <div className="cc-menu-db-timer-head">
          <div className="cc-menu-db-title-wrap">
            <span className="cc-menu-db-beacon" aria-hidden="true" />
            <h3 className="cc-menu-db-title">
              {t('menu.dbWakingTitle', 'Waking up the Database & Menu')}
            </h3>
          </div>
          <span className="cc-menu-db-countdown">
            {remainingSeconds > 0
              ? t('menu.dbEstimatedRemaining', '~{time} remaining', {
                  time: formatDbClock(remainingSeconds),
                })
              : t('menu.dbFinalizing', 'Finalizing DB connection ({time})', {
                  time: formatDbClock(elapsedSeconds),
                })}
          </span>
        </div>

        <div className="cc-menu-db-progress-track" aria-hidden="true">
          <div
            className="cc-menu-db-progress-fill"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="cc-menu-db-timer-foot">
          <span>
            {isAutoRetrying
              ? t(
                  'menu.dbRetryingIn',
                  'PostgreSQL is still booting - checking again in {seconds}s…',
                  { seconds: String(retryCountdown) },
                )
              : t(
                  'menu.dbConnecting',
                  'Starting cloud server & loading today’s artisanal pastries…',
                )}
          </span>
          <Button type="button" variant="secondary" onClick={onCheckNow}>
            {t('menu.dbCheckNow', 'Check Now')}
          </Button>
        </div>
      </div>

      {Array.from({ length: 4 }).map((_, idx) => (
        <div key={idx} className="cc-menu-skeleton-card" aria-hidden="true" />
      ))}
    </>
  );
}
