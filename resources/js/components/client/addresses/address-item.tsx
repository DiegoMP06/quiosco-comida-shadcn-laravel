import ConfirmDialog from '@/components/app/confirm-dialog';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import userAddresses from '@/routes/user-addresses';
import { UserAddress } from '@/types/client/addresses';
import { Link, router } from '@inertiajs/react';
import { Edit2, MapPin, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

type AddressItemProps = {
    address: UserAddress;
};

export default function AddressItem({ address }: AddressItemProps) {
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleDelete = () => {
        setLoading(true);
        router.delete(userAddresses.destroy({ user_address: address.id }), {
            preserveScroll: true,
            onSuccess: () => {
                toast.success('La dirección se elimino correctamente');
            },
            onError(errors) {
                Object.values(errors).forEach((e) => toast.error(e));
            },
            onFinish() {
                setLoading(false);
            },
        });
    };

    return (
        <>
            <Card className="flex flex-col justify-between">
                <CardHeader className="pb-3">
                    <CardTitle className="flex items-center gap-2 text-base font-bold">
                        <MapPin className="size-4 shrink-0 text-primary" />
                        <span className="truncate">{address.name}</span>
                    </CardTitle>
                </CardHeader>

                <CardContent className="flex-1 space-y-1 text-sm text-muted-foreground">
                    <p className="font-semibold text-foreground">
                        {address.street} {address.number}
                    </p>
                    <p>
                        Col. {address.colony}, {address.city}
                    </p>
                    {address.zip && <p>C.P. {address.zip}</p>}
                    {address.description && (
                        <p className="line-clamp-2 pt-1 text-xs text-muted-foreground/80 italic">
                            "{address.description}"
                        </p>
                    )}
                </CardContent>

                <CardFooter className="flex justify-end gap-2 border-t pt-3">
                    <Link
                        href={userAddresses.edit({ user_address: address.id })}
                    >
                        <Button
                            variant="outline"
                            size="sm"
                            className="h-8 gap-1.5"
                        >
                            <Edit2 className="size-3.5" />
                            Editar
                        </Button>
                    </Link>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 text-destructive hover:bg-destructive/10"
                        onClick={() => setOpen(true)}
                    >
                        <Trash2 className="size-3.5" />
                        Eliminar
                    </Button>
                </CardFooter>
            </Card>

            <ConfirmDialog
                open={open}
                onOpenChange={setOpen}
                title="¿Eliminar dirección?"
                description="Esta acción eliminará la dirección seleccionada. Tus pedidos previos mantendrán su historial intacto."
                confirmText="Eliminar dirección"
                variant="destructive"
                onConfirm={handleDelete}
                loading={loading}
            />
        </>
    );
}
