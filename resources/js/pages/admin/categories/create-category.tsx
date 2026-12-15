import CreateCategoryForm from '@/components/admin/categories/forms/create-category-form';
import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import routes from '@/routes/product-categories';
import { Head } from '@inertiajs/react';

export default function CreateCategoryPage() {
    return (
        <Container>
            <Head title="Crear Categoría" />

            <Header
                title="Crear Categoría"
                description="Aquí podrás crear una nueva categoría de productos."
                withBtn
                btnText="Volver"
                href={routes.index().url}
                btnType="back"
            />

            <CreateCategoryForm />
        </Container>
    );
}

CreateCategoryPage.layout = {
    breadcrumbs: [
        {
            title: 'Categorías',
            href: routes.index(),
        },
        {
            title: 'Crear Categoría',
            href: routes.create(),
        },
    ],
};
