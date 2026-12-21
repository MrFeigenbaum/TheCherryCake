import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';

import { api } from '../../api/client';
import { getAuthEmail } from '../../utils/auth';
import { clearCart, isCartItem, type AppDispatch, type RootState } from '../../store';
import type { TranslateFn } from '../../i18n/useTranslation';
import {
  todayString,
  type Calculation,
  type CheckoutForm,
  type DeliveryType,
  type DeliveryZone,
  type PickupPoint,
  type PlacedOrder,
  type TimeSlot,
  type TimingMode,
} from './checkoutTypes';

export function useCheckoutState(t: TranslateFn) {
  const navigate = useNavigate();
  const dispatch = useDispatch<AppDispatch>();
  const storedItems = useSelector((state: RootState) => state.cart.items);
  const items = useMemo(() => storedItems.filter(isCartItem), [storedItems]);
  const region = useSelector((state: RootState) => state.region.code);

  const [signedInEmail] = useState(getAuthEmail);
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<CheckoutForm>({
    name: '',
    phone: '',
    email: signedInEmail ?? '',
    orderDate: todayString(),
    comment: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deliveryType, setDeliveryType] = useState<DeliveryType>('delivery');
  const [timingMode, setTimingMode] = useState<TimingMode>('now');
  const [currentHour] = useState(() => new Date().getHours());

  const [selectedPickupPointId, setSelectedPickupPointId] = useState<number | ''>('');
  const [selectedDeliveryZoneId, setSelectedDeliveryZoneId] = useState<number | ''>('');
  const [selectedTimeSlotId, setSelectedTimeSlotId] = useState<number | ''>('');

  const [optionsResult, setOptionsResult] = useState<{
    region: string;
    pickupPoints: PickupPoint[];
    deliveryZones: DeliveryZone[];
    hasError: boolean;
  } | null>(null);
  const [slotsResult, setSlotsResult] = useState<{
    date: string;
    slots: TimeSlot[];
    hasError: boolean;
  } | null>(null);
  const [calcResult, setCalcResult] = useState<{
    key: string;
    calculation: Calculation | null;
    hasError: boolean;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      api.get<PickupPoint[]>('/pickup-points', { params: { region }, signal: controller.signal }),
      api.get<DeliveryZone[]>('/delivery-zones', { params: { region }, signal: controller.signal }),
    ])
      .then(([pickupResponse, deliveryResponse]) => {
        if (!controller.signal.aborted) {
          setOptionsResult({
            region,
            pickupPoints: pickupResponse.data,
            deliveryZones: deliveryResponse.data,
            hasError: false,
          });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && !axios.isCancel(err)) {
          setOptionsResult({ region, pickupPoints: [], deliveryZones: [], hasError: true });
        }
      });

    return () => {
      controller.abort();
    };
  }, [region]);

  const validOrderDate = Boolean(form.orderDate) && form.orderDate >= todayString();

  useEffect(() => {
    if (!validOrderDate) return;

    const controller = new AbortController();

    api
      .get<TimeSlot[]>('/time-slots', { params: { date: form.orderDate }, signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setSlotsResult({ date: form.orderDate, slots: data, hasError: false });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && !axios.isCancel(err)) {
          setSlotsResult({ date: form.orderDate, slots: [], hasError: true });
        }
      });

    return () => {
      controller.abort();
    };
  }, [form.orderDate, validOrderDate]);

  const activeOptions = optionsResult?.region === region ? optionsResult : null;
  const optionsLoading = activeOptions === null;
  const optionsError = activeOptions?.hasError
    ? t('checkout.optionsError', 'Unable to load delivery and pickup options.')
    : '';
  const pickupPoints = useMemo(() => activeOptions?.pickupPoints ?? [], [activeOptions]);
  const deliveryZones = useMemo(() => activeOptions?.deliveryZones ?? [], [activeOptions]);

  const activeSlots = validOrderDate && slotsResult?.date === form.orderDate ? slotsResult : null;
  const slotsLoading = validOrderDate && activeSlots === null;
  const slotsError = activeSlots?.hasError
    ? t('checkout.slotsError', 'Unable to load available time slots.')
    : '';
  const timeSlots = useMemo(() => activeSlots?.slots ?? [], [activeSlots]);

  const effectiveDeliveryZoneId = deliveryZones.some((z) => z.id === selectedDeliveryZoneId)
    ? selectedDeliveryZoneId
    : '';
  const effectivePickupPointId = pickupPoints.some((p) => p.id === selectedPickupPointId)
    ? selectedPickupPointId
    : '';
  const effectiveTimeSlotId = timeSlots.some((s) => s.id === selectedTimeSlotId && s.isAvailable)
    ? selectedTimeSlotId
    : '';

  const calcPayload = useMemo(
    () => ({
      region,
      ...(deliveryType === 'delivery' && effectiveDeliveryZoneId !== ''
        ? { deliveryZoneId: effectiveDeliveryZoneId }
        : {}),
      items: items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        modifierIds: item.modifierIds,
      })),
    }),
    [region, deliveryType, effectiveDeliveryZoneId, items],
  );
  const calcKey = items.length > 0 ? JSON.stringify(calcPayload) : '';

  useEffect(() => {
    if (!calcKey) return;

    const controller = new AbortController();

    api
      .post<Calculation>('/cart/calculate', calcPayload, { signal: controller.signal })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setCalcResult({ key: calcKey, calculation: data, hasError: false });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && !axios.isCancel(err)) {
          setCalcResult({ key: calcKey, calculation: null, hasError: true });
        }
      });

    return () => {
      controller.abort();
    };
  }, [calcPayload, calcKey]);

  const activeCalc = calcKey && calcResult?.key === calcKey ? calcResult : null;
  const calculation = activeCalc?.calculation ?? null;
  const calcError = activeCalc?.hasError
    ? t('checkout.calcError', 'Unable to calculate your order. Please try again.')
    : '';

  const selectedZone = deliveryZones.find((zone) => zone.id === effectiveDeliveryZoneId);
  const selectedPoint = pickupPoints.find((point) => point.id === effectivePickupPointId);
  const selectedSlot = timeSlots.find((slot) => slot.id === effectiveTimeSlotId);
  const nowSlot = useMemo(() => {
    const available = timeSlots.filter((slot) => slot.isAvailable);
    if (available.length === 0) return undefined;
    const upcoming = available.find((slot) => {
      const startHour = Number(slot.startTime.split(':')[0]);
      return Number.isFinite(startHour) && startHour >= currentHour;
    });
    return upcoming ?? available[0];
  }, [timeSlots, currentHour]);
  const resolvedSlot = timingMode === 'now' ? nowSlot : selectedSlot;
  const resolvedTimeSlotId = timingMode === 'now' ? (nowSlot?.id ?? '') : effectiveTimeSlotId;

  const update = (key: keyof CheckoutForm, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: '' }));
    if (key === 'orderDate') {
      setSelectedTimeSlotId('');
    }
  };

  const validateContact = () => {
    const next: Record<string, string> = {};
    const name = form.name.trim();
    if (!name) next.name = t('checkout.errorNameRequired', 'Please enter your name.');
    else if (name.length < 2) next.name = t('checkout.errorNameShort', 'Name must contain at least 2 characters.');

    const phone = form.phone.replace(/[\s()-]/g, '');
    if (!form.phone.trim()) next.phone = t('checkout.errorPhoneRequired', 'Please enter your phone number.');
    else if (!/^\+?[1-9][0-9]{6,14}$/.test(phone)) {
      next.phone = t('checkout.errorPhoneFormat', 'Phone must contain 7 to 15 digits, with an optional leading +.');
    }

    const email = form.email.trim();
    if (!email) next.email = t('checkout.errorEmailRequired', 'Please enter your email address.');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      next.email = t('checkout.errorEmailInvalid', 'Please enter a valid email address.');
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateDate = () => {
    const next: Record<string, string> = {};
    if (deliveryType === 'delivery' && effectiveDeliveryZoneId === '') {
      next.deliveryZoneId = t('checkout.errorZoneRequired', 'Please choose a delivery area.');
    }
    if (deliveryType === 'pickup' && effectivePickupPointId === '') {
      next.pickupPointId = t('checkout.errorPointRequired', 'Please choose a pickup point.');
    }
    if (timingMode === 'scheduled') {
      if (!form.orderDate) {
        next.orderDate = t('checkout.errorDateRequired', 'Please choose the order date.');
      } else if (form.orderDate < todayString()) {
        next.orderDate = t('checkout.errorDatePast', 'The order date must not be in the past.');
      }
      if (!selectedSlot || !selectedSlot.isAvailable) {
        next.timeSlotId = t('checkout.errorSlotRequired', 'Please choose a time.');
      }
    } else if (!resolvedSlot || !resolvedSlot.isAvailable) {
      next.timeSlotId = slotsLoading
        ? t('checkout.loadingSlots', 'Loading availability...')
        : t('checkout.noNowSlots', 'No immediate slots left today - please choose a specific time.');
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const placeOrder = () => {
    setSubmitting(true);
    setSubmitError('');

    api
      .post<PlacedOrder>('/orders', {
        region,
        customer: {
          name: form.name.trim(),
          phone: form.phone.replace(/[\s()-]/g, ''),
          email: form.email.trim(),
        },
        orderDate: timingMode === 'now' ? todayString() : form.orderDate,
        comment: form.comment.trim() || undefined,
        fulfillmentType: deliveryType === 'delivery' ? 'DELIVERY' : 'PICKUP',
        ...(deliveryType === 'delivery'
          ? { deliveryZoneId: effectiveDeliveryZoneId }
          : { pickupPointId: effectivePickupPointId }),
        timeSlotId: resolvedTimeSlotId,
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          modifierIds: item.modifierIds,
        })),
      })
      .then(({ data }) => {
        navigate('/order-success', { state: { order: data } });
        dispatch(clearCart());
      })
      .catch((error: { response?: { status?: number; data?: { message?: string } } }) => {
        if (error.response?.status === 409) {
          setSubmitError(
            error.response?.data?.message ??
              t(
                'checkout.submitErrorUnavailable',
                'Your order could not be placed because something is no longer available. Please review your order and try again.',
              ),
          );
        } else {
          setSubmitError(
            error.response?.data?.message ??
              t('checkout.submitError', 'Unable to place the order. Please try again.'),
          );
        }
      })
      .finally(() => setSubmitting(false));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (step === 0 && validateContact()) setStep(1);
    else if (step === 1 && validateDate()) setStep(2);
    else if (step === 2 && calculation && !submitting) placeOrder();
  };

  return {
    items,
    region,
    signedInEmail,
    step,
    setStep,
    form,
    setForm,
    errors,
    setErrors,
    submitError,
    setSubmitError,
    submitting,
    deliveryType,
    setDeliveryType,
    timingMode,
    setTimingMode,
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
    calculation,
    calcError,
    selectedZone,
    selectedPoint,
    selectedSlot,
    setSelectedPickupPointId,
    setSelectedDeliveryZoneId,
    setSelectedTimeSlotId,
    update,
    handleSubmit,
  };
}
