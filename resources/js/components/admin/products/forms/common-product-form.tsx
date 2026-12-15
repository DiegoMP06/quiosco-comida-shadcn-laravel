import InputContainer from '@/components/app/input-container';
import InputError from '@/components/app/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { DraftProduct } from '@/types/products/products';
import { Controller, useFormContext, useFormState } from 'react-hook-form';
import VariantsInput from '@/components/admin/products/variants/variants-input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ProductCategory } from '@/types/products/categories';

type CommonProgramFormProps = {
    edit?: boolean;
    path?: string;
    categories: ProductCategory[];
};

export default function CommonProductForm({
    edit,
    path,
    categories,
}: CommonProgramFormProps) {
    const { register, control } = useFormContext<DraftProduct>();
    const { errors } = useFormState({ control });

    return (
        <>
            <InputContainer>
                <Label htmlFor="name">Nombre:</Label>

                <Input
                    type="text"
                    id="name"
                    placeholder="Nombre del Producto"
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
                <Label htmlFor="product_category_id">Categoría:</Label>

                <Controller
                    control={control}
                    name="product_category_id"
                    rules={{
                        required: 'La Categoría es Obligatoria',
                    }}
                    render={({
                        field: { name, onChange, value, disabled },
                    }) => (
                        <Select
                            disabled={disabled}
                            value={`${value}`}
                            onValueChange={onChange}
                            name={name}
                        >
                            <SelectTrigger className="w-full">
                                <SelectValue placeholder="Selecciona una Categoría" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map((item) => (
                                    <SelectItem
                                        key={item.id}
                                        value={`${item.id}`}
                                    >
                                        {item.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    )}
                />
                <InputError message={errors.product_category_id?.message} />
            </InputContainer>

            <InputContainer>
                <Label htmlFor="image">Imagen:</Label>

                <Input
                    type="file"
                    id="image"
                    accept="image/*"
                    {...register(
                        'image',
                        edit
                            ? {}
                            : {
                                  required: 'El Imagen es Requerido',
                              },
                    )}
                />

                {edit && path && (
                    <>
                        <p className="mt-4">Imagen Actual:</p>

                        <div className="aspect-square h-auto w-36 object-cover p-1">
                            <img
                                src={path}
                                alt="Imagen Actual"
                                width={500}
                                height={600}
                            />
                        </div>
                    </>
                )}

                <InputError message={errors.image?.message} />
            </InputContainer>

            <div>
                <Label
                    htmlFor="with_variants"
                    className="flex items-center gap-2"
                >
                    Tiene Variantes
                    <Controller
                        control={control}
                        name="with_variants"
                        render={({
                            field: { onChange, value, disabled, name },
                        }) => (
                            <Switch
                                onCheckedChange={onChange}
                                checked={value}
                                disabled={disabled}
                                id="with_variants"
                                name={name}
                            />
                        )}
                    />
                </Label>
            </div>

            <VariantsInput edit={edit} />
        </>
    );
}
