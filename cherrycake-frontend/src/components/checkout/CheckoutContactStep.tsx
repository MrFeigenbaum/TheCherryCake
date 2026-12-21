import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { TranslateFn } from '../../i18n/useTranslation';
import type { CheckoutForm } from './checkoutTypes';

interface CheckoutFieldProps {
  id: string;
  label: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  wide?: boolean;
  min?: string;
  readOnly?: boolean;
  hint?: ReactNode;
}

function CheckoutField({
  id,
  label,
  value,
  error,
  onChange,
  placeholder,
  type = 'text',
  wide = false,
  min,
  readOnly = false,
  hint,
}: CheckoutFieldProps) {
  return (
    <div className={`checkout-field ${wide ? 'field-wide' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        type={type}
        value={value}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        readOnly={readOnly}
        aria-invalid={Boolean(error)}
      />
      {hint && <small className="checkout-field-hint">{hint}</small>}
      {error && <small className="checkout-field-error">{error}</small>}
    </div>
  );
}

interface CheckoutContactStepProps {
  form: CheckoutForm;
  errors: Record<string, string>;
  signedInEmail: string | null;
  onUpdateField: (key: keyof CheckoutForm, value: string) => void;
  t: TranslateFn;
}

export function CheckoutContactStep({
  form,
  errors,
  signedInEmail,
  onUpdateField,
  t,
}: CheckoutContactStepProps) {
  return (
    <div className="checkout-section">
      <div className="checkout-section-title">
        <span className="checkout-section-icon">♡</span>
        <div>
          <h3>{t('checkout.contactTitle', 'Contact information')}</h3>
          <p>{t('checkout.contactText', 'Who should we contact about your order?')}</p>
        </div>
      </div>
      <div className="checkout-fields two-columns">
        <CheckoutField
          id="checkout-full-name"
          label={t('checkout.fullName', 'Full name')}
          value={form.name}
          error={errors.name}
          onChange={(v) => onUpdateField('name', v)}
          placeholder={t('checkout.fullNamePlaceholder', 'Your full name')}
          wide
        />
        <CheckoutField
          id="checkout-phone-number"
          label={t('checkout.phone', 'Phone number')}
          value={form.phone}
          error={errors.phone}
          onChange={(v) => onUpdateField('phone', v)}
          placeholder={t('checkout.phonePlaceholder', '+998 90 123 45 67')}
          type="tel"
        />
        <CheckoutField
          id="checkout-email-address"
          label={t('checkout.email', 'Email address')}
          value={form.email}
          error={errors.email}
          onChange={(v) => onUpdateField('email', v)}
          placeholder={t('checkout.emailPlaceholder', 'you@example.com')}
          type="email"
          readOnly={Boolean(signedInEmail)}
          hint={
            signedInEmail ? (
              <>
                {t('checkout.signedInHint', 'Signed in with this email')} ·{' '}
                <Link to="/account">{t('checkout.changeEmail', 'Change')}</Link>
              </>
            ) : undefined
          }
        />
        <CheckoutField
          id="checkout-comment"
          label={t('checkout.comment', 'Comment (optional)')}
          value={form.comment}
          onChange={(v) => onUpdateField('comment', v)}
          placeholder={t(
            'checkout.commentPlaceholder',
            'Cake inscription, gate code, or delivery note...',
          )}
          wide
        />
      </div>
    </div>
  );
}
