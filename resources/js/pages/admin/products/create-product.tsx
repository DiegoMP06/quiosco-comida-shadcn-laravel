import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import { Head } from '@inertiajs/react';
import routes from '@/routes/products';
import CreateProductForm from '@/components/admin/products/forms/create-product-form';
import { ProductCategory } from '@/types/products/categories';

type CreateProductPageProps = {
    categories: ProductCategory[];
};

export default function CreateProductPage({
    categories,
}: CreateProductPageProps) {
    return (
        <Container>
            <Head title="Crear Producto" />

            <Header
                title="Crear Producto"
                description="Aquí podrás crear un nuevo producto."
                withBtn
                btnText="Volver"
                href={routes.index().url}
                btnType="back"
            />

            <CreateProductForm categories={categories} />
        </Container>
    );
}
