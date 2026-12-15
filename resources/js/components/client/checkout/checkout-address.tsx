import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { login } from "@/routes";
import { edit } from "@/routes/profile";
import userAddresses from "@/routes/user-addresses";
import { useCartStore } from "@/stores/cart";
import { Auth } from "@/types";
import { UserAddress } from "@/types/client/addresses";
import { Link, usePage } from "@inertiajs/react";
import { AlertCircle, MapPin, Store, Truck } from "lucide-react";
import GuestNameForm from "./forms/guest-name-form";
import { useEffect } from "react";

type CheckoutAddressProps = {
    addresses: UserAddress[];
};

export default function CheckoutAddress({ addresses }: CheckoutAddressProps) {
    const { auth, new_address_id } = usePage<{
        auth?: Auth;
        new_address_id: number | null;
    }>().props;
    const { user } = auth;
    const { homeDelivery, setHomeDelivery, address, setAddress } =
        useCartStore();

    const hasPhone = !!user?.phone;

    useEffect(() => {
        if (new_address_id) {
            setAddress(new_address_id);
        }
    }, []);

    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="text-base font-bold">
                    Modalidad de Entrega
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {user?.is_client ? (
                    <div className="grid grid-cols-2 gap-4">
                        <button
                            type="button"
                            onClick={() => setHomeDelivery(false)}
                            className={`flex cursor-pointer flex-col items-center justify-between rounded-lg border-2 p-4 text-left transition-all hover:bg-muted/40 ${
                                !homeDelivery
                                    ? "border-primary bg-primary/5"
                                    : "border-muted"
                            }`}
                        >
                            <Store className="mb-2 size-8 text-primary" />
                            <span className="text-center text-sm font-bold">
                                Para Comer Aquí
                            </span>
                            <span className="mt-1 text-center text-xs text-muted-foreground">
                                Recoge en mostrador
                            </span>
                        </button>

                        <button
                            type="button"
                            onClick={() => setHomeDelivery(true)}
                            className={`flex cursor-pointer flex-col items-center justify-between rounded-lg border-2 p-4 text-left transition-all hover:bg-muted/40 ${
                                homeDelivery
                                    ? "border-primary bg-primary/5"
                                    : "border-muted"
                            }`}
                        >
                            <Truck className="mb-2 size-8 text-primary" />
                            <span className="text-center text-sm font-bold">
                                Entrega a Domicilio
                            </span>
                            <span className="mt-1 text-center text-xs text-muted-foreground">
                                Te lo llevamos a casa
                            </span>
                        </button>
                    </div>
                ) : (
                    <div className="space-y-3">
                        <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-4">
                            <Store className="size-6 shrink-0 text-primary" />
                            <div>
                                <h4 className="text-sm font-bold">
                                    Consumo en Local
                                </h4>
                                <p className="text-xs text-muted-foreground">
                                    Los pedidos como invitado se preparan para
                                    recoger en mostrador.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-2.5 rounded-lg border border-primary/20 bg-primary/5 p-3 text-xs text-muted-foreground">
                            <AlertCircle className="mt-0.5 size-4 shrink-0 text-primary" />
                            <span>
                                ¿Deseas entrega a domicilio?{" "}
                                <Link
                                    href={login()}
                                    className="font-bold text-primary underline underline-offset-2"
                                >
                                    Inicia sesión
                                </Link>{" "}
                                o regístrate para solicitar pedidos a domicilio.
                            </span>
                        </div>
                    </div>
                )}

                {!user && <GuestNameForm />}

                {user?.is_client && homeDelivery && (
                    <div className="space-y-4 border-t pt-2">
                        {!hasPhone ? (
                            <div className="space-y-2 rounded-lg border border-destructive/40 bg-destructive/10 p-4 text-sm text-destructive">
                                <div className="flex items-center gap-2 font-bold">
                                    <AlertCircle className="size-4" />
                                    <span>Teléfono no registrado</span>
                                </div>
                                <p className="text-xs">
                                    Para pedidos a domicilio requerimos un
                                    teléfono de contacto en tu perfil para que
                                    el repartidor pueda comunicarse.
                                </p>
                                <Link href={edit()}>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="destructive"
                                        className="mt-2"
                                    >
                                        Registrar teléfono en mi perfil
                                    </Button>
                                </Link>
                            </div>
                        ) : addresses.length === 0 ? (
                            <div className="space-y-3 rounded-lg border p-4 text-center text-sm">
                                <MapPin className="mx-auto size-8 text-muted-foreground" />
                                <p className="text-xs text-muted-foreground">
                                    No tienes direcciones guardadas para
                                    entrega.
                                </p>
                                <Link
                                    href={userAddresses.create({
                                        query: { in_checkout: true },
                                    })}
                                >
                                    <Button type="button" size="sm">
                                        Agregar Dirección
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <Label className="text-sm font-semibold">
                                        Selecciona tu dirección:
                                    </Label>
                                    <Link
                                        href={userAddresses.create({
                                            query: { in_checkout: true },
                                        })}
                                        className="text-xs font-bold text-primary hover:underline"
                                    >
                                        + Nueva
                                    </Link>
                                </div>

                                <div className="space-y-2">
                                    {addresses.map((addr) => (
                                        <label
                                            key={addr.id}
                                            className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-all ${
                                                address === addr.id
                                                    ? "border-primary bg-primary/5"
                                                    : "hover:bg-muted/40"
                                            }`}
                                        >
                                            <input
                                                type="radio"
                                                name="selectedAddress"
                                                checked={address === addr.id}
                                                onChange={() =>
                                                    setAddress(addr.id)
                                                }
                                                className="mt-1"
                                            />
                                            <div className="space-y-0.5 text-xs">
                                                <p className="font-bold text-foreground">
                                                    {addr.name}
                                                </p>
                                                <p className="text-muted-foreground">
                                                    {addr.street} {addr.number},{" "}
                                                    {addr.colony}, {addr.city}
                                                </p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
