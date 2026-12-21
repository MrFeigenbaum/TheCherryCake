import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  clearCart,
  closeCartDrawer,
  isCartItem,
  removeItem,
  updateQuantity,
  type AppDispatch,
  type RootState,
} from '../../store';
import useTranslation from '../../i18n/useTranslation';
import { translateProductName } from '../../i18n/catalog';
import CustomSelect from '../ui/CustomSelect';
import './CartDrawer.css';

type FulfillmentMode = 'PICKUP' | 'DELIVERY';

export function CartDrawer() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isOpen = useSelector((state: RootState) => Boolean(state.ui?.isCartDrawerOpen));
  const rawCartItems = useSelector((state: RootState) => state.cart?.items ?? []);
  const cartItems = rawCartItems.filter(isCartItem);
  const regionCode = useSelector((state: RootState) => state.region?.code || 'UZB');
  const regions = useSelector((state: RootState) => state.region?.regions ?? []);
  const currentRegion = regions.find((r) => r.code === regionCode) || {
    currencySymbol: "so'm",
    vatRate: 0.15,
  };
  const currencySymbol = currentRegion.currencySymbol || "so'm";
  const rawVatRate = currentRegion.vatRate ?? 0.15;
  const normalizedVat = rawVatRate > 1 ? rawVatRate / 100 : rawVatRate;

  const [fulfillment, setFulfillment] = useState<FulfillmentMode>('PICKUP');
  const [pickupHub, setPickupHub] = useState('hub-central');
  const [deliveryZone, setDeliveryZone] = useState('zone-standard');

  const formatPrice = (amount: number): string => {
    const num = Number(amount) || 0;
    return `${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currencySymbol}`;
  };

  const subtotal = cartItems.reduce((acc, item) => acc + (item.unitPrice || 0) * (item.quantity || 1), 0);
  const vatAmount = subtotal * normalizedVat;
  const baseDeliveryFee = regionCode === 'UZB' ? 25000 : 5;
  const deliveryFee =
    fulfillment === 'DELIVERY'
      ? deliveryZone === 'zone-express'
        ? baseDeliveryFee * 1.5
        : baseDeliveryFee
      : 0;
  const grandTotal = subtotal + vatAmount + deliveryFee;

  return (
    <div className={`cc-cart-drawer-root ${isOpen ? 'is-open' : ''}`}>
      <div
        className="cart-overlay active cc-cart-overlay"
        onClick={() => dispatch(closeCartDrawer())}
        aria-hidden="true"
      />

      <aside
        className={`cart-drawer cc-cart-drawer-panel ${isOpen ? 'open' : ''}`}
        id="cartDrawer"
        aria-label="Shopping Bag"
      >
        <div className="cart-drawer-header cc-cart-drawer-header">
          <div className="cc-cart-drawer-title-group">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--sakura-pink)"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <h3>{t('cart.title', 'Your Sweet Bag')}</h3>
            <span className="cc-cart-drawer-count">
              {cartItems.reduce((acc, i) => acc + (i.quantity || 1), 0)} {t('reports.ordersCount', 'items')}
            </span>
          </div>

          <button
            type="button"
            className="drawer-close-btn cc-cart-drawer-close"
            onClick={() => dispatch(closeCartDrawer())}
            aria-label="Close bag"
          >
            &times;
          </button>
        </div>

        <div className="cart-drawer-body cc-cart-drawer-body">
          <div className="cc-cart-fulfillment-card">
            <div className="cc-cart-fulfillment-label">
              {t('cart.fulfillment', 'Order Fulfillment')}
            </div>

            <div className="cc-cart-fulfillment-tabs">
              <button
                type="button"
                className={`cc-cart-fulfillment-tab ${fulfillment === 'PICKUP' ? 'is-active' : ''}`}
                onClick={() => setFulfillment('PICKUP')}
              >
                {t('cart.pickup', 'Flagship Pickup')}
              </button>
              <button
                type="button"
                className={`cc-cart-fulfillment-tab ${fulfillment === 'DELIVERY' ? 'is-active' : ''}`}
                onClick={() => setFulfillment('DELIVERY')}
              >
                {t('cart.delivery', 'Courier Delivery')}
              </button>
            </div>

            {fulfillment === 'PICKUP' ? (
              <CustomSelect
                compact
                ariaLabel={t('cart.pickup', 'Flagship Pickup')}
                value={pickupHub}
                onChange={setPickupHub}
                options={[
                  {
                    value: 'hub-central',
                    label: t('cart.hubCentral', 'Tashkent Central Flagship (Amir Timur Ave, 12)'),
                  },
                  {
                    value: 'hub-samarkand',
                    label: t('cart.hubSamarkand', 'Samarkand Boutique Hub (Registan Plaza, 4)'),
                  },
                  {
                    value: 'hub-bukhara',
                    label: t('cart.hubBukhara', 'Bukhara Old City Pâtisserie (Lyabi Khauz, 1)'),
                  },
                ]}
              />
            ) : (
              <CustomSelect
                compact
                ariaLabel={t('cart.delivery', 'Courier Delivery')}
                value={deliveryZone}
                onChange={setDeliveryZone}
                options={[
                  {
                    value: 'zone-standard',
                    label: t('cart.zoneStandard', 'City Center Zone'),
                    meta: `+${formatPrice(baseDeliveryFee)}`,
                  },
                  {
                    value: 'zone-express',
                    label: t('cart.zoneExpress', 'Metropolitan Express'),
                    meta: `+${formatPrice(baseDeliveryFee * 1.5)}`,
                  },
                ]}
              />
            )}
          </div>

          {cartItems.length === 0 ? (
            <div className="cc-cart-empty">
              <span className="cc-cart-empty-emoji">🍰</span>
              <div className="cc-cart-empty-title">
                {t('cart.emptyTitle', 'Your bag is empty')}
              </div>
              <p>
                {t('cart.emptyText', 'Add artisanal cakes and handcrafted delicacies to enjoy prompt confectionery fulfillment.')}
              </p>
            </div>
          ) : (
            <div className="cc-cart-items-list">
              {cartItems.map((item, idx) => {
                const itemKey = item.id || item.productId || idx;
                const itemTarget = item.id || item.productId;
                const unitPrice = item.unitPrice || 0;
                const itemTotal = unitPrice * (item.quantity || 1);
                const thumbSrc = item.imageUrl || item.photoUrl;
                const displayName = translateProductName(t, item.name);

                return (
                  <div key={itemKey} className="cc-cart-item-card">
                    <div className="cc-cart-item-thumb">
                      {thumbSrc ? (
                        <img src={thumbSrc} alt={displayName} />
                      ) : (
                        <span>🍰</span>
                      )}
                    </div>

                    <div className="cc-cart-item-info">
                      <div className="cc-cart-item-name">{displayName}</div>
                      <div className="cc-cart-item-price">{formatPrice(itemTotal)}</div>
                    </div>

                    <div className="cc-cart-item-controls">
                      <button
                        type="button"
                        className="cc-cart-item-remove"
                        onClick={() => dispatch(removeItem(itemTarget))}
                        title="Remove item"
                      >
                        ✕
                      </button>

                      <div className="cc-cart-item-stepper">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.quantity > 1) {
                              dispatch(updateQuantity({ id: item.id, productId: item.productId, quantity: item.quantity - 1 }));
                            } else {
                              dispatch(removeItem(itemTarget));
                            }
                          }}
                        >
                          &minus;
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            dispatch(updateQuantity({ id: item.id, productId: item.productId, quantity: item.quantity + 1 }))
                          }
                        >
                          &#43;
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-drawer-footer cc-cart-drawer-footer">
            <div className="cc-cart-summary-row">
              <span>{t('cart.subtotal', 'Subtotal')}:</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="cc-cart-summary-row">
              <span>{t('cart.vat', 'VAT ({rate}%)', { rate: Math.round(normalizedVat * 100) })}:</span>
              <span>{formatPrice(vatAmount)}</span>
            </div>
            {fulfillment === 'DELIVERY' && (
              <div className="cc-cart-summary-row">
                <span>{t('cart.deliveryFee', 'Courier Delivery')}:</span>
                <span>{formatPrice(deliveryFee)}</span>
              </div>
            )}
            <div className="cc-cart-summary-total">
              <span>{t('cart.total', 'Total')}:</span>
              <span className="cc-cart-summary-total-amount">{formatPrice(grandTotal)}</span>
            </div>

            <button
              type="button"
              className="btn-checkout cc-cart-checkout-btn"
              onClick={() => {
                dispatch(closeCartDrawer());
                navigate('/checkout');
              }}
            >
              <span>{t('cart.checkoutBtn', 'Proceed to Checkout')}</span>
              <span>&rarr;</span>
            </button>

            <button
              type="button"
              className="cc-cart-view-full-btn"
              onClick={() => {
                dispatch(closeCartDrawer());
                navigate('/cart');
              }}
            >
              {t('cart.viewFullCart', 'View Full Cart')}
            </button>

            <button
              type="button"
              className="cc-cart-clear-btn"
              onClick={() => dispatch(clearCart())}
            >
              {t('cart.clear', 'Empty Bag')}
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
