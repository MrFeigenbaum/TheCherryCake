import { Fragment } from 'react';
import { Link } from 'react-router-dom';

import { useTranslation } from '../i18n/useTranslation';
import { todayString, type PlacedOrder } from '../components/checkout/checkoutTypes';
import { useCheckoutState } from '../components/checkout/useCheckoutState';
import { CheckoutContactStep } from '../components/checkout/CheckoutContactStep';
import { CheckoutDeliveryStep } from '../components/checkout/CheckoutDeliveryStep';
import { CheckoutConfirmStep } from '../components/checkout/CheckoutConfirmStep';
import { CheckoutOrderSummary } from '../components/checkout/CheckoutOrderSummary';
import './Checkout.css';

export type { PlacedOrder };

export default function Checkout() {
  const { t } = useTranslation();
  const state = useCheckoutState(t);

  const steps = [
    t('checkout.stepContact', 'Contact'),
    t('checkout.stepOrderDate', 'Order date'),
    t('checkout.stepConfirm', 'Confirm'),
  ];

  if (state.items.length === 0) {
    return (
      <div className="checkout-page">
        <div className="checkout-heading">
          <div>
            <p className="checkout-eyebrow">{t('checkout.eyebrow', 'CHERRY CAKE · YOUR ORDER')}</p>
            <h2>{t('checkout.emptyTitle', 'Your cart is empty')}</h2>
            <p className="checkout-subtitle">
              {t('checkout.emptyText', 'Add something sweet to your cart before checking out.')}
            </p>
          </div>
          <Link to="/menu" className="checkout-back-link">
            ← {t('checkout.browseMenu', 'Browse the menu')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-heading">
        <div>
          <p className="checkout-eyebrow">{t('checkout.eyebrow', 'CHERRY CAKE · YOUR ORDER')}</p>
          <h2>{t('checkout.title', 'Checkout')}</h2>
          <p className="checkout-subtitle">
            {t('checkout.subtitle', 'A few details, then your sweet moment is on its way.')}
          </p>
        </div>
        <Link to="/cart" className="checkout-back-link">
          ← {t('checkout.backToCart', 'Back to cart')}
        </Link>
      </div>

      <div className="checkout-layout">
        <section className="checkout-main">
          <div className="checkout-stepper" aria-label={t('checkout.progressAria', 'Checkout progress')}>
            {steps.map((label, index) => (
              <Fragment key={label}>
                <div className={`checkout-step ${index === state.step ? 'is-active' : ''} ${index < state.step ? 'is-done' : ''}`}>
                  <span className="checkout-step-number">{index < state.step ? '✓' : index + 1}</span>
                  <span className="checkout-step-label">{label}</span>
                </div>
                {index < steps.length - 1 && (
                  <span className={`checkout-step-rail ${index < state.step ? 'is-done' : ''}`} aria-hidden="true" />
                )}
              </Fragment>
            ))}
          </div>

          <form onSubmit={state.handleSubmit} noValidate>
            {state.step === 0 && (
              <CheckoutContactStep
                form={state.form}
                errors={state.errors}
                signedInEmail={state.signedInEmail}
                onUpdateField={state.update}
                t={t}
              />
            )}

            {state.step === 1 && (
              <CheckoutDeliveryStep
                deliveryType={state.deliveryType}
                timingMode={state.timingMode}
                orderDate={state.form.orderDate}
                optionsLoading={state.optionsLoading}
                optionsError={state.optionsError}
                deliveryZones={state.deliveryZones}
                pickupPoints={state.pickupPoints}
                effectiveDeliveryZoneId={state.effectiveDeliveryZoneId}
                effectivePickupPointId={state.effectivePickupPointId}
                slotsLoading={state.slotsLoading}
                slotsError={state.slotsError}
                timeSlots={state.timeSlots}
                effectiveTimeSlotId={state.effectiveTimeSlotId}
                errors={state.errors}
                onSelectDeliveryType={(type) => {
                  state.setDeliveryType(type);
                  if (type === 'delivery') {
                    state.setSelectedPickupPointId('');
                    state.setErrors((current) => ({ ...current, pickupPointId: '' }));
                  } else {
                    state.setSelectedDeliveryZoneId('');
                    state.setErrors((current) => ({ ...current, deliveryZoneId: '' }));
                  }
                }}
                onSelectDeliveryZone={(id) => {
                  state.setSelectedDeliveryZoneId(id);
                  state.setErrors((current) => ({ ...current, deliveryZoneId: '' }));
                }}
                onSelectPickupPoint={(id) => {
                  state.setSelectedPickupPointId(id);
                  state.setErrors((current) => ({ ...current, pickupPointId: '' }));
                }}
                onSelectTimingMode={(mode) => {
                  state.setTimingMode(mode);
                  if (mode === 'now') {
                    state.setForm((current) => ({ ...current, orderDate: todayString() }));
                    state.setErrors((current) => ({ ...current, orderDate: '', timeSlotId: '' }));
                  } else {
                    state.setErrors((current) => ({ ...current, timeSlotId: '' }));
                  }
                }}
                onChangeOrderDate={(date) => state.update('orderDate', date)}
                onSelectTimeSlot={(id) => {
                  state.setSelectedTimeSlotId(id);
                  state.setErrors((current) => ({ ...current, timeSlotId: '' }));
                }}
                t={t}
              />
            )}

            {state.step === 2 && (
              <CheckoutConfirmStep
                form={state.form}
                region={state.region}
                deliveryType={state.deliveryType}
                timingMode={state.timingMode}
                selectedZone={state.selectedZone}
                selectedPoint={state.selectedPoint}
                selectedSlot={state.selectedSlot}
                submitError={state.submitError}
                t={t}
              />
            )}

            <div className="checkout-form-actions">
              {state.step > 0 && (
                <button
                  type="button"
                  className="checkout-button secondary"
                  onClick={() => {
                    state.setErrors({});
                    state.setSubmitError('');
                    state.setStep(state.step - 1);
                  }}
                >
                  {t('checkout.back', 'Back')}
                </button>
              )}
              <button
                type="submit"
                className="checkout-button primary"
                disabled={state.submitting || (state.step === 2 && !state.calculation)}
              >
                {state.step === 2
                  ? state.submitting
                    ? t('checkout.placingOrder', 'Placing order...')
                    : t('checkout.placeOrder', 'Place order')
                  : t('checkout.continue', 'Continue')}{' '}
                <span>→</span>
              </button>
            </div>
          </form>
        </section>

        <CheckoutOrderSummary
          items={state.items}
          calculation={state.calculation}
          calcError={state.calcError}
          t={t}
        />
      </div>
    </div>
  );
}
