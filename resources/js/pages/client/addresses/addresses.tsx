import { EmptyState } from "@/components/app/empty-state";
import AddressItem from "@/components/client/addresses/address-item";
import Container from "@/components/dashboard/container";
import Header from "@/components/dashboard/header";
import { Button } from "@/components/ui/button";
import { orders } from "@/routes/client";
import {
    default as routes,
    default as userAddresses,
} from "@/routes/user-addresses";
import { UserAddress } from "@/types/client/addresses";
import { Head, Link } from "@inertiajs/react";
import { MapPin, Plus } from "lucide-react";

type AddressesIndexProps = {
    addresses: UserAddress[];
};

export default function AddressesIndex({ addresses }: AddressesIndexProps) {
    return (
        <Container>
            <Head title="Mis Direcciones" />

            <Header
                title="Mis Direcciones"
                description="Gestiona las ubicaciones para tus pedidos con entrega a domicilio"
                withBtn
                btnText="Nueva Dirección"
                href={routes.create().url}
            />

            {addresses.length === 0 ? (
                <EmptyState
                    icon={MapPin}
                    title="No tienes direcciones registradas"
                    description="Agrega una dirección para solicitar comida con entrega a domicilio rápidamente."
                    action={
                        <Link href={userAddresses.create()}>
                            <Button className="gap-2 font-bold">
                                <Plus className="size-4" />
                                Agregar mi primera dirección
                            </Button>
                        </Link>
                    }
                />
            ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 pt-10">
                    {addresses.map((address) => (
                        <AddressItem key={address.id} address={address} />
                    ))}
                </div>
            )}
        </Container>
    );
}

AddressesIndex.layout = {
    breadcrumbs: [
        { title: "Mis Pedidos", href: orders() },
        { title: "Direcciones", href: routes.index() },
    ],
};
