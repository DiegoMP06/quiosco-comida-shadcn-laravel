import UpdateCategoryForm from '@/components/admin/categories/forms/update-category-form';
import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import routes from '@/routes/product-categories';
import { ProductCategory } from '@/types/products/categories';
import { Head } from '@inertiajs/react';

type UpdateCategoryPageProps = {
    category: ProductCategory;
};

export default function UpdateCategoryPage({
    category,
}: UpdateCategoryPageProps) {
    return (
        <Container>
            <Head title={`Editar ${category.name}`} />

            <Header
                title={`Editar ${category.name}`}
                description="Aquí podrás editar una categoría de productos."
                withBtn
                btnText="Volver"
                href={routes.index().url}
                btnType="back"
            />

            <UpdateCategoryForm category={category} />
        </Container>
    );
}

UpdateCategoryPage.layout = (props: UpdateCategoryPageProps) => ({
    breadcrumbs: [
        {
            title: 'Categorías',
            href: routes.index(),
        },
        {
            title: `Editar ${props.category.name}`,
            href: routes.edit({ product_category: props.category.id }),
        },
    ],
});
