export type CheckoutForm = {
  name: string;
  phone: string;
  email: string;
  orderDate: string;
  comment: string;
};

export type CalculatedItem = {
  productId: number;
  unitPrice: number;
  modifiersPrice: number;
  quantity: number;
  lineTotal: number;
};

export type Calculation = {
  items: CalculatedItem[];
  subtotal: number;
  vatRate: number;
  vatAmount: number;
  amountInclVat: number;
  discountRate: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  currencyCode: string;
};

export type PickupPoint = {
  id: number;
  name: string;
  address: string;
  openingHours: string;
};

export type DeliveryZone = {
  id: number;
  name: string;
  deliveryFee: number;
  currencyCode: string;
};

export type TimeSlot = {
  id: number;
  startTime: string;
  endTime: string;
  remaining: number;
  isAvailable: boolean;
};

export type DeliveryType = 'delivery' | 'pickup';
export type TimingMode = 'now' | 'scheduled';

export type PlacedOrder = {
  orderNumber: string;
  orderDate: string;
  region: string;
  customer: { name: string; phone: string; email: string };
  total: number;
  currencyCode: string;
};

export function todayString(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}

export function formatMoney(value: number, currencyCode: string): string {
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: currencyCode,
  }).format(value);
}
