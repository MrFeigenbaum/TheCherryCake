import { Link } from 'react-router-dom';
import type { TranslateFn } from '../../i18n/useTranslation';
import { formatDate, initials, type HistoryOrder } from './accountUtils';

interface AccountProfileSidebarProps {
  latestOrder: HistoryOrder;
  ordersCount: number;
  authEmail: string | null;
  t: TranslateFn;
}

export function AccountProfileSidebar({
  latestOrder,
  ordersCount,
  authEmail,
  t,
}: AccountProfileSidebarProps) {
  return (
    <aside className="checkout-summary account-profile">
      <div className="account-avatar" aria-hidden="true">
        {initials(latestOrder.customer.name) || '♡'}
      </div>
      <h3>{latestOrder.customer.name}</h3>
      <p className="account-profile-line">{latestOrder.customer.phone}</p>
      <p className="account-profile-line">{authEmail ?? latestOrder.customer.email}</p>

      <div className="account-stats">
        <div>
          <strong>{ordersCount}</strong>
          <span>
            {ordersCount === 1
              ? t('account.statOrder', 'Order')
              : t('account.statOrders', 'Orders')}
          </span>
        </div>
        <div>
          <strong>{formatDate(latestOrder.createdAt)}</strong>
          <span>{t('account.lastOrder', 'Last order')}</span>
        </div>
      </div>

      <div className="checkout-summary-footer">
        <div className="checkout-summary-note">
          <span>♡</span>
          <p>
            {t(
              'account.historyNote',
              'Your order history is available only while you are signed in.',
            )}
          </p>
        </div>
        <Link to="/menu" className="checkout-edit-cart">
          {t('account.orderAgain', 'Order again')}
        </Link>
      </div>
    </aside>
  );
}
