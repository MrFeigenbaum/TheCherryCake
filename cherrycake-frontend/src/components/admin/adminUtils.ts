import type { TranslateFn } from '../../i18n/useTranslation';
import type { Role } from '../../utils/auth';

export type AdminTab = 'catalog' | 'prices' | 'regions' | 'users';

export type ApiError = {
  response?: {
    status?: number;
    data?: { message?: string };
  };
};

export function errorText(error: unknown, fallback: string): string {
  const message = (error as ApiError)?.response?.data?.message;
  return typeof message === 'string' && message ? message : fallback;
}

export function formatMoney(value: number, currencyCode: string): string {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: currencyCode }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currencyCode}`;
  }
}

export function roleLabel(t: TranslateFn, role: Role): string {
  switch (role) {
    case 'ADMIN':
      return t('admin.roleAdmin', 'Admin');
    case 'STAFF':
      return t('admin.roleStaff', 'Staff');
    case 'VIEWER':
      return t('admin.roleViewer', 'Viewer');
    default:
      return t('admin.roleCustomer', 'Customer');
  }
}
