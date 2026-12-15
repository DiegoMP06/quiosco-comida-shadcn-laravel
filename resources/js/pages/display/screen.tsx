import ScreenContainer from '@/components/display/screen/screen-container';
import ScreenFooter from '@/components/display/screen/screen-footer';
import ScreenHeader from '@/components/display/screen/screen-header';
import { useReverbConnection } from '@/hooks/use-reverb-connection';
import echo from '@/lib/echo';
import { Order } from '@/types/orders/orders';
import { Head, router } from '@inertiajs/react';
import { useCallback, useEffect } from 'react';

type ScreenProps = {
    orders: Order[];
};

export default function DisplayScreenPage({ orders }: ScreenProps) {
    const handleReconnect = useCallback(() => {
        router.reload({
            only: ['orders'],
        });
    }, []);

    const { state: connectionState } = useReverbConnection(handleReconnect);

    useEffect(() => {
        if (!echo) return;

        const channel = echo.channel('orders.display');

        channel.listen('.order.display.updated', () => {
            handleReconnect();
        });

        return () => {
            channel.stopListening('.order.display.updated');
            echo.leaveChannel('orders.display');
        };
    }, [handleReconnect]);

    return (
        <div className="flex h-screen flex-col overflow-hidden">
            <Head title="Pantalla de Pedidos en Vivo" />

            <ScreenHeader connectionState={connectionState} />

            <ScreenContainer orders={orders} />

            <ScreenFooter />
        </div>
    );
}
