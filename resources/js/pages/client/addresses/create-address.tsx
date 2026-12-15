import CreateAddressForm from '@/components/client/addresses/forms/create-address-form';
import Container from '@/components/dashboard/container';
import Header from '@/components/dashboard/header';
import routes from '@/routes/user-addresses';
import { Head } from '@inertiajs/react';

export default function CreateAddressPage() {
    return (
        <Container>
            <Head title="Nueva Dirección" />

            <Header
                title="Nueva Dirección de Entrega"
                description="Ingresa los datos de tu domicilio y ubícalo en el mapa interactivo"
                withBtn
                btnText="Volver"
                href={routes.index().url}
                btnType="back"
            />

            <CreateAddressForm />
        </Container>
    );
}

CreateAddressPage.layout = {
    breadcrumbs: [
        { title: 'Direcciones', href: routes.index() },
        { title: 'Nueva Dirección', href: routes.create() },
    ],
};
