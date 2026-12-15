import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import {
    Item,
    ItemActions,
    ItemContent,
    ItemMedia,
    ItemTitle,
} from '@/components/ui/item';
import categories from '@/routes/product-categories';
import { ProductCategory } from '@/types/products/categories';
import { Link, router } from '@inertiajs/react';
import { Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

type CategoryItemProps = {
    category: ProductCategory;
};

export default function CategoryItem({ category }: CategoryItemProps) {
    const handleDeleteCategory = () => {
        router.delete(categories.destroy({ product_category: category.id }), {
            onSuccess() {
                toast.success('La Categoría se Elimino Correctamente');
            },
            onError() {
                toast.error('Ocurrió un error al Eliminar la Categoría');
            },
        });
    };

    return (
        <Item variant="muted">
            <ItemMedia className="aspect-square size-10 object-cover p-1">
                <img
                    src={`/storage/${category.icon}`}
                    alt={`Icono de ${category.name}`}
                    width={40}
                    height={40}
                />
            </ItemMedia>

            <ItemContent className="gap-1">
                <ItemTitle>{category.name}</ItemTitle>
            </ItemContent>

            <ItemActions>
                <Button variant="secondary" size="icon" asChild>
                    <Link
                        href={categories.edit({
                            product_category: category.id,
                        })}
                    >
                        <Pencil />
                    </Link>
                </Button>

                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="destructive" size="icon">
                            <Trash2 />
                        </Button>
                    </DialogTrigger>

                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>
                                ¿Estás completamente seguro?
                            </DialogTitle>
                            <DialogDescription>
                                Esta acción no se puede deshacer. Se eliminará
                                permanentemente la categoría.
                            </DialogDescription>
                        </DialogHeader>

                        <DialogFooter>
                            <DialogClose asChild>
                                <Button variant="outline">Cancelar</Button>
                            </DialogClose>
                            <Button
                                variant="destructive"
                                onClick={handleDeleteCategory}
                            >
                                Eliminar
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            </ItemActions>
        </Item>
    );
}
