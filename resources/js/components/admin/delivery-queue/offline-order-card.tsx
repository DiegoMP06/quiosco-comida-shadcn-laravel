import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardFooter,
    CardHeader,
} from '@/components/ui/card';
import { formatMoney } from '@/lib/money';
import { OfflineDeliveryOrder } from '@/lib/offline-orders';
import { Clock, ExternalLink, MapPin, Phone, Trash2 } from 'lucide-react';

type OfflineOrderCardProps = {
    order: OfflineDeliveryOrder;
    onRemove: (orderId: number) => void;
};

export default function OfflineOrderCard({
    order,
    onRemove,
}: OfflineOrderCardProps) {
    const addr = order.address;
    const hasCoords = addr?.lat != null && addr?.lng != null;
    const fullAddress = addr
        ? `${addr.street} ${addr.number || 'S/N'}, ${addr.colony}, ${addr.city}${addr.zip ? ` (CP ${addr.zip})` : ''}`
        : null;

    const mapsUrl = hasCoords
        ? `https://www.google.com/maps?q=${addr?.lat},${addr?.lng}`
        : fullAddress
          ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fullAddress)}`
          : null;

    const hoursLeft = Math.max(
        1,
        Math.ceil((order.expires_at - Date.now()) / 3600000),
    );

    return (
        <Card className="border shadow-xs">
            <CardHeader className="space-y-2 p-3 pb-2">
                <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-foreground">
                            {order.customer_name}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                            <span>Orden #{order.id}</span>
                            {order.delivery_time != null && (
                                <span className="inline-flex items-center gap-1 font-semibold text-primary">
                                    <Clock className="size-3" />
                                    {order.delivery_time} min
                                </span>
                            )}
                        </div>
                    </div>

                    <Badge variant="outline" className="shrink-0 text-[10px]">
                        Expira en ~{hoursLeft} h
                    </Badge>
                </div>

                {order.phone && (
                    <a
                        href={`tel:${order.phone}`}
                        className="inline-flex w-fit items-center gap-1.5 rounded-md border border-primary/20 bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary hover:underline"
                    >
                        <Phone className="size-3.5 shrink-0" />
                        {order.phone}
                    </a>
                )}
            </CardHeader>

            <CardContent className="space-y-2.5 p-3 pt-1 text-xs">
                {addr && (
                    <div className="space-y-1 rounded-md border bg-muted/40 p-2.5">
                        <div className="flex items-center justify-between gap-2">
                            <span className="flex items-center gap-1 font-bold text-foreground">
                                <MapPin className="size-3.5 shrink-0 text-primary" />
                                {addr.name}
                            </span>

                            {mapsUrl && (
                                <a
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-primary hover:underline"
                                >
                                    Google Maps
                                    <ExternalLink className="size-3" />
                                </a>
                            )}
                        </div>

                        <p className="leading-snug text-muted-foreground">
                            {fullAddress}
                        </p>

                        {addr.description && (
                            <p className="border-t pt-1 text-[11px] text-muted-foreground italic">
                                Ref: {addr.description}
                            </p>
                        )}

                        {hasCoords && (
                            <p className="font-mono text-[10px] text-muted-foreground">
                                Coords: {addr.lat}, {addr.lng}
                            </p>
                        )}
                    </div>
                )}

                <div className="divide-y divide-border/40">
                    {order.items.map((item) => (
                        <div
                            key={`${order.id}-${item.id}-${item.variant_name ?? ''}`}
                            className="flex items-center justify-between gap-2 py-1"
                        >
                            <span className="truncate">
                                <strong className="mr-1">
                                    {item.quantity}x
                                </strong>
                                {item.name}
                                {item.variant_name && (
                                    <span className="ml-1 text-[10px] text-muted-foreground">
                                        ({item.variant_name})
                                    </span>
                                )}
                            </span>
                            <span className="shrink-0 font-mono font-semibold">
                                {formatMoney(item.unit_price * item.quantity)}
                            </span>
                        </div>
                    ))}
                </div>
            </CardContent>

            <CardFooter className="flex items-center justify-between border-t bg-muted/20 px-3 py-2">
                <span className="font-mono text-sm font-bold text-foreground">
                    Total: {formatMoney(order.total)}
                </span>

                <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() => onRemove(order.id)}
                    className="h-7 gap-1 px-2 text-xs text-destructive hover:text-destructive"
                >
                    <Trash2 className="size-3.5" />
                    Quitar
                </Button>
            </CardFooter>
        </Card>
    );
}
