import CustomSelect from '../ui/CustomSelect';
import DatePicker from '../ui/DatePicker';
import { translateDeliveryZoneName } from '../../i18n/catalog';
import type { TranslateFn } from '../../i18n/useTranslation';
import {
  formatMoney,
  todayString,
  type DeliveryType,
  type DeliveryZone,
  type PickupPoint,
  type TimeSlot,
  type TimingMode,
} from './checkoutTypes';

interface CheckoutDeliveryStepProps {
  deliveryType: DeliveryType;
  timingMode: TimingMode;
  orderDate: string;
  optionsLoading: boolean;
  optionsError: string;
  deliveryZones: DeliveryZone[];
  pickupPoints: PickupPoint[];
  effectiveDeliveryZoneId: number | '';
  effectivePickupPointId: number | '';
  slotsLoading: boolean;
  slotsError: string;
  timeSlots: TimeSlot[];
  effectiveTimeSlotId: number | '';
  errors: Record<string, string>;
  onSelectDeliveryType: (type: DeliveryType) => void;
  onSelectDeliveryZone: (id: number | '') => void;
  onSelectPickupPoint: (id: number | '') => void;
  onSelectTimingMode: (mode: TimingMode) => void;
  onChangeOrderDate: (date: string) => void;
  onSelectTimeSlot: (id: number | '') => void;
  t: TranslateFn;
}

export function CheckoutDeliveryStep({
  deliveryType,
  timingMode,
  orderDate,
  optionsLoading,
  optionsError,
  deliveryZones,
  pickupPoints,
  effectiveDeliveryZoneId,
  effectivePickupPointId,
  slotsLoading,
  slotsError,
  timeSlots,
  effectiveTimeSlotId,
  errors,
  onSelectDeliveryType,
  onSelectDeliveryZone,
  onSelectPickupPoint,
  onSelectTimingMode,
  onChangeOrderDate,
  onSelectTimeSlot,
  t,
}: CheckoutDeliveryStepProps) {
  return (
    <div className="checkout-section">
      <div className="checkout-section-title">
        <span className="checkout-section-icon">⌖</span>
        <div>
          <h3>{t('checkout.detailsTitle', 'Order details')}</h3>
          <p>{t('checkout.detailsText', 'Choose how and when you want to receive your order.')}</p>
        </div>
      </div>

      <div className="checkout-fields">
        <div className="checkout-field">
          <span className="checkout-label" id="receiving-method-label">
            {t('checkout.receivingMethod', 'Receiving method')}
          </span>
          <div className="checkout-choice-grid" role="radiogroup" aria-labelledby="receiving-method-label">
            <button
              type="button"
              role="radio"
              aria-checked={deliveryType === 'delivery'}
              className={`checkout-choice ${deliveryType === 'delivery' ? 'is-selected' : ''}`}
              onClick={() => onSelectDeliveryType('delivery')}
            >
              <span className="checkout-choice-title">
                {t('checkout.deliveryOption', 'Delivery')}
              </span>
              <span className="checkout-choice-description">
                {t('checkout.deliveryOptionText', 'We bring it to you')}
              </span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={deliveryType === 'pickup'}
              className={`checkout-choice ${deliveryType === 'pickup' ? 'is-selected' : ''}`}
              onClick={() => onSelectDeliveryType('pickup')}
            >
              <span className="checkout-choice-title">{t('checkout.pickupOption', 'Pickup')}</span>
              <span className="checkout-choice-description">
                {t('checkout.pickupOptionText', 'Collect it at our café')}
              </span>
            </button>
          </div>
        </div>

        {optionsLoading && (
          <p className="checkout-hint">{t('checkout.loadingOptions', 'Loading delivery options...')}</p>
        )}
        {!optionsLoading && optionsError && (
          <p role="alert" className="checkout-field-error">{optionsError}</p>
        )}

        {!optionsLoading && !optionsError && deliveryType === 'delivery' && (
          <div className="checkout-field">
            <CustomSelect
              id="deliveryZone"
              label={t('checkout.deliveryArea', 'Delivery area')}
              value={String(effectiveDeliveryZoneId)}
              error={errors.deliveryZoneId}
              placeholder={t('checkout.chooseDeliveryArea', 'Choose delivery area')}
              options={[
                {
                  value: '',
                  label: t('checkout.chooseDeliveryArea', 'Choose delivery area'),
                },
                ...deliveryZones.map((zone) => ({
                  value: String(zone.id),
                  label: translateDeliveryZoneName(t, zone.name),
                  meta: formatMoney(zone.deliveryFee, zone.currencyCode),
                })),
              ]}
              onChange={(value) => onSelectDeliveryZone(value ? Number(value) : '')}
            />
          </div>
        )}

        {!optionsLoading && !optionsError && deliveryType === 'pickup' && (
          <div className="checkout-field">
            <CustomSelect
              id="pickupPoint"
              label={t('checkout.pickupPoint', 'Pickup point')}
              value={String(effectivePickupPointId)}
              error={errors.pickupPointId}
              placeholder={t('checkout.choosePickupPoint', 'Choose pickup point')}
              options={[
                {
                  value: '',
                  label: t('checkout.choosePickupPoint', 'Choose pickup point'),
                },
                ...pickupPoints.map((point) => ({
                  value: String(point.id),
                  label: `${point.name} - ${point.address}`,
                })),
              ]}
              onChange={(value) => onSelectPickupPoint(value ? Number(value) : '')}
            />
          </div>
        )}

        <div className="checkout-field">
          <span className="checkout-label" id="timing-mode-label">
            {t('checkout.whenLabel', 'When would you like it?')}
          </span>
          <div className="checkout-choice-grid" role="radiogroup" aria-labelledby="timing-mode-label">
            <button
              type="button"
              role="radio"
              aria-checked={timingMode === 'now'}
              className={`checkout-choice ${timingMode === 'now' ? 'is-selected' : ''}`}
              onClick={() => onSelectTimingMode('now')}
            >
              <span className="checkout-choice-title">{t('checkout.timingNow', 'Now')}</span>
              <span className="checkout-choice-description">
                {t('checkout.timingNowDesc', 'As soon as possible (~35–45 min)')}
              </span>
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={timingMode === 'scheduled'}
              className={`checkout-choice ${timingMode === 'scheduled' ? 'is-selected' : ''}`}
              onClick={() => onSelectTimingMode('scheduled')}
            >
              <span className="checkout-choice-title">
                {t('checkout.timingScheduled', 'At specific time')}
              </span>
              <span className="checkout-choice-description">
                {t('checkout.timingScheduledDesc', 'Choose a date and time')}
              </span>
            </button>
          </div>
        </div>

        {timingMode === 'now' ? (
          (slotsError || errors.timeSlotId) && (
            <small role="alert" className="checkout-field-error">
              {errors.timeSlotId || slotsError}
            </small>
          )
        ) : (
          <div className="checkout-fields two-columns">
            <div className="checkout-field">
              <DatePicker
                id="checkout-order-date"
                label={t('checkout.orderDate', 'Order date')}
                value={orderDate}
                min={todayString()}
                error={errors.orderDate}
                onChange={onChangeOrderDate}
              />
            </div>
            <div className="checkout-field">
              <CustomSelect
                id="checkout-preferred-time"
                label={t('checkout.preferredTime', 'Preferred time')}
                value={String(effectiveTimeSlotId)}
                disabled={slotsLoading || Boolean(slotsError) || timeSlots.length === 0}
                error={errors.timeSlotId || slotsError}
                placeholder={
                  slotsLoading
                    ? t('checkout.loadingSlots', 'Loading...')
                    : t('checkout.chooseTime', 'Choose time')
                }
                options={[
                  {
                    value: '',
                    label: t('checkout.chooseTime', 'Choose time'),
                  },
                  ...timeSlots.map((slot) => ({
                    value: String(slot.id),
                    label: `${slot.startTime}–${slot.endTime}`,
                    disabled: !slot.isAvailable,
                    meta: !slot.isAvailable
                      ? t('checkout.slotUnavailable', 'Unavailable')
                      : undefined,
                  })),
                ]}
                onChange={(value) => onSelectTimeSlot(value ? Number(value) : '')}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
