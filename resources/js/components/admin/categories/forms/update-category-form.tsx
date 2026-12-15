import {
    DraftProductCategory,
    ProductCategory,
} from '@/types/products/categories';
import { FormProvider, useForm } from 'react-hook-form';
import { router } from '@inertiajs/react';
import categories from '@/routes/product-categories';
import { toast } from 'sonner';
import FormContainer from '@/components/app/form-container';
import CommonCategoryForm from './common-category-form';
import { Button } from '@/components/ui/button';

type UpdateCategoryFormProps = {
    category: ProductCategory;
};

export default function UpdateCategoryForm({
    category,
}: UpdateCategoryFormProps) {
    const defaultValues: DraftProductCategory = {
        name: category.name,
        icon: null,
    };

    const formState = useForm<DraftProductCategory>({ defaultValues });

    const { handleSubmit } = formState;

    const handleUpdateCategory = ({ icon, name }: DraftProductCategory) => {
        const FD = new FormData();

        const file = icon instanceof FileList ? icon.item(0) : icon;

        FD.append('name', name);
        if (file) {
            FD.append('icon', file);
        }

        router.post(
            categories.update(
                { product_category: category.id },
                { query: { _method: 'PATCH' } },
            ),
            FD,
            {
                forceFormData: true,
                onError(errors) {
                    Object.values(errors).forEach((e) => toast.error(e));
                },
                onSuccess() {
                    toast.success('La Categoría se Actualizo Correctamente');
                },
            },
        );
    };
    return (
        <FormProvider {...formState}>
            <form onSubmit={handleSubmit(handleUpdateCategory)}>
                <FormContainer>
                    <CommonCategoryForm path={category.icon} edit />

                    <Button type="submit">Guardar Cambios</Button>
                </FormContainer>
            </form>
        </FormProvider>
    );
}
