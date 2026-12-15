import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useCartStore } from '@/stores/cart';
import React from 'react';
import CheckoutItem from './checkout-item';

export default function CheckoutItemsContainer() {
    const getTotalCount = useCartStore((state) => state.getTotalCount);
    const clearCart = useCartStore((state) => state.clearCart);
    const order = useCartStore((state) => state.order);

    const totalCount = getTotalCount();

    return (
        <Card>
            <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base font-bold">
                    <span>Productos ({totalCount})</span>
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={clearCart}
                        className="h-8 px-2 text-xs text-muted-foreground hover:text-destructive"
                    >
                        Vaciar carrito
                    </Button>
                </CardTitle>
            </CardHeader>

            <CardContent className="divide-y">
                {order.map((item) => (
                    <CheckoutItem key={item.id} item={item} />
                ))}
            </CardContent>
        </Card>
    );
}
