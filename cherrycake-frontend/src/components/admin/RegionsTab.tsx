import { useState } from 'react';
import type { FormEvent } from 'react';

import { adminApi, type AdminRegion } from '../../api/admin';
import type { TranslateFn } from '../../i18n/useTranslation';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { errorText } from './adminUtils';

type RegionsTabProps = {
  t: TranslateFn;
  regions: AdminRegion[];
  canEdit: boolean;
  onChanged: () => void;
  onFlash: (message: string) => void;
};

export default function RegionsTab({
  t,
  regions,
  canEdit,
  onChanged,
  onFlash,
}: RegionsTabProps) {
  const [editing, setEditing] = useState<AdminRegion | null>(null);
  const [vatPercent, setVatPercent] = useState('');
  const [exchangeRate, setExchangeRate] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const startEdit = (region: AdminRegion) => {
    setEditing(region);
    setVatPercent(String(Math.round(region.vatRate * 10000) / 100));
    setExchangeRate(String(region.exchangeRate));
    setError('');
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;
    const vat = Number(vatPercent);
    const rate = Number(exchangeRate);
    if (Number.isNaN(vat) || vat < 0 || vat >= 100) {
      setError(t('admin.errorVat', 'VAT must be between 0 and 99.99 percent.'));
      return;
    }
    if (Number.isNaN(rate) || rate <= 0) {
      setError(t('admin.errorExchangeRate', 'The exchange rate must be greater than 0.'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      await adminApi.updateRegion(editing.code, {
        vatRate: Math.round(vat * 100) / 10000,
        exchangeRate: Math.round(rate * 10000) / 10000,
      });
      onFlash(t('admin.regionSaved', 'Region {code} saved.', { code: editing.code }));
      setEditing(null);
      onChanged();
    } catch (err) {
      setError(errorText(err, t('common.error', 'Something went wrong. Please try again.')));
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="admin-card">
      <h2>{t('admin.regionsTitle', 'Regions, VAT and exchange rates')}</h2>
      <p className="admin-muted">
        {t(
          'admin.regionsHint',
          'The exchange rate says how much local currency one conventional unit (CU) is worth. Changes apply to the menu and the cart immediately; placed orders keep their totals.',
        )}
      </p>
      <div className="admin-table-wrap">
        <table className="admin-table" data-testid="admin-regions-table">
          <thead>
            <tr>
              <th scope="col">{t('admin.colCode', 'Code')}</th>
              <th scope="col">{t('admin.colCountry', 'Country')}</th>
              <th scope="col">{t('admin.colCurrency', 'Currency')}</th>
              <th scope="col">{t('admin.colVat', 'VAT')}</th>
              <th scope="col">{t('admin.colExchangeRate', 'Rate per CU')}</th>
              {canEdit && <th scope="col">{t('admin.colActions', 'Actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {regions.map((region) => (
              <tr key={region.code}>
                <td>
                  <strong>{region.code}</strong>
                </td>
                <td>{region.name}</td>
                <td>
                  {region.currencyCode} ({region.currencySymbol})
                </td>
                <td>{(region.vatRate * 100).toFixed(2)}%</td>
                <td>{region.exchangeRate}</td>
                {canEdit && (
                  <td className="admin-actions">
                    <button type="button" className="admin-link" onClick={() => startEdit(region)}>
                      {t('common.edit', 'Edit')}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canEdit && editing && (
        <form className="admin-form" onSubmit={submit}>
          <h3>
            {t('admin.editRegion', 'Edit {name} ({code})', { name: editing.name, code: editing.code })}
          </h3>
          <Input
            id="admin-region-vat"
            label={t('admin.vatPercent', 'VAT, %')}
            type="number"
            inputMode="decimal"
            min={0}
            max={99.99}
            step="0.01"
            value={vatPercent}
            onChange={(event) => setVatPercent(event.target.value)}
          />
          <Input
            id="admin-region-rate"
            label={t('admin.exchangeRate', 'Local currency per CU')}
            type="number"
            inputMode="decimal"
            min={0.0001}
            step="0.0001"
            value={exchangeRate}
            onChange={(event) => setExchangeRate(event.target.value)}
          />
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="admin-form-actions">
            <Button type="submit" loading={busy} loadingLabel={t('common.loading', 'Loading...')}>
              {t('common.save', 'Save')}
            </Button>
            <Button type="button" variant="secondary" onClick={() => setEditing(null)}>
              {t('common.cancel', 'Cancel')}
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}
