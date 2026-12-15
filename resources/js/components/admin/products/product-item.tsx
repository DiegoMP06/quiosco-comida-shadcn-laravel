import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
    Item,
    ItemActions,
    ItemContent,
    ItemHeader,
    ItemTitle,
} from '@/components/ui/item';
import { formatMoney } from '@/lib/money';
import { cn } from '@/lib/utils';
import products from '@/routes/products';
import { Product } from '@/types/products/products';
import { Link } from '@inertiajs/react';
import { EllipsisVertical, Pencil, Trash } from 'lucide-react';
import DeleteProduct from './delete-product';
import ToggleProductAvailability from './toggle-product-availability';

type ProductItemProps = {
    product: Product;
};

export default function ProductItem({
    product: {
        available,
        category,
        main_image_url,
        name,
        variants,
        with_variants,
        id,
    },
}: ProductItemProps) {
    const [showDeleteDialog, setShowDeleteDialog] = useState(false);
    const availableVariants = variants?.filter((variant) => variant.available);

    return (
        <Item variant="outline">
            <ItemHeader>
                <img
                    src={main_image_url}
                    alt={name}
                    width={500}
                    height={600}
                    className="w-full rounded-sm object-cover"
                />
            </ItemHeader>

            <ItemContent>
                <ItemTitle className="flex flex-wrap justify-between gap-2 text-xl">
                    {name}
                    <Badge variant={available ? 'outline' : 'destructive'}>
                        {available ? 'Disponible' : 'No Disponible'}
                    </Badge>
                </ItemTitle>

                <p className="mt-2 font-bold text-muted-foreground">
                    Categoría:{' '}
                    <span className="font-normal">{category?.name}</span>
                </p>

                <div className="grid grid-cols-1 gap-2">
                    {availableVariants?.map(
                        ({ id: variantId, name, price }) => (
                            <p
                                key={variantId}
                                className="flex items-center gap-2"
                            >
                                {with_variants && <span>{name}:</span>}

                                <span
                                    className={cn(
                                        'font-black text-primary',
                                        with_variants ? 'text-xl' : 'text-3xl',
                                    )}
                                >
                                    {formatMoney(price)}
                                </span>
                            </p>
                        ),
                    )}
                </div>
            </ItemContent>

            <ItemActions>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                            <EllipsisVertical />
                        </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent className="w-40" align="end">
                        <DropdownMenuGroup>
                            <DropdownMenuLabel>Acciones</DropdownMenuLabel>

                            <DropdownMenuItem asChild>
                                <Link href={products.edit({ id })}>
                                    <Pencil />
                                    Editar
                                </Link>
                            </DropdownMenuItem>

                            <ToggleProductAvailability id={id} />
                        </DropdownMenuGroup>

                        <DropdownMenuSeparator />

                        <DropdownMenuGroup>
                            <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => setShowDeleteDialog(true)}
                            >
                                <Trash />
                                Eliminar
                            </DropdownMenuItem>
                        </DropdownMenuGroup>
                    </DropdownMenuContent>
                </DropdownMenu>

                <DeleteProduct
                    id={id}
                    open={showDeleteDialog}
                    onOpenChange={setShowDeleteDialog}
                />
            </ItemActions>
        </Item>
    );
}
