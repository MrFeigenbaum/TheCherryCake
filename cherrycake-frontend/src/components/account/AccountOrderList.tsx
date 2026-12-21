import Badge from '../ui/Badge';
import { translateProductName } from '../../i18n/catalog';
import type { TranslateFn } from '../../i18n/useTranslation';
import { formatDate, formatMoney, type HistoryOrder } from './accountUtils';

interface AccountOrderListProps {
  orders: HistoryOrder[];
  expanded: Set<string>;
  onToggleOrder: (orderNumber: string) => void;
  t: TranslateFn;
}

export function AccountOrderList({
  orders,
  expanded,
  onToggleOrder,
  t,
}: AccountOrderListProps) {
  return (
    <section className="account-main">
      <div className="account-list-top">
        <h3>{t('account.orderHistory', 'Order history')}</h3>
        <span className="checkout-summary-count">
          {orders.length === 1
            ? t('account.orderCountOne', '{count} order', { count: orders.length })
            : t('account.orderCount', '{count} orders', { count: orders.length })}
        </span>
      </div>

      <div className="account-orders">
        {orders.map((order) => {
          const isOpen = expanded.has(order.orderNumber);
          const detailsId = `account-order-${order.orderNumber}`;
          return (
            <article className="account-order" key={order.orderNumber}>
              <div className="account-order-head">
                <div className="account-order-id">
                  <strong>{order.orderNumber}</strong>
                  <span>
                    {t('account.placedFor', 'Placed {placed} · For {date}', {
                      placed: formatDate(order.createdAt),
                      date: formatDate(order.orderDate),
                    })}
                  </span>
                </div>
                <div className="account-order-side">
                  {order.fulfillmentType && (
                    <Badge>
                      {order.fulfillmentType === 'DELIVERY'
                        ? t('account.delivery', 'Delivery')
                        : t('account.pickup', 'Pickup')}
                    </Badge>
                  )}
                  <Badge>{order.region}</Badge>
                  <strong className="account-order-total">
                    {formatMoney(order.total, order.currencyCode)}
                  </strong>
                </div>
              </div>

              <p className="account-order-preview">
                {order.items
                  .map((item) => `${translateProductName(t, item.productName)} × ${item.quantity}`)
                  .join(', ')}
              </p>

              <button
                type="button"
                className="account-toggle"
                aria-expanded={isOpen}
                aria-controls={detailsId}
                onClick={() => onToggleOrder(order.orderNumber)}
              >
                {isOpen
                  ? t('account.hideDetails', 'Hide details')
                  : t('account.showDetails', 'Show details')}
              </button>

              {isOpen && (
                <div className="account-order-details" id={detailsId}>
                  {order.items.map((item, index) => (
                    <div className="checkout-summary-product" key={`${item.productId}-${index}`}>
                      <div className="checkout-product-info">
                        <strong>{translateProductName(t, item.productName)}</strong>
                        <span>
                          {t('account.itemLine', '× {quantity} · {price} each', {
                            quantity: item.quantity,
                            price: formatMoney(item.unitPrice, order.currencyCode),
                          })}
                        </span>
                        {item.modifiersPrice > 0 && (
                          <small>
                            {t('account.optionsLine', 'Options: +{price} each', {
                              price: formatMoney(item.modifiersPrice, order.currencyCode),
                            })}
                          </small>
                        )}
                      </div>
                      <strong className="checkout-product-price">
                        {formatMoney(item.lineTotal, order.currencyCode)}
                      </strong>
                    </div>
                  ))}
                  <div className="checkout-summary-line">
                    <span>{t('account.subtotal', 'Subtotal')}</span>
                    <strong>{formatMoney(order.subtotal, order.currencyCode)}</strong>
                  </div>
                  <div className="checkout-summary-line">
                    <span>
                      {t('account.vat', 'VAT ({rate}%)', { rate: Math.round(order.vatRate * 100) })}
                    </span>
                    <strong>{formatMoney(order.vatAmount, order.currencyCode)}</strong>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="checkout-summary-line">
                      <span>
                        {t('account.discount', 'Discount ({rate}%)', {
                          rate: Math.round(order.discountRate * 100),
                        })}
                      </span>
                      <strong>-{formatMoney(order.discountAmount, order.currencyCode)}</strong>
                    </div>
                  )}
                  {order.deliveryFee > 0 && (
                    <div className="checkout-summary-line">
                      <span>{t('account.delivery', 'Delivery')}</span>
                      <strong>{formatMoney(order.deliveryFee, order.currencyCode)}</strong>
                    </div>
                  )}
                  <div className="checkout-summary-total">
                    <span>{t('account.total', 'Total')}</span>
                    <strong>{formatMoney(order.total, order.currencyCode)}</strong>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
