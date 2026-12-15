import InputContainer from '@/components/app/input-container';
import InputError from '@/components/app/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DraftProductCategory } from '@/types/products/categories';
import { useFormContext, useFormState } from 'react-hook-form';

type CommonCategoryFormProps = {
    edit?: boolean;
    path?: string;
};

export default function CommonCategoryForm({
    path,
    edit,
}: CommonCategoryFormProps) {
    const { register, control } = useFormContext<DraftProductCategory>();
    const { errors } = useFormState({ control });

    return (
        <>
            <InputContainer>
                <Label htmlFor="name">Nombre:</Label>

                <Input
                    type="text"
                    id="name"
                    placeholder="Nombre de la Categoría"
                    {...register('name', {
                        required: 'El Nombre es Requerido',
                        maxLength: {
                            value: 100,
                            message:
                                'El Nombre debe tener máximo 100 caracteres',
                        },
                    })}
                />

                <InputError message={errors.name?.message} />
            </InputContainer>

            <InputContainer>
                <Label htmlFor="icon">Icono:</Label>

                <Input
                    type="file"
                    accept="image/*"
                    id="icon"
                    {...register(
                        'icon',
                        edit
                            ? {}
                            : {
                                  required: 'El Icono es Requerido',
                              },
                    )}
                />

                {edit && path && (
                    <>
                        <p className="mt-4">Imagen Actual:</p>

                        <div className="aspect-square size-20 object-cover p-1">
                            <img
                                src={`/storage/${path}`}
                                alt="Imagen Actual"
                                width={100}
                                height={100}
                            />
                        </div>
                    </>
                )}

                <InputError message={errors.icon?.message} />
            </InputContainer>
        </>
    );
}
