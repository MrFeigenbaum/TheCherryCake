import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render as rtlRender, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import type { ReactElement } from 'react';
import Admin from './Admin';
import { store } from '../store';

const render = (ui: ReactElement) => rtlRender(<Provider store={store}>{ui}</Provider>);

const mocks = vi.hoisted(() => ({
  categories: vi.fn(),
  products: vi.fn(),
  regions: vi.fn(),
  users: vi.fn(),
  createCategory: vi.fn(),
}));

vi.mock('../hooks/useAuthRole', () => ({
  useAuthRole: () => ({
    token: 'test-token',
    email: 'boss@example.com',
    role: 'ADMIN',
    isSignedIn: true,
    canSeeAdmin: true,
    canEditPrices: true,
    isAdmin: true,
  }),
}));

vi.mock('../api/admin', () => ({
  adminApi: {
    categories: mocks.categories,
    products: mocks.products,
    regions: mocks.regions,
    users: mocks.users,
    createCategory: mocks.createCategory,
  },
}));

beforeEach(() => {
  vi.resetAllMocks();
  mocks.categories.mockResolvedValue([{ id: 1, name: 'Cakes', sortOrder: 1, productCount: 1 }]);
  mocks.products.mockResolvedValue([
    {
      id: 10,
      categoryId: 1,
      categoryName: 'Cakes',
      name: 'Red Velvet',
      description: 'Signature cake',
      photoUrl: '/images/1.jpg',
      prices: [{ regionCode: 'UZB', currencyCode: 'UZS', price: 10, localPrice: 128000, inStock: true }],
    },
  ]);
  mocks.regions.mockResolvedValue([
    {
      id: 1,
      code: 'UZB',
      name: 'Uzbekistan',
      currencyCode: 'UZS',
      currencySymbol: "so'm",
      vatRate: 0.12,
      exchangeRate: 12800,
    },
  ]);
  mocks.users.mockResolvedValue([
    { email: 'boss@example.com', role: 'ADMIN', grantedBy: null, grantedAt: null, bootstrap: true },
  ]);
});

afterEach(cleanup);

describe('Modular Admin Page', () => {
  it('renders catalog, prices, regions, and users tabs cleanly', async () => {
    render(<Admin />);

    await screen.findByText('Red Velvet');
    expect(screen.getAllByText('Cakes').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByTestId('admin-tab-prices'));
    expect(screen.getByTestId('admin-prices-table')).toBeTruthy();

    fireEvent.click(screen.getByTestId('admin-tab-regions'));
    expect(screen.getByTestId('admin-regions-table')).toBeTruthy();
    expect(screen.getByText('Uzbekistan')).toBeTruthy();

    fireEvent.click(screen.getByTestId('admin-tab-users'));
    expect(screen.getByTestId('admin-users-table')).toBeTruthy();
    expect(screen.getByText('boss@example.com')).toBeTruthy();
  });
});
