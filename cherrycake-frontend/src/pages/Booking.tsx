import { useEffect, useState, type FormEvent } from 'react';
import axios from 'axios';
import { useSelector } from 'react-redux';

import { api } from '../api/client';
import type { RootState } from '../store';
import { getAuthEmail } from '../utils/auth';
import { useTranslation } from '../i18n/useTranslation';
import Input from '../components/ui/Input';
import CustomSelect from '../components/ui/CustomSelect';
import DatePicker from '../components/ui/DatePicker';
import Button from '../components/ui/Button';
import {
  BookingConfirmationCard,
  type BookingResponse,
} from '../components/booking/BookingConfirmationCard';
import './Booking.css';

type TimeSlot = {
  id: number;
  startTime: string;
  endTime: string;
  capacity: number;
  remaining: number;
  isAvailable: boolean;
};

type Field = 'date' | 'timeSlotId' | 'guestsCount' | 'name' | 'phone' | 'email';
type FormErrors = Partial<Record<Field, string>>;

function slotLabel(slot: TimeSlot): string {
  return `${slot.startTime}–${slot.endTime}`;
}

function todayLocal(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

export default function Booking() {
  const { t } = useTranslation();
  const region = useSelector((state: RootState) => state.region.code);
  const [date, setDate] = useState(todayLocal);
  const [timeSlotId, setTimeSlotId] = useState('');
  const [guestsCount, setGuestsCount] = useState('2');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(() => getAuthEmail() ?? '');

  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [slotsError, setSlotsError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [confirmation, setConfirmation] = useState<BookingResponse | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    if (!date || date < todayLocal()) {
      return () => controller.abort();
    }

    async function loadSlots() {
      try {
        const response = await api.get<TimeSlot[]>('/time-slots', {
          params: { date },
          signal: controller.signal,
        });
        if (!Array.isArray(response.data)) {
          throw new Error('Invalid time slots response');
        }
        if (!controller.signal.aborted) {
          setSlots(response.data);
        }
      } catch (error) {
        if (controller.signal.aborted || axios.isCancel(error)) {
          return;
        }
        setSlotsError(
          t('booking.slotsLoadError', 'Could not load available times. Please try again.'),
        );
      } finally {
        if (!controller.signal.aborted) {
          setSlotsLoading(false);
        }
      }
    }

    void loadSlots();
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date]);

  const timeOptions = [
    {
      value: '',
      label: slotsLoading
        ? t('booking.loadingTimes', 'Loading available times...')
        : t('booking.chooseTime', 'Choose a time'),
      disabled: true,
    },
    ...slots.map((slot) => ({
      value: String(slot.id),
      label: slot.isAvailable
        ? slotLabel(slot)
        : t('booking.slotUnavailable', '{slot} (unavailable)', { slot: slotLabel(slot) }),
      disabled: !slot.isAvailable,
    })),
  ];

  const guestOptions = Array.from({ length: 12 }, (_, index) => ({
    value: String(index + 1),
    label: String(index + 1),
  }));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const guests = Number(guestsCount);
    const selectedSlot = slots.find((slot) => String(slot.id) === timeSlotId);

    if (!date || date < todayLocal()) {
      nextErrors.date = t('booking.errorDate', 'Choose today or a future date.');
    }
    if (!selectedSlot || !selectedSlot.isAvailable) {
      nextErrors.timeSlotId = t('booking.errorTime', 'Choose an available time.');
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 12) {
      nextErrors.guestsCount = t('booking.errorGuests', 'Choose 1 to 12 guests.');
    }
    if (!name.trim()) {
      nextErrors.name = t('booking.errorName', 'Name is required.');
    }
    if (!/^\+?[\d\s()-]{7,20}$/.test(phone.trim())) {
      nextErrors.phone = t('booking.errorPhone', 'Enter a valid phone number.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = t('booking.errorEmail', 'Enter a valid email address.');
    }

    setErrors(nextErrors);
    setSubmitError('');

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const response = await api.post<BookingResponse>('/bookings', {
        date,
        timeSlotId: Number(timeSlotId),
        guestsCount: guests,
        customer: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
        },
        region,
      });

      setConfirmation(response.data);
    } catch (error: unknown) {
      if (axios.isAxiosError(error) && error.response?.status === 409) {
        setSubmitError(
          t(
            'booking.slotTaken',
            'Selected time slot is no longer available. Please choose another time.',
          ),
        );
        setSlots((previous) =>
          previous.map((slot) =>
            String(slot.id) === timeSlotId ? { ...slot, isAvailable: false } : slot,
          ),
        );
        setTimeSlotId('');
      } else {
        setSubmitError(t('booking.failed', 'Booking failed. Please try again.'));
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="booking-page">
      <div className="booking-header">
        <span className="booking-eyebrow">{t('booking.eyebrow', 'Flagship Hospitality')}</span>
        <h1 className="booking-title">{t('booking.title', 'Table Reservation')}</h1>
        <p className="booking-subtitle">
          {t(
            'booking.subtitle',
            'Reserve your table at Cherry Café for an enchanting pastry & barista experience.',
          )}
        </p>
      </div>

      {confirmation ? (
        <BookingConfirmationCard
          confirmation={confirmation}
          onBookAnother={() => {
            setConfirmation(null);
            setTimeSlotId('');
          }}
          t={t}
        />
      ) : (
        <div className="booking-card booking-card-form">
          {submitError && (
            <div
              role="alert"
              data-testid="booking-conflict-error"
              className="booking-conflict-alert"
            >
              {submitError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="booking-form">
            <div className="booking-form-row">
              <DatePicker
                label={t('booking.date', 'Booking date')}
                value={date}
                min={todayLocal()}
                error={errors.date}
                onChange={(nextDate) => {
                  const validDate = Boolean(nextDate) && nextDate >= todayLocal();
                  setDate(nextDate);
                  setTimeSlotId('');
                  setSlots([]);
                  setSlotsError(
                    validDate ? '' : t('booking.invalidDate', 'Please choose a valid date.'),
                  );
                  setSlotsLoading(validDate);
                  setErrors({});
                  setSubmitError('');
                }}
              />

              <CustomSelect
                label={t('booking.availableTime', 'Available time')}
                value={timeSlotId}
                options={timeOptions}
                disabled={slotsLoading || Boolean(slotsError)}
                error={errors.timeSlotId}
                onChange={(value) => setTimeSlotId(value)}
              />
            </div>

            {slotsError && (
              <p role="alert" className="booking-slots-error">
                {slotsError}
              </p>
            )}

            {!slotsLoading && !slotsError && slots.every((slot) => !slot.isAvailable) && (
              <p role="status" className="booking-slots-empty">
                {t('booking.noSlots', 'No available time slots for this date.')}
              </p>
            )}

            <div className="booking-form-row">
              <CustomSelect
                label={t('booking.guests', 'Number of guests')}
                value={guestsCount}
                options={guestOptions}
                error={errors.guestsCount}
                onChange={(value) => setGuestsCount(value)}
              />

              <Input
                label={t('booking.fullName', 'Full name')}
                value={name}
                required
                error={errors.name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="booking-form-row">
              <Input
                label={t('booking.phone', 'Phone number')}
                type="tel"
                value={phone}
                required
                error={errors.phone}
                onChange={(event) => setPhone(event.target.value)}
              />

              <Input
                label={t('booking.email', 'Email')}
                type="email"
                value={email}
                required
                error={errors.email}
                onChange={(event) => setEmail(event.target.value)}
              />
            </div>

            <Button
              type="submit"
              loading={submitting}
              loadingLabel={t('common.loading', 'Loading...')}
              disabled={
                slotsLoading || Boolean(slotsError) || !slots.some((slot) => slot.isAvailable)
              }
            >
              {t('booking.confirm', 'Confirm Booking')}
            </Button>
          </form>
        </div>
      )}
    </section>
  );
}
