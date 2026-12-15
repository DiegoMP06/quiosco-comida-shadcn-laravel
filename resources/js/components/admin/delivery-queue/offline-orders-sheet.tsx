import { EmptyState } from '@/components/app/empty-state';
import { Badge } from '@/components/ui/badge';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { OfflineDeliveryOrder } from '@/lib/offline-orders';
import { HardDriveDownload, WifiOff } from 'lucide-react';
import OfflineOrderCard from './offline-order-card';

type OfflineOrdersSheetProps = {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    orders: OfflineDeliveryOrder[];
    isOnline: boolean;
    onRemove: (orderId: number) => void;
};

export default function OfflineOrdersSheet({
    open,
    onOpenChange,
    orders,
    isOnline,
    onRemove,
}: OfflineOrdersSheetProps) {
    return (
        <Sheet open={open} onOpenChange={onOpenChange}>
            <SheetContent className="flex w-full flex-col sm:max-w-lg">
                <SheetHeader className="border-b pb-3">
                    <div className="flex items-center gap-2">
                        <SheetTitle className="flex items-center gap-2 text-base font-bold">
                            <HardDriveDownload className="size-5 text-primary" />
                            Entregas guardadas (Offline)
                        </SheetTitle>
                        {!isOnline && (
                            <Badge
                                variant="destructive"
                                className="gap-1 text-[10px]"
                            >
                                <WifiOff className="size-3" />
                                Sin conexión
                            </Badge>
                        )}
                    </div>
                    <SheetDescription className="text-xs">
                        Datos almacenados localmente en este dispositivo para
                        consulta sin internet. Se eliminan automáticamente
                        después de 24 horas.
                    </SheetDescription>
                </SheetHeader>

                <div className="flex-1 space-y-3 overflow-y-auto py-4">
                    {orders.length === 0 ? (
                        <EmptyState
                            icon={HardDriveDownload}
                            title="Sin entregas guardadas"
                            description="Presiona «Guardar offline» en cualquier orden de delivery para tener los datos del cliente y su ubicación disponibles sin internet."
                        />
                    ) : (
                        orders.map((order) => (
                            <OfflineOrderCard
                                key={order.id}
                                order={order}
                                onRemove={onRemove}
                            />
                        ))
                    )}
                </div>
            </SheetContent>
        </Sheet>
    );
}
