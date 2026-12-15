import { Button } from '@/components/ui/button';
import { kiosk } from '@/routes';
import { orders } from '@/routes/client';
import { Auth } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Utensils } from 'lucide-react';

export default function OrderConfirmFooter() {
    const { auth } = usePage<{ auth?: Auth }>().props;

    return (
        <div className="flex flex-col items-center justify-center gap-4 pt-2 sm:flex-row">
            <Link href={kiosk()} className="w-full sm:w-auto">
                <Button variant="outline" className="w-full gap-2">
                    <ArrowLeft className="size-4" />
                    Hacer Otro Pedido
                </Button>
            </Link>

            {auth?.user && (
                <Link href={orders()} className="w-full sm:w-auto">
                    <Button className="w-full gap-2">
                        <Utensils className="size-4" />
                        Ver Mis Pedidos
                    </Button>
                </Link>
            )}
        </div>
    );
}
