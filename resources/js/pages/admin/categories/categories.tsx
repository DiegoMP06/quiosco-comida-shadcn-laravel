import CategoryItem from '@/components/admin/categories/category-item';
import EmptyState from '@/components/app/empty-state';
import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import routes from '@/routes/product-categories';
import { ProductCategory } from '@/types/products/categories';
import { Head } from '@inertiajs/react';
import { Utensils } from 'lucide-react';

type CategoriesPageProps = {
    categories: ProductCategory[];
};

export default function CategoriesPage({ categories }: CategoriesPageProps) {
    return (
        <Container>
            <Head title="Categorías" />

            <Header
                title="Categorías"
                description="Aquí podrás administrar las categorías de productos."
                withBtn
                btnText="Crear Categoría"
                href={routes.create().url}
            />

            {categories.length === 0 ? (
                <EmptyState
                    icon={Utensils}
                    title="No se encontraron productos"
                    description="No hay Productos Creados"
                />
            ) : (
                <div className="grid grid-cols-1 gap-4 pt-10 md:grid-cols-2">
                    {categories.map((category) => (
                        <CategoryItem key={category.id} category={category} />
                    ))}
                </div>
            )}
        </Container>
    );
}

CategoriesPage.layout = {
    breadcrumbs: [
        {
            title: 'Categorías',
            href: routes.index(),
        },
    ],
};
