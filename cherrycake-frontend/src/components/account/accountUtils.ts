export type HistoryOrderItem = {
  productId: number;
  productName: string;
  unitPrice: number;
  modifiersPrice: number;
  quantity: number;
  lineTotal: number;
};

export type HistoryOrder = {
  orderNumber: string;
  orderDate: string;
  region: string;
  customer: { name: string; phone: string; email: string };
  items: HistoryOrderItem[];
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  amountInclVat: number;
  discountRate: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  currencyCode: string;
  createdAt: string;
  fulfillmentType?: 'PICKUP' | 'DELIVERY' | null;
};

export const CODE_TTL_SECONDS = 5 * 60;

export function formatMoney(value: number, currencyCode: string): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: currencyCode,
  }).format(value);
}

export function formatDate(value: string): string {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

export function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

export function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

export function readEmailCodeLink(search: string) {
  const params = new URLSearchParams(search);
  const email = (params.get('email') || '').trim();
  const code = (params.get('code') || '').replace(/\D/g, '').slice(0, 6);
  const stepParam = params.get('step');
  const shouldOpenCodeStep = stepParam === 'code' || code.length === 6;
  return { shouldOpenCodeStep, email, code };
}

export function extractErrorMessage(
  err: { response?: { data?: { message?: string } } },
  fallback: string,
): string {
  return err.response?.data?.message ?? fallback;
}

export function parseRetryAfterSeconds(err: {
  response?: { status?: number; headers?: Record<string, unknown>; data?: { message?: string } };
}): number {
  const rawHeader = err.response?.headers?.['retry-after'];
  const parsedHeader = rawHeader !== undefined ? Number(String(rawHeader).trim()) : NaN;
  if (Number.isFinite(parsedHeader) && parsedHeader > 0) {
    return Math.ceil(parsedHeader);
  }
  const msgMatch = err.response?.data?.message?.match(/\d+/);
  if (msgMatch) {
    const fromMessage = Number(msgMatch[0]);
    if (Number.isFinite(fromMessage) && fromMessage > 0) {
      return fromMessage;
    }
  }
  return 60;
}
