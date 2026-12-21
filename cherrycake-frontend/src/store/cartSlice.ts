import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type CartItem = {
  id: string;
  productId: number;
  name: string;
  quantity: number;
  modifierIds: number[];
  photoUrl: string | null;
  unitPrice?: number;
  imageUrl?: string;
};

export type StoredCartItem = CartItem | string;

export function isCartItem(item: StoredCartItem): item is CartItem {
  return typeof item !== 'string';
}

function readCart(): StoredCartItem[] {
  try {
    const savedCart = localStorage.getItem('cc_cart');
    if (!savedCart) return [];
    const parsed: unknown = JSON.parse(savedCart);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter((item): item is StoredCartItem => {
        if (typeof item === 'string') return true;
        if (!item || typeof item !== 'object') return false;
        const candidate = item as Partial<CartItem>;
        return (
          typeof candidate.productId === 'number' &&
          typeof candidate.name === 'string' &&
          typeof candidate.quantity === 'number' &&
          candidate.quantity >= 1
        );
      })
      .map((item) => {
        if (typeof item === 'string') return item;
        const modifierIds = Array.isArray(item.modifierIds)
          ? item.modifierIds.filter((id): id is number => typeof id === 'number')
          : [];
        return {
          ...item,
          id: typeof item.id === 'string' ? item.id : `${item.productId}-${Date.now()}`,
          modifierIds,
          photoUrl: typeof item.photoUrl === 'string' ? item.photoUrl : item.imageUrl ?? null,
        };
      });
  } catch {
    return [];
  }
}

function saveCart(items: StoredCartItem[]) {
  try {
    localStorage.setItem('cc_cart', JSON.stringify(items));
  } catch {
    // Storage blocked.
  }
}

export const calculateCart = createAsyncThunk('cart/calculate', async () => null);

export const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: readCart(),
  },
  reducers: {
    addToCart: (
      state,
      action: PayloadAction<
        | (Omit<CartItem, 'id' | 'modifierIds' | 'photoUrl'> & {
            id?: string;
            modifierIds?: number[];
            photoUrl?: string | null;
          })
        | string
      >,
    ) => {
      if (typeof action.payload === 'string') {
        state.items.push(action.payload);
        saveCart(state.items);
        return;
      }

      const item = action.payload;
      const modifierIds = Array.isArray(item.modifierIds) ? item.modifierIds : [];
      const modifierKey = [...modifierIds].sort((a, b) => a - b).join(',');
      const existing = state.items.find(
        (current) =>
          isCartItem(current) &&
          current.productId === item.productId &&
          [...current.modifierIds].sort((a, b) => a - b).join(',') === modifierKey,
      );

      if (existing && isCartItem(existing)) {
        existing.quantity += Math.max(1, item.quantity || 1);
      } else {
        const photoUrl = item.photoUrl ?? item.imageUrl ?? null;
        state.items.push({
          ...item,
          id: item.id ?? `${item.productId}-${modifierKey || 'base'}`,
          quantity: Math.max(1, item.quantity || 1),
          modifierIds,
          photoUrl,
          imageUrl: item.imageUrl ?? (photoUrl ?? undefined),
          unitPrice: item.unitPrice ?? 0,
        });
      }
      saveCart(state.items);
    },

    removeFromCart: (state, action: PayloadAction<string | number>) => {
      const target = action.payload;
      state.items = state.items.filter((item) => {
        if (typeof item === 'string') return item !== target;
        return item.id !== target && item.productId !== target;
      });
      saveCart(state.items);
    },

    updateCartQuantity: (
      state,
      action: PayloadAction<{ id?: string; productId?: number | string; quantity: number }>,
    ) => {
      const { id, productId, quantity } = action.payload;
      const item = state.items.find(
        (current) =>
          isCartItem(current) &&
          ((id && current.id === id) || (productId !== undefined && current.productId === productId)),
      );
      if (item && isCartItem(item)) {
        item.quantity = Math.max(1, quantity);
        saveCart(state.items);
      }
    },

    clearCart: (state) => {
      state.items = [];
      try {
        localStorage.removeItem('cc_cart');
      } catch {
        // Storage blocked.
      }
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateCartQuantity,
  clearCart,
} = cartSlice.actions;

export const addItem = addToCart;
export const removeItem = removeFromCart;
export const updateQuantity = updateCartQuantity;

export default cartSlice.reducer;
