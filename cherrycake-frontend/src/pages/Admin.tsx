import { useState } from 'react';

import CatalogTab from '../components/admin/CatalogTab';
import PricesTab from '../components/admin/PricesTab';
import RegionsTab from '../components/admin/RegionsTab';
import UsersTab from '../components/admin/UsersTab';
import { roleLabel, type AdminTab } from '../components/admin/adminUtils';
import Badge from '../components/ui/Badge';
import ErrorState from '../components/ui/ErrorState';
import Loader from '../components/ui/Loader';
import { useAdminData } from '../hooks/useAdminData';
import { useAuthRole } from '../hooks/useAuthRole';
import { useTranslation } from '../i18n/useTranslation';

import './Admin.css';

/**
 * Admin panel shell: delegates catalog, regional pricing, region VAT/rates, and user RBAC tabs
 * to dedicated components while coordinating shared admin data via useAdminData.
 */
export default function Admin() {
  const { t } = useTranslation();
  const { role, email, canEditPrices, isAdmin } = useAuthRole();
  const [tab, setTab] = useState<AdminTab>('catalog');
  const {
    categories,
    products,
    regions,
    users,
    loading,
    loadError,
    notice,
    reload,
    replaceProduct,
    flash,
  } = useAdminData(t);

  const tabs: { key: AdminTab; label: string }[] = [
    { key: 'catalog', label: t('admin.tabCatalog', 'Catalog') },
    { key: 'prices', label: t('admin.tabPrices', 'Prices & availability') },
    { key: 'regions', label: t('admin.tabRegions', 'Regions & VAT') },
    { key: 'users', label: t('admin.tabUsers', 'Users & roles') },
  ];

  return (
    <div className="admin-page" data-testid="admin-page">
      <header className="admin-head">
        <div>
          <p className="admin-eyebrow">{t('admin.eyebrow', 'Cherry Cake · Administration')}</p>
          <h1>{t('admin.title', 'Admin panel')}</h1>
          <p className="admin-whoami">
            {t('admin.signedInAs', 'Signed in as {email}', { email: email ?? '' })} ·{' '}
            <Badge variant={isAdmin ? 'success' : canEditPrices ? 'warning' : 'neutral'}>
              {roleLabel(t, role)}
            </Badge>
          </p>
        </div>
        {!canEditPrices && (
          <p className="admin-readonly" role="status">
            {t(
              'admin.readOnly',
              'Read-only access: ask an administrator for the STAFF or ADMIN role to edit.',
            )}
          </p>
        )}
      </header>

      <nav className="admin-tabs" aria-label={t('admin.tabsAria', 'Admin sections')}>
        {tabs.map((item) => (
          <button
            key={item.key}
            type="button"
            className={`admin-tab${tab === item.key ? ' admin-tab--active' : ''}`}
            aria-current={tab === item.key ? 'page' : undefined}
            onClick={() => setTab(item.key)}
            data-testid={`admin-tab-${item.key}`}
          >
            {item.label}
          </button>
        ))}
      </nav>

      {notice && (
        <p className="admin-notice" role="status">
          {notice}
        </p>
      )}

      {loading ? (
        <Loader label={t('common.loading', 'Loading…')} />
      ) : loadError ? (
        <ErrorState
          title={t('ui.errorTitle', 'Something went wrong')}
          message={loadError}
          onRetry={reload}
          retryLabel={t('common.retry', 'Try again')}
        />
      ) : (
        <>
          {tab === 'catalog' && (
            <CatalogTab
              t={t}
              categories={categories}
              products={products}
              canEdit={isAdmin}
              onChanged={reload}
              onFlash={flash}
            />
          )}
          {tab === 'prices' && (
            <PricesTab
              t={t}
              products={products}
              regions={regions}
              canEdit={canEditPrices}
              onProduct={replaceProduct}
              onFlash={flash}
            />
          )}
          {tab === 'regions' && (
            <RegionsTab
              t={t}
              regions={regions}
              canEdit={isAdmin}
              onChanged={reload}
              onFlash={flash}
            />
          )}
          {tab === 'users' && (
            <UsersTab
              t={t}
              users={users}
              canEdit={isAdmin}
              selfEmail={email}
              onChanged={reload}
              onFlash={flash}
            />
          )}
        </>
      )}
    </div>
  );
}
