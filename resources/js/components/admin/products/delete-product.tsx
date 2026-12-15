import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import products from '@/routes/products';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';

type DeleteProductProps = {
    id: number;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

export default function DeleteProduct({
    id,
    open,
    onOpenChange,
}: DeleteProductProps) {
    const handleDeleteProduct = () => {
        router.delete(products.destroy({ id }), {
            onSuccess() {
                onOpenChange(false);
                toast.success('El Producto se Eliminó Correctamente');
            },
            onError() {
                toast.error('Ocurrió un error al Eliminar el Producto');
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>¿Estás completamente seguro?</DialogTitle>
                    <DialogDescription>
                        Esta acción no se puede deshacer. Se eliminará
                        permanentemente el producto.
                    </DialogDescription>
                </DialogHeader>

                <DialogFooter>
                    <DialogClose asChild>
                        <Button variant="outline">Cancelar</Button>
                    </DialogClose>
                    <Button variant="destructive" onClick={handleDeleteProduct}>
                        Eliminar
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
