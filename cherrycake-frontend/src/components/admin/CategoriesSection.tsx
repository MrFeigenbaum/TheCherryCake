import { useState } from 'react';
import type { FormEvent } from 'react';

import { adminApi, type AdminCategory } from '../../api/admin';
import type { TranslateFn } from '../../i18n/useTranslation';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { errorText } from './adminUtils';

type CategoriesSectionProps = {
  t: TranslateFn;
  categories: AdminCategory[];
  canEdit: boolean;
  onChanged: () => void;
  onFlash: (message: string) => void;
};

export default function CategoriesSection({
  t,
  categories,
  canEdit,
  onChanged,
  onFlash,
}: CategoriesSectionProps) {
  const [categoryName, setCategoryName] = useState('');
  const [categoryOrder, setCategoryOrder] = useState(String(categories.length + 1));
  const [editingCategory, setEditingCategory] = useState<AdminCategory | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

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

  const submitCategory = async (event: FormEvent) => {
    event.preventDefault();
    const body = { name: categoryName.trim(), sortOrder: Number(categoryOrder) || 0 };
    if (!body.name) {
      setError(t('admin.errorCategoryName', 'Enter a category name.'));
      return;
    }
    const ok = await run(
      () =>
        editingCategory
          ? adminApi.updateCategory(editingCategory.id, body)
          : adminApi.createCategory(body),
      t('admin.categorySaved', 'Category saved.'),
    );
    if (ok) {
      setCategoryName('');
      setEditingCategory(null);
    }
  };

  const removeCategory = async (category: AdminCategory) => {
    if (!window.confirm(t('admin.confirmDeleteCategory', 'Delete category "{name}"?', { name: category.name }))) {
      return;
    }
    await run(() => adminApi.deleteCategory(category.id), t('admin.categoryDeleted', 'Category removed.'));
  };

  return (
    <section className="admin-card">
      <h2>{t('admin.categoriesTitle', 'Categories')}</h2>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th scope="col">{t('admin.colName', 'Name')}</th>
              <th scope="col">{t('admin.colOrder', 'Order')}</th>
              <th scope="col">{t('admin.colProducts', 'Products')}</th>
              {canEdit && <th scope="col">{t('admin.colActions', 'Actions')}</th>}
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id}>
                <td>{category.name}</td>
                <td>{category.sortOrder}</td>
                <td>{category.productCount}</td>
                {canEdit && (
                  <td className="admin-actions">
                    <button
                      type="button"
                      className="admin-link"
                      onClick={() => {
                        setEditingCategory(category);
                        setCategoryName(category.name);
                        setCategoryOrder(String(category.sortOrder));
                      }}
                    >
                      {t('common.edit', 'Edit')}
                    </button>
                    <button
                      type="button"
                      className="admin-link admin-link--danger"
                      disabled={category.productCount > 0}
                      title={
                        category.productCount > 0
                          ? t('admin.categoryNotEmpty', 'Move or delete its products first')
                          : undefined
                      }
                      onClick={() => removeCategory(category)}
                    >
                      {t('common.delete', 'Delete')}
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {canEdit && (
        <form className="admin-form" onSubmit={submitCategory}>
          <h3>
            {editingCategory
              ? t('admin.editCategory', 'Edit category "{name}"', { name: editingCategory.name })
              : t('admin.newCategory', 'New category')}
          </h3>
          <Input
            id="admin-category-name"
            label={t('admin.colName', 'Name')}
            value={categoryName}
            onChange={(event) => setCategoryName(event.target.value)}
            maxLength={100}
            required
          />
          <Input
            id="admin-category-order"
            label={t('admin.colOrder', 'Order')}
            type="number"
            inputMode="numeric"
            value={categoryOrder}
            onChange={(event) => setCategoryOrder(event.target.value)}
          />
          <div className="admin-form-actions">
            <Button type="submit" loading={busy} loadingLabel={t('common.loading', 'Loading...')}>
              {t('common.save', 'Save')}
            </Button>
            {editingCategory && (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingCategory(null);
                  setCategoryName('');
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
