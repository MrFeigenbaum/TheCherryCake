import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';

import { api } from '../api/client';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { getProductImage } from '../constants/productImages';
import { translateProductDescription, translateProductName } from '../i18n/catalog';
import { useTranslation } from '../i18n/useTranslation';
import { addToCart, showToast, type AppDispatch, type RootState } from '../store';
import {
  ESTIMATED_COLD_START_SECONDS,
  getWarmupStartedAt,
  markBackendReady,
} from '../utils/backendWarmup';
import {
  loadErrorText,
  translateCategoryName,
  type Category,
  type LoadError,
  type Product,
} from '../components/menu/menuTypes';
import { MenuWarmupBanner } from '../components/menu/MenuWarmupBanner';
import { ProductModal } from '../components/menu/ProductModal';
import './Menu.css';

const MENU_RETRY_INTERVAL_SECONDS = 4;
const MENU_MAX_AUTO_RETRIES = 18;

export default function Menu() {
  const dispatch = useDispatch<AppDispatch>();
  const currentRegion = useSelector((state: RootState) => state.region.code);
  const currency = useSelector((state: RootState) => state.region.currencyCode);
  const symbol = useSelector((state: RootState) => state.region.currencySymbol);
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('category');
  const selectedCategoryId = categoryParam ? Number(categoryParam) : undefined;
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [attemptSeq, setAttemptSeq] = useState(0);
  const [autoRetryCount, setAutoRetryCount] = useState(0);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const handledFailureRef = useRef<number | null>(null);

  const [categoriesResult, setCategoriesResult] = useState<{
    attempt: number;
    data: Category[];
    error: LoadError;
    failedAt?: number;
  } | null>(null);
  const productsKey = `${currentRegion}:${selectedCategoryId ?? 'all'}:${attemptSeq}`;
  const [productsResult, setProductsResult] = useState<{
    key: string;
    data: Product[];
    error: LoadError;
    failedAt?: number;
  } | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    api
      .get<Category[]>('/categories', {
        signal: controller.signal,
        silent: true,
        timeout: 65000,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          markBackendReady();
          setCategoriesResult({ attempt: attemptSeq, data, error: '' });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && !axios.isCancel(err)) {
          setCategoriesResult({
            attempt: attemptSeq,
            data: [],
            error: 'categories',
            failedAt: Date.now(),
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [attemptSeq]);

  useEffect(() => {
    const controller = new AbortController();
    const params: { region: string; categoryId?: number } = { region: currentRegion };
    if (selectedCategoryId !== undefined && Number.isInteger(selectedCategoryId)) {
      params.categoryId = selectedCategoryId;
    }

    api
      .get<Product[]>('/products', {
        params,
        signal: controller.signal,
        silent: true,
        timeout: 65000,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          markBackendReady();
          setProductsResult({ key: productsKey, data, error: '' });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && !axios.isCancel(err)) {
          setProductsResult({
            key: productsKey,
            data: [],
            error: 'products',
            failedAt: Date.now(),
          });
        }
      });

    return () => {
      controller.abort();
    };
  }, [currentRegion, selectedCategoryId, productsKey]);

  const activeCategoriesResult =
    categoriesResult?.attempt === attemptSeq ? categoriesResult : null;
  const activeProductsResult = productsResult?.key === productsKey ? productsResult : null;
  const categories = activeCategoriesResult?.data?.length
    ? activeCategoriesResult.data
    : (categoriesResult?.data ?? []);
  const products = activeProductsResult?.data ?? [];
  const loadingCategories = activeCategoriesResult === null;
  const loadingProducts = activeProductsResult === null;
  const rawError: LoadError = activeCategoriesResult?.error || activeProductsResult?.error || '';
  const isAutoRetrying = Boolean(rawError) && autoRetryCount < MENU_MAX_AUTO_RETRIES;
  const isWaitingForDb = loadingCategories || loadingProducts || isAutoRetrying;
  const latestFailedAt =
    activeCategoriesResult?.failedAt ?? activeProductsResult?.failedAt ?? null;

  useEffect(() => {
    if (!isWaitingForDb) return;

    const timer = window.setInterval(() => {
      const current = Date.now();
      setNowMs(current);

      if (
        isAutoRetrying &&
        latestFailedAt !== null &&
        handledFailureRef.current !== latestFailedAt &&
        current - latestFailedAt >= MENU_RETRY_INTERVAL_SECONDS * 1000
      ) {
        handledFailureRef.current = latestFailedAt;
        setAutoRetryCount((n) => n + 1);
        setAttemptSeq((n) => n + 1);
      }
    }, 500);

    return () => {
      window.clearInterval(timer);
    };
  }, [isWaitingForDb, isAutoRetrying, latestFailedAt]);

  const elapsedSeconds = Math.max(0, Math.floor((nowMs - getWarmupStartedAt()) / 1000));
  const remainingSeconds = Math.max(0, ESTIMATED_COLD_START_SECONDS - elapsedSeconds);
  const progressPercent = Math.min(
    94,
    Math.max(12, Math.round((elapsedSeconds / ESTIMATED_COLD_START_SECONDS) * 90)),
  );
  const retryCountdown =
    isAutoRetrying && latestFailedAt !== null
      ? Math.max(0, MENU_RETRY_INTERVAL_SECONDS - Math.floor((nowMs - latestFailedAt) / 1000))
      : 0;

  function triggerImmediateCheck() {
    handledFailureRef.current = latestFailedAt;
    setAutoRetryCount(0);
    setAttemptSeq((n) => n + 1);
  }

  function selectCategory(categoryId?: number) {
    if (categoryId === undefined) {
      setSearchParams({});
      return;
    }
    setSearchParams({ category: String(categoryId) });
  }

  return (
    <section className="menu-page">
      <div>
        <p className="cc-eyebrow cc-menu-eyebrow">{t('menu.eyebrow', 'Our selection')}</p>
        <h2 className="cc-menu-heading">{t('menu.title', 'Artisan Menu')}</h2>
      </div>

      <div
        role="tablist"
        aria-label={t('menu.categoriesAria', 'Product categories')}
        className="cc-menu-tablist"
      >
        <button
          type="button"
          role="tab"
          aria-selected={selectedCategoryId === undefined}
          className={`cc-menu-tab ${selectedCategoryId === undefined ? 'is-active' : ''}`}
          onClick={() => selectCategory()}
        >
          {t('menu.allCategories', 'All')}
        </button>
        {categories.map((category) => {
          const active = selectedCategoryId === category.id;
          return (
            <button
              key={category.id}
              id={`tab-${category.id}`}
              type="button"
              role="tab"
              aria-selected={active}
              className={`cc-menu-tab ${active ? 'is-active' : ''}`}
              onClick={() => selectCategory(category.id)}
            >
              {translateCategoryName(t, category.name)}
            </button>
          );
        })}
      </div>

      <div
        id="product-grid"
        role="tabpanel"
        aria-labelledby={selectedCategoryId ? `tab-${selectedCategoryId}` : undefined}
        className="cc-menu-product-grid"
      >
        {isWaitingForDb ? (
          <MenuWarmupBanner
            remainingSeconds={remainingSeconds}
            elapsedSeconds={elapsedSeconds}
            progressPercent={progressPercent}
            isAutoRetrying={isAutoRetrying}
            retryCountdown={retryCountdown}
            onCheckNow={triggerImmediateCheck}
            t={t}
          />
        ) : rawError ? (
          <div className="cc-menu-error-card" role="alert">
            <span>{loadErrorText(t, rawError)}</span>
            <Button type="button" onClick={triggerImmediateCheck}>
              {t('common.tryAgain', 'Try Again')}
            </Button>
          </div>
        ) : products.length === 0 ? (
          <p>{t('menu.noProducts', 'No products are available for this selection.')}</p>
        ) : (
          products.map((product, index) => {
            const displayProductName = translateProductName(t, product.name);
            const displayProductDesc = translateProductDescription(
              t,
              product.name,
              product.description,
            );

            return (
              <Card
                key={product.id}
                title={displayProductName}
                className="cc-menu-card cc-menu-card-item"
                onClick={() => setSelectedProduct(product)}
                style={{ '--stagger-index': Math.min(index, 8) } as CSSProperties}
              >
                <div>
                  <div className="cc-menu-card-img-frame">
                    <img
                      src={getProductImage(product.name)}
                      alt={displayProductName}
                      className="cc-menu-card-img cc-menu-fit-img"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <p className="cc-menu-card-desc">{displayProductDesc}</p>
                </div>
                <div className="cc-menu-card-footer">
                  <div className="cc-menu-card-price-stack">
                    <strong className="cc-menu-card-price">
                      {symbol}{' '}
                      {product.price.toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      })}{' '}
                      {currency}
                    </strong>
                    {product.inStock && (
                      <span className="cc-menu-card-stock">
                        {t('menu.inStock', 'In Stock')}
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedProduct(product);
                    }}
                  >
                    {t('menu.addToCart', 'Add to Cart')}
                  </Button>
                </div>
              </Card>
            );
          })
        )}
      </div>

      <ProductModal
        key={selectedProduct ? `${selectedProduct.id}-${currentRegion}` : 'closed'}
        product={selectedProduct}
        open={selectedProduct !== null}
        currentRegion={currentRegion}
        onAdd={(item) => {
          dispatch(addToCart(item));
          dispatch(
            showToast({
              type: 'success',
              message: t('menu.addedToBag', '{name} added to your bag!', {
                name: translateProductName(t, item.name),
              }),
            }),
          );
        }}
        onClose={() => setSelectedProduct(null)}
      />
    </section>
  );
}
