import Button from '../ui/Button';
import type { TranslateFn } from '../../i18n/useTranslation';

export type BookingResponse = {
  bookingNumber: string;
  tableNumber: number;
  date: string;
  time: string;
  guestsCount: number;
};

interface BookingConfirmationCardProps {
  confirmation: BookingResponse;
  onBookAnother: () => void;
  t: TranslateFn;
}

export function BookingConfirmationCard({
  confirmation,
  onBookAnother,
  t,
}: BookingConfirmationCardProps) {
  return (
    <div className="booking-card booking-card-confirmed">
      <div className="booking-confirmed-icon-wrap">
        <img
          src="/TransparentSakuraFlower.png"
          alt="Sakura"
          className="booking-confirmed-icon"
        />
      </div>
      <span className="booking-confirmed-pill">
        {t('booking.confirmedTitle', 'Booking confirmed!')}
      </span>
      <h2 className="booking-confirmed-heading">
        {t('booking.confirmedText', 'Your table has been successfully booked.')}
      </h2>
      <p className="booking-confirmed-number-row">
        {t('booking.bookingNumber', 'Booking number:')}{' '}
        <strong data-testid="booking-number" className="booking-confirmed-number">
          {confirmation.bookingNumber}
        </strong>
      </p>

      <div className="booking-confirmed-grid">
        <div>
          <div className="booking-confirmed-meta-label">
            {t('booking.tableNumber', 'Table number:')}
          </div>
          <strong className="booking-confirmed-meta-gold">
            #{confirmation.tableNumber}
          </strong>
        </div>
        <div>
          <div className="booking-confirmed-meta-label">
            {t('booking.dateLabel', 'Date:')} &amp; {t('booking.timeLabel', 'Time:')}
          </div>
          <strong className="booking-confirmed-meta-value">
            {confirmation.date} · {confirmation.time}
          </strong>
        </div>
        <div>
          <div className="booking-confirmed-meta-label">
            {t('booking.guestsLabel', 'Guests:')}
          </div>
          <strong className="booking-confirmed-meta-value">
            {confirmation.guestsCount}
          </strong>
        </div>
      </div>

      <Button type="button" onClick={onBookAnother}>
        {t('booking.bookAnother', 'Book Another Table')}
      </Button>
    </div>
  );
}
