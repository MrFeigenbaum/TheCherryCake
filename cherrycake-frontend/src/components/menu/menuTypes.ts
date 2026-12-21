import type { TranslateFn } from '../../i18n/useTranslation';

export type Category = {
  id: number;
  name: string;
};

export type Product = {
  id: number;
  name: string;
  description: string;
  price: number;
  photoUrl: string | null;
  inStock: boolean;
};

export type Modifier = {
  id: number;
  name: string;
  priceDelta: number;
};

export type ModifierGroup = {
  id: number;
  name: string;
  type: 'SINGLE' | 'MULTI';
  isRequired: boolean;
  modifiers: Modifier[];
};

export type ProductDetails = Product & {
  modifierGroups: ModifierGroup[];
};

export type LoadError = '' | 'options' | 'categories' | 'products';

export type AddCartItemPayload = {
  productId: number;
  name: string;
  quantity: number;
  modifierIds: number[];
  photoUrl: string | null;
  unitPrice: number;
  imageUrl: string;
};

export function loadErrorText(t: TranslateFn, error: LoadError): string {
  switch (error) {
    case 'options':
      return t('menu.loadOptionsError', 'Unable to load product options. Please try again.');
    case 'categories':
      return t('menu.loadCategoriesError', 'Unable to load categories. Please try again.');
    case 'products':
      return t('menu.loadProductsError', 'Unable to load products. Please try again.');
    default:
      return '';
  }
}

export function translateCategoryName(t: TranslateFn, name: string): string {
  switch (name.trim().toLowerCase()) {
    case 'cakes':
      return t('catalog.cat.cakes', name);
    case 'desserts':
      return t('catalog.cat.desserts', name);
    case 'drinks':
      return t('catalog.cat.drinks', name);
    default:
      return name;
  }
}

export function formatDbClock(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
