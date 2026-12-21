import { useMemo, useState } from 'react';

import {
  adminApi,
  type AdminProduct,
  type AdminRegion,
} from '../../api/admin';
import type { TranslateFn } from '../../i18n/useTranslation';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Select from '../ui/Select';
import { errorText, formatMoney } from './adminUtils';

type PricesTabProps = {
  t: TranslateFn;
  products: AdminProduct[];
  regions: AdminRegion[];
  canEdit: boolean;
  onProduct: (product: AdminProduct) => void;
  onFlash: (message: string) => void;
};

export default function PricesTab({
  t,
  products,
  regions,
  canEdit,
  onProduct,
  onFlash,
}: PricesTabProps) {
  const [regionCode, setRegionCode] = useState(regions[0]?.code ?? '');
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState('');

  const region = useMemo(
    () => regions.find((item) => item.code === regionCode),
    [regions, regionCode],
  );

  const regionOptions = regions.map((item) => ({
    value: item.code,
    label: `${item.code} · ${item.name} (${item.currencyCode}, ${t('admin.vatShort', 'VAT')} ${Math.round(item.vatRate * 100)}%)`,
  }));

  const savePrice = async (product: AdminProduct, current: { price: number; inStock: boolean }) => {
    const draft = drafts[product.id];
    const price = draft === undefined ? current.price : Number(draft);
    if (Number.isNaN(price) || price < 0) {
      setError(t('admin.errorPrice', 'Enter a price of 0 or more.'));
      return;
    }
    setBusyId(product.id);
    setError('');
    try {
      onProduct(await adminApi.updatePrice(product.id, regionCode, { price, inStock: current.inStock }));
      setDrafts((all) => {
        const next = { ...all };
        delete next[product.id];
        return next;
      });
      onFlash(
        t('admin.priceSaved', 'Price of "{name}" in {region} saved.', {
          name: product.name,
          region: regionCode,
        }),
      );
    } catch (err) {
      setError(errorText(err, t('common.error', 'Something went wrong. Please try again.')));
    } finally {
      setBusyId(null);
    }
  };

  const toggleStock = async (product: AdminProduct, inStock: boolean) => {
    setBusyId(product.id);
    setError('');
    try {
      onProduct(await adminApi.updateAvailability(product.id, regionCode, inStock));
      onFlash(
        inStock
          ? t('admin.markedInStock', '"{name}" is now in stock in {region}.', {
              name: product.name,
              region: regionCode,
            })
          : t('admin.markedOutOfStock', '"{name}" is now out of stock in {region}.', {
              name: product.name,
              region: regionCode,
            }),
      );
    } catch (err) {
      setError(errorText(err, t('common.error', 'Something went wrong. Please try again.')));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="admin-card">
      <div className="admin-card-head">
        <h2>{t('admin.pricesTitle', 'Prices and availability by region')}</h2>
        <div className="admin-region-select">
          <Select
            id="admin-price-region"
            label={t('admin.region', 'Region')}
            options={regionOptions}
            value={regionCode}
            onChange={(event) => {
              setRegionCode(event.target.value);
              setDrafts({});
            }}
          />
        </div>
      </div>
      <p className="admin-muted">
        {t(
          'admin.pricesHint',
          'Prices are stored in conventional units (CU) and converted with the region exchange rate; the customer sees the local price.',
        )}
      </p>
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
      <div className="admin-table-wrap">
        <table className="admin-table" data-testid="admin-prices-table">
          <thead>
            <tr>
              <th scope="col">{t('admin.colProduct', 'Product')}</th>
              <th scope="col">{t('admin.colPriceCu', 'Price (CU)')}</th>
              <th scope="col">{t('admin.colLocalPrice', 'Customer price')}</th>
              <th scope="col">{t('admin.colInStock', 'In stock')}</th>
              {canEdit && <th scope="col">{t('admin.colActions', 'Actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const current = product.prices.find((price) => price.regionCode === regionCode);
              if (!current) {
                return (
                  <tr key={product.id}>
                    <td>{product.name}</td>
                    <td colSpan={canEdit ? 4 : 3} className="admin-muted">
                      {t('admin.noPriceInRegion', 'Not sold in this region')}
                    </td>
                  </tr>
                );
              }
              const draft = drafts[product.id];
              const busy = busyId === product.id;
              return (
                <tr key={product.id}>
                  <td>{product.name}</td>
                  <td>
                    {canEdit ? (
                      <input
                        className="admin-price-input"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        step="0.01"
                        aria-label={t('admin.priceInputAria', 'Price of {name} in conventional units', {
                          name: product.name,
                        })}
                        value={draft ?? String(current.price)}
                        onChange={(event) => setDrafts({ ...drafts, [product.id]: event.target.value })}
                        disabled={busy}
                      />
                    ) : (
                      current.price.toFixed(2)
                    )}
                  </td>
                  <td>
                    {region ? formatMoney(current.localPrice, region.currencyCode) : current.localPrice.toFixed(2)}
                  </td>
                  <td>
                    {canEdit ? (
                      <label className="admin-switch">
                        <input
                          type="checkbox"
                          checked={current.inStock}
                          disabled={busy}
                          onChange={(event) => toggleStock(product, event.target.checked)}
                          aria-label={t('admin.stockToggleAria', '{name} in stock in {region}', {
                            name: product.name,
                            region: regionCode,
                          })}
                        />
                        <span>{current.inStock ? t('admin.inStock', 'Yes') : t('admin.outOfStock', 'No')}</span>
                      </label>
                    ) : (
                      <Badge variant={current.inStock ? 'success' : 'error'}>
                        {current.inStock ? t('admin.inStock', 'Yes') : t('admin.outOfStock', 'No')}
                      </Badge>
                    )}
                  </td>
                  {canEdit && (
                    <td className="admin-actions">
                      <Button
                        type="button"
                        variant="secondary"
                        loading={busy}
                        loadingLabel={t('common.loading', 'Loading...')}
                        disabled={draft === undefined || draft === String(current.price)}
                        onClick={() => savePrice(product, current)}
                      >
                        {t('common.save', 'Save')}
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
