import { useState } from 'react';
import type { FormEvent } from 'react';

import {
  adminApi,
  type AdminCategory,
  type AdminProduct,
  type ProductInput,
} from '../../api/admin';
import type { TranslateFn } from '../../i18n/useTranslation';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Select from '../ui/Select';
import { errorText } from './adminUtils';

type ProductsSectionProps = {
  t: TranslateFn;
  categories: AdminCategory[];
  products: AdminProduct[];
  canEdit: boolean;
  onChanged: () => void;
  onFlash: (message: string) => void;
};

const emptyProduct = (categoryId: number): ProductInput => ({
  categoryId,
  name: '',
  description: '',
  photoUrl: '',
  price: 10,
});

export default function ProductsSection({
  t,
  categories,
  products,
  canEdit,
  onChanged,
  onFlash,
}: ProductsSectionProps) {
  const [productForm, setProductForm] = useState<ProductInput>(emptyProduct(categories[0]?.id ?? 0));
  const [editingProduct, setEditingProduct] = useState<AdminProduct | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const categoryOptions = categories.map((category) => ({ value: String(category.id), label: category.name }));

  const run = async (action: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setError('');
    try {
      await action();
      onFlash(success);
      onChanged();
      return true;
    } catch (err) {
      setError(errorText(err, t('common.error', 'Something went wrong. Please try again.')));
      return false;
    } finally {
      setBusy(false);
    }
  };

  const submitProduct = async (event: FormEvent) => {
    event.preventDefault();
    const body: ProductInput = {
      ...productForm,
      name: productForm.name.trim(),
      description: productForm.description.trim(),
      photoUrl: productForm.photoUrl.trim(),
    };
    if (!body.name) {
      setError(t('admin.errorProductName', 'Enter a product name.'));
      return;
    }
    if (!body.categoryId) {
      setError(t('admin.errorProductCategory', 'Choose a category.'));
      return;
    }
    if (!editingProduct && (body.price === undefined || Number.isNaN(body.price) || body.price < 0)) {
      setError(t('admin.errorProductPrice', 'Enter a starting price of 0 or more.'));
      return;
    }
    const ok = await run(
      () =>
        editingProduct
          ? adminApi.updateProduct(editingProduct.id, body)
          : adminApi.createProduct(body),
      t('admin.productSaved', 'Product saved.'),
    );
    if (ok) {
      setProductForm(emptyProduct(categories[0]?.id ?? 0));
      setEditingProduct(null);
    }
  };

  const startEditProduct = (product: AdminProduct) => {
    setEditingProduct(product);
    setProductForm({
      categoryId: product.categoryId,
      name: product.name,
      description: product.description ?? '',
      photoUrl: product.photoUrl ?? '',
    });
  };

  const removeProduct = async (product: AdminProduct) => {
    if (
      !window.confirm(
        t(
          'admin.confirmDeleteProduct',
          'Delete "{name}"? A product that was ever ordered is hidden instead of deleted.',
          { name: product.name },
        ),
      )
    ) {
      return;
    }
    await run(
      async () => {
        const result = await adminApi.deleteProduct(product.id);
        if (!result.deleted) {
          onFlash(
            t(
              'admin.productHidden',
              '"{name}" has orders, so it was hidden (out of stock everywhere) instead of deleted.',
              { name: product.name },
            ),
          );
        }
      },
      t('admin.productDeleted', 'Product removed.'),
    );
  };

  return (
    <section className="admin-card">
      <h2>{t('admin.productsTitle', 'Products')}</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">{t('admin.colProduct', 'Product')}</th>
              <th scope="col">{t('admin.colCategory', 'Category')}</th>
              <th scope="col">{t('admin.colAvailableIn', 'Available in')}</th>
              {canEdit && <th scope="col">{t('admin.colActions', 'Actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const available = product.prices.filter((price) => price.inStock).length;
              return (
                <tr key={product.id}>
                  <td>
                    <strong>{product.name}</strong>
                    {product.description && <div className="admin-muted">{product.description}</div>}
                  </td>
                  <td>{product.categoryName}</td>
                  <td>
                    {t('admin.availableCount', '{available} of {total} regions', {
                      available,
                      total: product.prices.length,
                    })}
                  </td>
                  {canEdit && (
                    <td className="admin-actions">
                      <button type="button" className="admin-link" onClick={() => startEditProduct(product)}>
                        {t('common.edit', 'Edit')}
                      </button>
                      <button
                        type="button"
                        className="admin-link admin-link--danger"
                        onClick={() => removeProduct(product)}
                      >
                        {t('common.delete', 'Delete')}
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {canEdit && (
        <form className="admin-form" onSubmit={submitProduct}>
          <h3>
            {editingProduct
              ? t('admin.editProduct', 'Edit "{name}"', { name: editingProduct.name })
              : t('admin.newProduct', 'New product')}
          </h3>
          <Select
            id="admin-product-category"
            label={t('admin.colCategory', 'Category')}
            options={categoryOptions}
            value={String(productForm.categoryId)}
            onChange={(event) => setProductForm({ ...productForm, categoryId: Number(event.target.value) })}
          />
          <Input
            id="admin-product-name"
            label={t('admin.colName', 'Name')}
            value={productForm.name}
            onChange={(event) => setProductForm({ ...productForm, name: event.target.value })}
            maxLength={150}
            required
          />
          <Input
            id="admin-product-description"
            label={t('admin.colDescription', 'Description')}
            value={productForm.description}
            onChange={(event) => setProductForm({ ...productForm, description: event.target.value })}
            maxLength={1000}
          />
          <Input
            id="admin-product-photo"
            label={t('admin.colPhotoUrl', 'Photo URL')}
            value={productForm.photoUrl}
            onChange={(event) => setProductForm({ ...productForm, photoUrl: event.target.value })}
            maxLength={500}
            placeholder="/images/1.jpg"
          />
          {!editingProduct && (
            <Input
              id="admin-product-price"
              label={t('admin.startingPrice', 'Starting price (conventional units, used in every region)')}
              type="number"
              inputMode="decimal"
              min={0}
              step="0.01"
              value={productForm.price ?? ''}
              onChange={(event) => setProductForm({ ...productForm, price: Number(event.target.value) })}
            />
          )}
          <div className="admin-form-actions">
            <Button type="submit" loading={busy} loadingLabel={t('common.loading', 'Loading...')}>
              {t('common.save', 'Save')}
            </Button>
            {editingProduct && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingProduct(null);
                  setProductForm(emptyProduct(categories[0]?.id ?? 0));
                }}
              >
                {t('common.cancel', 'Cancel')}
              </Button>
            )}
          </div>
        </form>
      )}
      {error && (
        <p className="admin-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
