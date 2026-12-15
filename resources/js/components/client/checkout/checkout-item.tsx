import { Button } from "@/components/ui/button";
import { MAX_ORDER_ITEMS, MIN_ORDER_ITEMS } from "@/consts/cart";
import { formatMoney } from "@/lib/money";
import { useCartStore } from "@/stores/cart";
import { OrderItem } from "@/types/kiosk/order";
import { Minus, Plus, Trash2 } from "lucide-react";

type CheckoutItemProps = {
    item: OrderItem;
};

export default function CheckoutItem({ item }: CheckoutItemProps) {
    const updateVariantQuantity = useCartStore(
        (state) => state.updateVariantQuantity,
    );
    const deleteVariantFromOrder = useCartStore(
        (state) => state.deleteVariantFromOrder,
    );

    return (
        <div className="space-y-3 py-4 first:pt-0 last:pb-0">
            <div className="flex items-center gap-3">
                {item.image && (
                    <img
                        src={item.image}
                        alt={item.name}
                        width={100}
                        height={100}
                        className="size-12 shrink-0 rounded-md bg-muted object-cover"
                    />
                )}
                <h4 className="min-w-0 flex-1 truncate text-sm font-semibold">
                    {item.name}
                </h4>
            </div>

            <div className="space-y-2.5">
                {item.variants.map((variant) => (
                    <div
                        key={variant.id}
                        className="flex items-center justify-between gap-4 rounded-lg bg-muted/40 p-2.5"
                    >
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs text-muted-foreground">
                                {item.with_variants && (
                                    <span className="font-medium text-foreground">
                                        {variant.name} •{" "}
                                    </span>
                                )}
                                {formatMoney(variant.price)} c/u
                            </p>
                            <p className="mt-0.5 text-sm font-bold text-primary">
                                {formatMoney(variant.price * variant.quantity)}
                            </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-8 rounded-full"
                                disabled={variant.quantity <= MIN_ORDER_ITEMS}
                                onClick={() =>
                                    updateVariantQuantity(
                                        item.id,
                                        variant.id,
                                        variant.quantity - 1,
                                    )
                                }
                                aria-label="Restar uno"
                            >
                                <Minus className="size-3.5" />
                            </Button>

                            <span className="w-6 text-center text-sm font-bold">
                                {variant.quantity}
                            </span>

                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-8 rounded-full"
                                disabled={variant.quantity >= MAX_ORDER_ITEMS}
                                onClick={() =>
                                    updateVariantQuantity(
                                        item.id,
                                        variant.id,
                                        variant.quantity + 1,
                                    )
                                }
                                aria-label="Sumar uno"
                            >
                                <Plus className="size-3.5" />
                            </Button>

                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="ml-1 size-8 text-muted-foreground hover:text-destructive"
                                onClick={() =>
                                    deleteVariantFromOrder(item.id, variant.id)
                                }
                                aria-label={`Eliminar ${variant.name}`}
                            >
                                <Trash2 className="size-4" />
                            </Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
