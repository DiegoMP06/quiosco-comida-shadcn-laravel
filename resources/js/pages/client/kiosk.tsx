import KioskFilters from '@/components/kiosk/kiosk-filters';
import KioskHeader from '@/components/kiosk/kiosk-header';
import KioskItem from '@/components/kiosk/kiosk-item';
import KioskSidebar from '@/components/kiosk/kiosk-sidebar';
import { ProductCategory } from '@/types/products/categories';
import { Product } from '@/types/products/products';
import { Head } from '@inertiajs/react';
import { UtensilsCrossed } from 'lucide-react';

export type KioskFilters = {
    search?: string;
    category: number;
};

type KioskPageProps = {
    categories: ProductCategory[];
    filters: KioskFilters;
    products: Product[];
};

export default function KioskPage({
    categories,
    filters,
    products,
}: KioskPageProps) {
    return (
        <div className="min-h-screen pb-28">
            <Head title="Quiosco de Pedidos" />

            <KioskHeader />

            <KioskFilters categories={categories} filters={filters} />

            <main className="mx-auto my-6 max-w-7xl space-y-6 px-4">
                {products.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
                        <UtensilsCrossed className="mb-3 size-12 stroke-[1.5]" />
                        <h3 className="text-lg font-semibold">
                            No se encontraron productos
                        </h3>
                        <p className="mt-1 max-w-sm text-sm">
                            Intenta cambiar de categoría o buscar con otro
                            término.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                        {products.map((product) => (
                            <KioskItem key={product.id} product={product} />
                        ))}
                    </div>
                )}
            </main>

            <KioskSidebar />
        </div>
    );
}
