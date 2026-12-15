import { formatMoney } from '@/lib/money';
import { Product } from '@/types/products/products';
import { ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { ProductVariantModal } from './product-variant-modal';
import { useState } from 'react';

type KioskItemProps = {
    product: Product;
};

export default function KioskItem({ product }: KioskItemProps) {
    const [openModal, setOpenModal] = useState(false);

    return (
        <>
            <div
                key={product.id}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border bg-card shadow-sm transition-all hover:shadow-md"
            >
                <div className="relative aspect-square w-full overflow-hidden bg-muted">
                    {product.main_image_url ? (
                        <img
                            src={product.main_image_url}
                            alt={product.name}
                            width={500}
                            height={600}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                    ) : (
                        <div className="flex h-full w-full items-center justify-center text-muted-foreground/40">
                            <UtensilsCrossed className="size-16" />
                        </div>
                    )}
                </div>

                <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                    <div>
                        <h3 className="line-clamp-2 text-lg leading-snug font-bold">
                            {product.name}
                        </h3>

                        <div className="mt-4 grid grid-cols-1 gap-0.5">
                            {product.variants?.map(({ price, id, name }) => (
                                <p key={id} className="flex items-center gap-2">
                                    {product.with_variants && (
                                        <span>{name}:</span>
                                    )}

                                    <span
                                        className={cn(
                                            'font-black text-primary',
                                            product.with_variants
                                                ? 'text-xl'
                                                : 'text-3xl',
                                        )}
                                    >
                                        {formatMoney(price)}
                                    </span>
                                </p>
                            ))}
                        </div>
                    </div>

                    <Button
                        type="button"
                        className="w-full gap-2"
                        onClick={() => setOpenModal(true)}
                    >
                        <ShoppingBag className="size-4" />
                        {product.with_variants ? 'Elegir opción' : 'Agregar'}
                    </Button>
                </div>
            </div>

            <ProductVariantModal
                product={product}
                open={openModal}
                onOpenChange={setOpenModal}
            />
        </>
    );
}
