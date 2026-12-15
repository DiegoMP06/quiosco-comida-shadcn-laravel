import FormContainer from '@/components/app/form-container';
import { Button } from '@/components/ui/button';
import products from '@/routes/products';
import { ProductCategory } from '@/types/products/categories';
import { DraftProduct } from '@/types/products/products';
import { router } from '@inertiajs/react';
import { FormProvider, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import CommonProductForm from './common-product-form';
import { toCents } from '@/lib/money';

type CreateProductFormProps = {
    categories: ProductCategory[];
};

export default function CreateProductForm({
    categories,
}: CreateProductFormProps) {
    const defaultValues: DraftProduct = {
        name: '',
        image: null,
        with_variants: false,
        variants: [],
        product_category_id: categories[0].id,
    };

    const formState = useForm({ defaultValues });
    const { handleSubmit } = formState;

    const handleCreateProduct = ({
        image,
        name,
        product_category_id,
        variants,
        with_variants,
    }: DraftProduct) => {
        const FD = new FormData();

        FD.append('name', name);
        FD.append('with_variants', with_variants ? '1' : '0');
        FD.append('product_category_id', String(product_category_id));

        variants.forEach((variant, index) => {
            FD.append(`variants[${index}][name]`, variant.name);
            FD.append(
                `variants[${index}][price]`,
                String(toCents(variant.price)),
            );
        });

        const file = image instanceof FileList ? image.item(0) : image;
        if (file) {
            FD.append('image', file);
        }

        router.post(products.store(), FD, {
            forceFormData: true,
            onError(errors) {
                Object.values(errors).forEach((e) => toast.error(e));
            },
            onSuccess() {
                toast.success('El Producto se Creo Correctamente');
            },
        });
    };

    return (
        <FormProvider {...formState}>
            <form onSubmit={handleSubmit(handleCreateProduct)}>
                <FormContainer>
                    <CommonProductForm categories={categories} />

                    <Button type="submit">Crear Producto</Button>
                </FormContainer>
            </form>
        </FormProvider>
    );
}
