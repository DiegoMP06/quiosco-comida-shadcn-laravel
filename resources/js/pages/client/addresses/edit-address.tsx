import UpdateAddressForm from "@/components/client/addresses/forms/update-address-form";
import Container from "@/components/dashboard/container";
import Header from "@/components/dashboard/header";
import routes from "@/routes/user-addresses";
import { UserAddress } from "@/types/client/addresses";
import { Head } from "@inertiajs/react";

type EditAddressProps = {
    address: UserAddress;
};

export default function EditAddress({ address }: EditAddressProps) {
    return (
        <Container>
            <Head title={`Editar ${address.name}`} />

            <Header
                title={`Editar ${address.name}`}
                description="Modifica los datos o arrastra el pin en el mapa para ajustar la ubicación"
                withBtn
                btnText="Volver"
                href={routes.index().url}
                btnType="back"
            />

            <UpdateAddressForm address={address} />
        </Container>
    );
}

EditAddress.layout = (props: EditAddressProps) => ({
    breadcrumbs: [
        { title: "Direcciones", href: routes.index() },
        {
            title: `Editar ${props.address.name}`,
            href: routes.edit({ user_address: props.address.id }),
        },
    ],
});
