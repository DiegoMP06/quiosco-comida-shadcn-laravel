import { DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Replace } from 'lucide-react';
import { router } from '@inertiajs/react';
import products from '@/routes/products';
import { toast } from 'sonner';

type ToggleProductAvailabilityProps = {
    id: number;
};

export default function ToggleProductAvailability({
    id,
}: ToggleProductAvailabilityProps) {
    const handleToggleProductStatus = () => {
        router.patch(
            products.status({ product: id }),
            {},
            {
                onError(errors) {
                    Object.values(errors).forEach((e) => toast.error(e));
                },
                onSuccess() {
                    toast.success(
                        'La Disponibilidad se Actualizo Correctamente',
                    );
                },
            },
        );
    };

    return (
        <DropdownMenuItem onClick={handleToggleProductStatus}>
            <Replace />
            Cambiar disponibilidad
        </DropdownMenuItem>
    );
}
