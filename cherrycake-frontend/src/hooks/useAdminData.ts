import { useCallback, useEffect, useRef, useState } from 'react';

import {
  adminApi,
  type AdminCategory,
  type AdminProduct,
  type AdminRegion,
  type UserRole,
} from '../api/admin';
import type { ApiError } from '../components/admin/adminUtils';
import type { TranslateFn } from '../i18n/useTranslation';

export function useAdminData(t: TranslateFn) {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [regions, setRegions] = useState<AdminRegion[]>([]);
  const [users, setUsers] = useState<UserRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [notice, setNotice] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const flashTimerRef = useRef<number | null>(null);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    Promise.all([adminApi.categories(), adminApi.products(), adminApi.regions(), adminApi.users()])
      .then(([nextCategories, nextProducts, nextRegions, nextUsers]) => {
        if (!active) return;
        setCategories(nextCategories);
        setProducts(nextProducts);
        setRegions(nextRegions);
        setUsers(nextUsers);
      })
      .catch((error: ApiError) => {
        if (!active) return;
        const status = error.response?.status;
        setLoadError(
          status === 403
            ? t('admin.noAccess', 'Your account has no access to the admin panel.')
            : status === 401
              ? t('admin.sessionExpired', 'Your session has expired. Please sign in again.')
              : t('admin.loadError', 'Unable to load the admin data. Please try again.'),
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
    // The texts only change with the language; data is reloaded through reloadKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reloadKey]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
    };
  }, []);

  const replaceProduct = useCallback((updated: AdminProduct) => {
    setProducts((current) => current.map((product) => (product.id === updated.id ? updated : product)));
  }, []);

  const flash = useCallback((message: string) => {
    if (flashTimerRef.current !== null) {
      window.clearTimeout(flashTimerRef.current);
    }
    setNotice(message);
    flashTimerRef.current = window.setTimeout(() => {
      setNotice('');
      flashTimerRef.current = null;
    }, 3500);
  }, []);

  return {
    categories,
    products,
    regions,
    users,
    loading,
    loadError,
    notice,
    reload,
    replaceProduct,
    flash,
  };
}
