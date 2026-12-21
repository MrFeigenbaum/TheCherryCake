import { Link } from 'react-router-dom';
import { getProductImage } from '../../constants/productImages';
import { translateProductName } from '../../i18n/catalog';
import type { TranslateFn } from '../../i18n/useTranslation';
import type { CartItem } from '../../store';
import { formatMoney, type Calculation } from './checkoutTypes';

interface CheckoutOrderSummaryProps {
  items: CartItem[];
  calculation: Calculation | null;
  calcError: string;
  t: TranslateFn;
}

export function CheckoutOrderSummary({
  items,
  calculation,
  calcError,
  t,
}: CheckoutOrderSummaryProps) {
  return (
    <aside className="checkout-summary">
      <div className="checkout-summary-top">
        <h3>{t('checkout.summaryTitle', 'Order summary')}</h3>
        <span className="checkout-summary-count">
          {items.length === 1
            ? t('checkout.itemCountOne', '{count} item', { count: items.length })
            : t('checkout.itemCount', '{count} items', { count: items.length })}
        </span>
      </div>

      {calcError && (
        <p role="alert" className="checkout-field-error">
          {calcError}
        </p>
      )}
      {!calculation && !calcError && <p>{t('checkout.calculating', 'Calculating...')}</p>}

      {calculation && (
        <>
          <div className="checkout-summary-items">
            {items.map((item) => {
              const line = calculation.items.find((entry) => entry.productId === item.productId);
              const displayName = translateProductName(t, item.name);
              return (
                <div className="checkout-summary-product" key={item.id}>
                  <img
                    src={item.imageUrl ?? item.photoUrl ?? getProductImage(item.name)}
                    alt={displayName}
                    className="checkout-product-thumb"
                  />
                  <div className="checkout-product-info">
                    <strong>{displayName}</strong>
                    <span className="checkout-product-qty">× {item.quantity}</span>
                  </div>
                  {line && (
                    <strong className="checkout-product-price">
                      {formatMoney(line.lineTotal, calculation.currencyCode)}
                    </strong>
                  )}
                </div>
              );
            })}
          </div>
          <div className="checkout-summary-line">
            <span>{t('checkout.subtotal', 'Subtotal')}</span>
            <strong>{formatMoney(calculation.subtotal, calculation.currencyCode)}</strong>
          </div>
          <div className="checkout-summary-line">
            <span>
              {t('checkout.vat', 'VAT ({rate}%)', { rate: Math.round(calculation.vatRate * 100) })}
            </span>
            <strong>{formatMoney(calculation.vatAmount, calculation.currencyCode)}</strong>
          </div>
          <div className="checkout-summary-line">
            <span>{t('checkout.amountInclVat', 'Amount including VAT')}</span>
            <strong>{formatMoney(calculation.amountInclVat, calculation.currencyCode)}</strong>
          </div>
          {calculation.discountAmount > 0 && (
            <div className="checkout-summary-line">
              <span>
                {t('checkout.discount', 'Discount ({rate}%)', {
                  rate: Math.round(calculation.discountRate * 100),
                })}
              </span>
              <strong>-{formatMoney(calculation.discountAmount, calculation.currencyCode)}</strong>
            </div>
          )}
          {calculation.deliveryFee > 0 && (
            <div className="checkout-summary-line">
              <span>{t('checkout.deliveryFee', 'Delivery')}</span>
              <strong>{formatMoney(calculation.deliveryFee, calculation.currencyCode)}</strong>
            </div>
          )}
          <div className="checkout-summary-total">
            <span>{t('checkout.total', 'Total')}</span>
            <strong>{formatMoney(calculation.total, calculation.currencyCode)}</strong>
          </div>
        </>
      )}

      <div className="checkout-summary-footer">
        <div className="checkout-summary-note">
          <span>♡</span>
          <p>{t('checkout.summaryNote', 'Freshly made with love. Thank you for choosing Cherry Cake!')}</p>
        </div>
        <Link to="/menu" className="checkout-edit-cart">
          {t('checkout.continueShopping', 'Continue shopping')}
        </Link>
      </div>
    </aside>
  );
}
