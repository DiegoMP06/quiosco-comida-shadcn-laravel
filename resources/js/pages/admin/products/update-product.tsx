import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import { Product } from '@/types/products/products';
import { Head } from '@inertiajs/react';
import routes from '@/routes/products';
import UpdateProductForm from '@/components/admin/products/forms/update-product-form';
import { ProductCategory } from '@/types/products/categories';

type UpdateProductPageProps = {
    product: Product;
    categories: ProductCategory[];
};

export default function UpdateProductPage({
    product,
    categories,
}: UpdateProductPageProps) {
    return (
        <Container>
            <Head title={`Editar ${product.name}`} />

            <Header
                title={`Editar ${product.name}`}
                description="Aquí podrás editar un producto."
                withBtn
                btnText="Volver"
                href={routes.index().url}
                btnType="back"
            />

            <UpdateProductForm categories={categories} product={product} />
        </Container>
    );
}

UpdateProductPage.layout = (props: UpdateProductPageProps) => ({
    breadcrumbs: [
        {
            title: 'Programas',
            href: routes.index(),
        },
        {
            title: `Editar ${props.product.name}`,
            href: routes.edit({ product: props.product.id }),
        },
    ],
});
