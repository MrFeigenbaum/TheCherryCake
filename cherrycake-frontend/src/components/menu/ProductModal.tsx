import { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import axios from 'axios';

import { api } from '../../api/client';
import Button from '../ui/Button';
import Checkbox from '../ui/Checkbox';
import Modal from '../ui/Modal';
import Radio from '../ui/Radio';
import { getProductImage } from '../../constants/productImages';
import {
  translateModifierGroupName,
  translateModifierName,
  translateProductDescription,
  translateProductName,
} from '../../i18n/catalog';
import { useTranslation } from '../../i18n/useTranslation';
import type { RootState } from '../../store';
import {
  loadErrorText,
  type AddCartItemPayload,
  type LoadError,
  type ModifierGroup,
  type Product,
  type ProductDetails,
} from './menuTypes';

interface ProductModalProps {
  product: Product | null;
  open: boolean;
  currentRegion: string;
  onAdd: (item: AddCartItemPayload) => void;
  onClose: () => void;
}

export function ProductModal({
  product,
  open,
  currentRegion,
  onAdd,
  onClose,
}: ProductModalProps) {
  const currency = useSelector((state: RootState) => state.region.currencyCode);
  const symbol = useSelector((state: RootState) => state.region.currencySymbol);
  const { t } = useTranslation();

  const [quantity, setQuantity] = useState(1);
  const [selectedModifiers, setSelectedModifiers] = useState<Record<number, number[]>>({});
  const [retryKey, setRetryKey] = useState(0);
  const requestKey = product && open ? `${product.id}:${currentRegion}:${retryKey}` : '';
  const [detailsResult, setDetailsResult] = useState<{
    key: string;
    data: ProductDetails | null;
    error: LoadError;
  } | null>(null);

  useEffect(() => {
    if (!product || !open) return;

    const controller = new AbortController();

    api
      .get<ProductDetails>(`/products/${product.id}`, {
        params: { region: currentRegion },
        signal: controller.signal,
        silent: true,
      })
      .then(({ data }) => {
        if (!controller.signal.aborted) {
          setDetailsResult({ key: requestKey, data, error: '' });
        }
      })
      .catch((err) => {
        if (!controller.signal.aborted && !axios.isCancel(err)) {
          setDetailsResult({ key: requestKey, data: null, error: 'options' });
        }
      });

    return () => {
      controller.abort();
    };
  }, [currentRegion, open, product, requestKey]);

  if (!product) return null;

  const activeResult = detailsResult?.key === requestKey ? detailsResult : null;
  const details = activeResult?.data ?? null;
  const loading = Boolean(requestKey) && activeResult === null;
  const error = activeResult?.error ?? '';

  const productDetails = details ?? product;
  const requiredGroupsComplete =
    details?.modifierGroups
      .filter((group) => group.isRequired)
      .every((group) => (selectedModifiers[group.id]?.length ?? 0) > 0) ?? false;

  function updateModifierSelection(group: ModifierGroup, modifierId: number, checked: boolean) {
    setSelectedModifiers((current) => {
      const currentSelection = current[group.id] ?? [];
      const nextSelection =
        group.type === 'SINGLE'
          ? checked
            ? [modifierId]
            : currentSelection.filter((id) => id !== modifierId)
          : checked
            ? [...currentSelection, modifierId]
            : currentSelection.filter((id) => id !== modifierId);

      return { ...current, [group.id]: nextSelection };
    });
  }

  const productImage = getProductImage(productDetails.name);
  const displayTitle = translateProductName(t, product.name);
  const displayDetailName = translateProductName(t, productDetails.name);
  const displayDescription = translateProductDescription(
    t,
    productDetails.name,
    productDetails.description,
  );

  return (
    <Modal open={open} title={displayTitle} onClose={onClose} closeLabel={t('common.close', 'Close')}>
      <div className="cc-menu-modal-body">
        <div className="cc-menu-modal-img-frame">
          <img src={productImage} alt={displayDetailName} className="cc-menu-fit-img" />
        </div>
        <p className="cc-menu-modal-desc">{displayDescription}</p>

        <div className="cc-menu-modal-qty-block">
          <strong>{t('menu.quantity', 'Quantity')}</strong>
          <div className="cc-menu-modal-qty-row">
            <Button
              type="button"
              variant="secondary"
              aria-label={t('menu.decreaseQuantity', 'Decrease quantity')}
              onClick={() => setQuantity((value) => Math.max(1, value - 1))}
            >
              -
            </Button>
            <span aria-live="polite" className="cc-menu-modal-qty-value">
              {quantity}
            </span>
            <Button
              type="button"
              variant="secondary"
              aria-label={t('menu.increaseQuantity', 'Increase quantity')}
              onClick={() => setQuantity((value) => value + 1)}
            >
              +
            </Button>
          </div>
        </div>

        {loading && (
          <p className="cc-menu-modal-loading">
            {t('menu.loadingOptions', 'Loading product options...')}
          </p>
        )}
        {error && (
          <div role="alert" className="cc-menu-modal-error">
            <span>{loadErrorText(t, error)}</span>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRetryKey((value) => value + 1)}
            >
              {t('common.retry', 'Try again')}
            </Button>
          </div>
        )}
        {details?.modifierGroups.map((group) => (
          <fieldset key={group.id} className="cc-menu-modifier-group">
            <legend className="cc-menu-modifier-legend">
              {group.isRequired
                ? t('menu.groupRequired', '{name} (Required)', {
                    name: translateModifierGroupName(t, group.name),
                  })
                : t('menu.groupOptional', '{name} (Optional)', {
                    name: translateModifierGroupName(t, group.name),
                  })}
            </legend>
            {group.modifiers.map((modifier) => {
              const checked = selectedModifiers[group.id]?.includes(modifier.id) ?? false;
              const translatedModifierName = translateModifierName(t, modifier.name);
              const label =
                modifier.priceDelta > 0
                  ? t('menu.modifierWithPrice', '{name} (+{symbol} {price} {currency})', {
                      name: translatedModifierName,
                      symbol,
                      price: modifier.priceDelta.toLocaleString('en-US', {
                        maximumFractionDigits: 2,
                      }),
                      currency,
                    })
                  : translatedModifierName;

              return group.type === 'SINGLE' ? (
                <Radio
                  key={modifier.id}
                  name={`modifier-group-${group.id}`}
                  value={String(modifier.id)}
                  label={label}
                  checked={checked}
                  onChange={() => updateModifierSelection(group, modifier.id, true)}
                  onClick={
                    !group.isRequired
                      ? () => {
                          if (checked) {
                            updateModifierSelection(group, modifier.id, false);
                          }
                        }
                      : undefined
                  }
                  onKeyDown={
                    !group.isRequired
                      ? (event) => {
                          if (
                            checked &&
                            (event.key === ' ' || event.key === 'Backspace' || event.key === 'Delete')
                          ) {
                            event.preventDefault();
                            updateModifierSelection(group, modifier.id, false);
                          }
                        }
                      : undefined
                  }
                />
              ) : (
                <Checkbox
                  key={modifier.id}
                  label={label}
                  checked={checked}
                  onChange={(event) =>
                    updateModifierSelection(group, modifier.id, event.target.checked)
                  }
                />
              );
            })}
          </fieldset>
        ))}

        <Button
          type="button"
          disabled={loading || Boolean(error) || !requiredGroupsComplete}
          onClick={() => {
            onAdd({
              productId: productDetails.id,
              name: productDetails.name,
              quantity,
              modifierIds: Object.values(selectedModifiers).flat(),
              photoUrl: productImage,
              unitPrice: productDetails.price,
              imageUrl: productImage,
            });
            onClose();
          }}
        >
          {t('menu.addToCart', 'Add to Cart')}
        </Button>
      </div>
    </Modal>
  );
}
