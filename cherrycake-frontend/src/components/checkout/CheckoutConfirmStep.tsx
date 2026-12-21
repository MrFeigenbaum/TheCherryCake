import { translateDeliveryZoneName } from '../../i18n/catalog';
import type { TranslateFn } from '../../i18n/useTranslation';
import type {
  CheckoutForm,
  DeliveryType,
  DeliveryZone,
  PickupPoint,
  TimeSlot,
  TimingMode,
} from './checkoutTypes';

interface CheckoutConfirmStepProps {
  form: CheckoutForm;
  region: string;
  deliveryType: DeliveryType;
  timingMode: TimingMode;
  selectedZone?: DeliveryZone;
  selectedPoint?: PickupPoint;
  selectedSlot?: TimeSlot;
  submitError: string;
  t: TranslateFn;
}

export function CheckoutConfirmStep({
  form,
  region,
  deliveryType,
  timingMode,
  selectedZone,
  selectedPoint,
  selectedSlot,
  submitError,
  t,
}: CheckoutConfirmStepProps) {
  return (
    <div className="checkout-section">
      <div className="checkout-section-title">
        <span className="checkout-section-icon">♡</span>
        <div>
          <h3>{t('checkout.confirmTitle', 'Confirm your order')}</h3>
          <p>{t('checkout.confirmText', 'Check your details and place the order.')}</p>
        </div>
      </div>
      <div className="checkout-review">
        <span className="checkout-review-check">✓</span>
        <div>
          <strong>{form.name.trim()}</strong>
          <p>
            {form.phone.trim()} · {form.email.trim()}
          </p>
          <p>
            {t('checkout.reviewDateCountry', 'Order date: {date} · Country: {country}', {
              date: form.orderDate,
              country: region,
            })}
          </p>
          <p>
            {deliveryType === 'delivery'
              ? t('checkout.reviewDelivery', 'Delivery · {zone}', {
                  zone: translateDeliveryZoneName(t, selectedZone?.name ?? ''),
                })
              : t('checkout.reviewPickup', 'Pickup · {point}', {
                  point: `${selectedPoint?.name ?? ''}${selectedPoint ? `, ${selectedPoint.address}` : ''}`,
                })}
          </p>
          {timingMode === 'now' ? (
            <p>{t('checkout.reviewNow', 'Timing: As soon as possible (Today)')}</p>
          ) : (
            selectedSlot && (
              <p>
                {t('checkout.reviewTime', 'Time: {start}–{end}', {
                  start: selectedSlot.startTime,
                  end: selectedSlot.endTime,
                })}
              </p>
            )
          )}
        </div>
      </div>
      {submitError && (
        <p role="alert" className="checkout-field-error">
          {submitError}
        </p>
      )}
    </div>
  );
}
