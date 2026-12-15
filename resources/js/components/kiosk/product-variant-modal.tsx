import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { MAX_ORDER_ITEMS, MIN_ORDER_ITEMS } from '@/consts/cart';
import { formatMoney } from '@/lib/money';
import { useCartStore } from '@/stores/cart';
import { OrderItemVariant } from '@/types/kiosk/order';
import { Product, ProductVariant } from '@/types/products/products';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

type ProductVariantModalProps = {
    product: Product;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export function ProductVariantModal({
    product,
    open,
    onOpenChange,
}: ProductVariantModalProps) {
    const addToOrder = useCartStore((state) => state.addToOrder);
    const updateOrder = useCartStore((state) => state.updateOrder);
    const existingItem = useCartStore((state) =>
        state.order.find((item) => item.id === product.id),
    );

    const availableVariants = useMemo(
        () => product.variants?.filter((variant) => variant.available),
        [product.variants],
    );

    const defaultVariant = useMemo(
        () => availableVariants?.[0] ?? product?.variants?.[0],
        [availableVariants, product.variants],
    );

    const [selectedVariant, setSelectedVariant] = useState<
        ProductVariant | undefined
    >(defaultVariant);
    const [quantity, setQuantity] = useState<number>(MIN_ORDER_ITEMS);

    const isEditing = useMemo(
        () =>
            Boolean(
                selectedVariant &&
                existingItem?.variants.some((v) => v.id === selectedVariant.id),
            ),
        [existingItem, selectedVariant],
    );

    useEffect(() => {
        if (!open) return;

        const currentItem = useCartStore.getState().getById(product.id);
        const variantInCart = availableVariants?.find((variant) =>
            currentItem?.variants.some((v) => v.id === variant.id),
        );
        const initialVariant = variantInCart ?? defaultVariant;
        const savedVariant = currentItem?.variants.find(
            (v) => v.id === initialVariant?.id,
        );

        setSelectedVariant(initialVariant);
        setQuantity(savedVariant ? savedVariant.quantity : MIN_ORDER_ITEMS);
    }, [open, product.id, availableVariants, defaultVariant]);

    const handleSelectVariant = (variant: ProductVariant) => {
        setSelectedVariant(variant);
        const savedVariant = existingItem?.variants.find(
            (v) => v.id === variant.id,
        );
        setQuantity(savedVariant ? savedVariant.quantity : MIN_ORDER_ITEMS);
    };

    const handleIncrement = () => {
        if (quantity >= MAX_ORDER_ITEMS) return;
        setQuantity((prev) => prev + 1);
    };

    const handleDecrement = () => {
        if (quantity <= MIN_ORDER_ITEMS) return;
        setQuantity((prev) => prev - 1);
    };

    const handleConfirm = () => {
        if (!selectedVariant) return;

        const { id, name, thumb_url, with_variants } = product;

        const newVariantFormatted: OrderItemVariant = {
            id: selectedVariant.id,
            name: selectedVariant.name,
            price: selectedVariant.price,
            quantity,
        };

        if (existingItem) {
            const variantExists = existingItem.variants.some(
                (variant) => variant.id === newVariantFormatted.id,
            );

            const variantsUpdated = variantExists
                ? existingItem.variants.map((variant) =>
                      variant.id === newVariantFormatted.id
                          ? newVariantFormatted
                          : variant,
                  )
                : [...existingItem.variants, newVariantFormatted];

            updateOrder({
                ...existingItem,
                name,
                image: thumb_url,
                with_variants,
                variants: variantsUpdated,
            });

            onOpenChange(false);
            return;
        }

        addToOrder({
            id,
            name,
            image: thumb_url,
            with_variants,
            variants: [newVariantFormatted],
        });
        onOpenChange(false);
    };

    const subtotal = useMemo(
        () => (selectedVariant?.price ?? 0) * quantity,
        [selectedVariant, quantity],
    );

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="flex max-h-[calc(100dvh-2rem)] flex-col overflow-hidden sm:max-w-md">
                <DialogHeader className="shrink-0">
                    <DialogTitle className="pr-6 text-xl font-bold">
                        {product.name}
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 space-y-4 overflow-y-auto py-2 pr-1">
                    {product.main_image_url && (
                        <div className="relative h-44 w-full overflow-hidden rounded-lg bg-muted sm:h-48">
                            <img
                                src={product.main_image_url}
                                alt={product.name}
                                width={500}
                                height={600}
                                className="h-full w-full object-cover"
                            />
                        </div>
                    )}

                    {product.with_variants && availableVariants!.length > 1 && (
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold">
                                Selecciona una opción:
                            </Label>
                            <div className="grid grid-cols-1 gap-2">
                                {availableVariants?.map((variant) => (
                                    <button
                                        key={variant.id}
                                        type="button"
                                        onClick={() =>
                                            handleSelectVariant(variant)
                                        }
                                        className={`flex items-center justify-between rounded-lg border p-3 text-left transition-all ${
                                            selectedVariant?.id === variant.id
                                                ? 'border-primary bg-primary/10 font-medium'
                                                : 'hover:bg-muted/50'
                                        }`}
                                    >
                                        <span>{variant.name}</span>
                                        <span className="font-semibold text-primary">
                                            {formatMoney(variant.price)}
                                        </span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="flex items-center justify-between pt-2">
                        <Label className="text-sm font-semibold">
                            Cantidad:
                        </Label>
                        <div className="flex items-center gap-3">
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-9 rounded-full"
                                onClick={handleDecrement}
                                disabled={quantity <= MIN_ORDER_ITEMS}
                                aria-label="Disminuir cantidad"
                            >
                                <Minus className="size-4" />
                            </Button>
                            <span className="w-8 text-center text-lg font-bold">
                                {quantity}
                            </span>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="size-9 rounded-full"
                                onClick={handleIncrement}
                                disabled={quantity >= MAX_ORDER_ITEMS}
                                aria-label="Aumentar cantidad"
                            >
                                <Plus className="size-4" />
                            </Button>
                        </div>
                    </div>

                    <div className="flex items-center justify-between border-t pt-3">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span className="text-xl font-bold text-primary">
                            {formatMoney(subtotal)}
                        </span>
                    </div>
                </div>

                <DialogFooter className="shrink-0 gap-2 pt-2 sm:gap-0">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={() => onOpenChange(false)}
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="button"
                        onClick={handleConfirm}
                        className="gap-2"
                        disabled={!selectedVariant}
                    >
                        <ShoppingBag className="size-4" />
                        {isEditing ? 'Guardar Cambios' : 'Agregar al pedido'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
