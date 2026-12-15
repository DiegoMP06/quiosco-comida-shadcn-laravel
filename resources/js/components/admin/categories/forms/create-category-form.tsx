import FormContainer from '@/components/app/form-container';
import { Button } from '@/components/ui/button';
import { DraftProductCategory } from '@/types/products/categories';
import { FormProvider, useForm } from 'react-hook-form';
import CommonCategoryForm from './common-category-form';
import { router } from '@inertiajs/react';
import categories from '@/routes/product-categories';
import { toast } from 'sonner';

export default function CreateCategoryForm() {
    const defaultValues: DraftProductCategory = {
        name: '',
        icon: null,
    };

    const formState = useForm({ defaultValues });

    const { handleSubmit } = formState;

    const handleCreateCategory = ({ icon, name }: DraftProductCategory) => {
        const FD = new FormData();

        const file = icon instanceof FileList ? icon.item(0) : icon;

        FD.append('name', name);
        if (file) FD.append('icon', file);

        router.post(categories.store(), FD, {
            forceFormData: true,
            onError(errors) {
                Object.values(errors).forEach((e) => toast.error(e));
            },
            onSuccess() {
                toast.success('La Categoría se Creo Correctamente');
            },
        });
    };

    return (
        <FormProvider {...formState}>
            <form onSubmit={handleSubmit(handleCreateCategory)}>
                <FormContainer>
                    <CommonCategoryForm />

                    <Button type="submit">Crear Categoría</Button>
                </FormContainer>
            </form>
        </FormProvider>
    );
}
