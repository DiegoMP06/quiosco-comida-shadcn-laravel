import FormContainer from '@/components/app/form-container';
import { ProductCategory } from '@/types/products/categories';
import {
    DraftProduct,
    DraftProductVariant,
    Product,
} from '@/types/products/products';
import React from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import CommonProductForm from './common-product-form';
import { Button } from '@/components/ui/button';
import { fromCents, toCents } from '@/lib/money';
import { router } from '@inertiajs/react';
import products from '@/routes/products';
import { toast } from 'sonner';

type UpdateProductFormProps = {
    categories: ProductCategory[];
    product: Product;
};

export default function UpdateProductForm({
    categories,
    product,
}: UpdateProductFormProps) {
    const defaultValues: DraftProduct = {
        name: product.name,
        image: null,
        with_variants: product.with_variants,
        variants:
            product.variants?.map((variant): DraftProductVariant => ({
                ...variant,
                price: fromCents(variant.price),
            })) || [],
        product_category_id: product.product_category_id,
    };

    const formState = useForm({ defaultValues });
    const { handleSubmit } = formState;

    const handleUpdateProduct = ({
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

        variants.forEach(({ name, price, available, id }, index) => {
            FD.append(`variants[${index}][name]`, name);
            FD.append(`variants[${index}][price]`, String(toCents(price)));
            if (id) {
                FD.append(`variants[${index}][id]`, String(id));
                FD.append(
                    `variants[${index}][available]`,
                    available ? '1' : '0',
                );
            }
        });

        const file = image instanceof FileList ? image.item(0) : image;
        if (file) {
            FD.append('image', file);
        }

        router.post(
            products.update(
                { product: product.id },
                { query: { _method: 'PATCH' } },
            ),
            FD,
            {
                forceFormData: true,
                onError(errors) {
                    Object.values(errors).forEach((e) => toast.error(e));
                },
                onSuccess() {
                    toast.success('El Producto se Actualizo Correctamente');
                },
            },
        );
    };

    return (
        <FormProvider {...formState}>
            <form onSubmit={handleSubmit(handleUpdateProduct)}>
                <FormContainer>
                    <CommonProductForm
                        edit
                        path={product.main_image_url}
                        categories={categories}
                    />

                    <Button type="submit">Guardar Cambios</Button>
                </FormContainer>
            </form>
        </FormProvider>
    );
}
