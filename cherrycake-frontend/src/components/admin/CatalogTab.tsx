import type { AdminCategory, AdminProduct } from '../../api/admin';
import type { TranslateFn } from '../../i18n/useTranslation';
import CategoriesSection from './CategoriesSection';
import ProductsSection from './ProductsSection';

type CatalogTabProps = {
  t: TranslateFn;
  categories: AdminCategory[];
  products: AdminProduct[];
  canEdit: boolean;
  onChanged: () => void;
  onFlash: (message: string) => void;
};

export default function CatalogTab({
  t,
  categories,
  products,
  canEdit,
  onChanged,
  onFlash,
}: CatalogTabProps) {
  return (
    <div className="admin-grid admin-grid--catalog">
      <CategoriesSection
        t={t}
        categories={categories}
        canEdit={canEdit}
        onChanged={onChanged}
        onFlash={onFlash}
      />
      <ProductsSection
        t={t}
        categories={categories}
        products={products}
        canEdit={canEdit}
        onChanged={onChanged}
        onFlash={onFlash}
      />
    </div>
  );
}
