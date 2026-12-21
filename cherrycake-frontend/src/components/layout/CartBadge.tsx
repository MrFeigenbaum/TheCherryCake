import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { isCartItem, toggleCartDrawer, type AppDispatch, type RootState } from '../../store';
import useTranslation from '../../i18n/useTranslation';

export function CartBadge({ className = '' }: { className?: string }) {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const items = useSelector((state: RootState) => state.cart.items);
  const totalCount = items.reduce((sum, item) => sum + (isCartItem(item) ? item.quantity || 1 : 1), 0);
  const [popping, setPopping] = useState(false);

  useEffect(() => {
    if (totalCount > 0) {
      const raf = requestAnimationFrame(() => setPopping(true));
      const timer = setTimeout(() => setPopping(false), 350);
      return () => {
        cancelAnimationFrame(raf);
        clearTimeout(timer);
      };
    }
  }, [totalCount]);

  const handleOpen = () => {
    setPopping(true);
    setTimeout(() => setPopping(false), 350);
    dispatch(toggleCartDrawer());
  };

  return (
    <button
      type="button"
      onClick={handleOpen}
      className={`cart-trigger-btn ${popping ? 'pop-anim' : ''} ${className}`}
      data-testid="cart-badge-link"
      title="View Confectionery Bag"
      aria-label={`Shopping bag, ${totalCount} items`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 0 1-8 0" />
      </svg>
      <span className="cart-btn-text">{t('nav.bag', 'Bag')}</span>
      <span className="cart-counter-badge" data-testid="cart-badge-count">{totalCount}</span>
    </button>
  );
}

export default CartBadge;
