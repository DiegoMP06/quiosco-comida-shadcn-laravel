import InputContainer from '@/components/app/input-container';
import InputError from '@/components/app/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { DraftProduct } from '@/types/products/products';
import { Trash2 } from 'lucide-react';
import {
    Controller,
    UseFieldArrayRemove,
    useFormContext,
    useFormState,
    useWatch,
} from 'react-hook-form';

type VariantFormProps = {
    index: number;
    remove: UseFieldArrayRemove;
    length: number;
    edit?: boolean;
};

export default function VariantForm({
    index,
    remove,
    length,
    edit: _edit,
}: VariantFormProps) {
    const { control, register } = useFormContext<DraftProduct>();
    const { errors, disabled } = useFormState({ control });
    const { variants } = useWatch({ control });

    const nameId = `variant-name-${index}`;
    const priceId = `variant-price-${index}`;
    const availableId = `variant-available-${index}`;

    return (
        <div className="flex items-center gap-6">
            <div className="flex flex-1 flex-col gap-3 md:flex-row">
                <InputContainer className="flex-1">
                    <Label htmlFor={nameId}>Nombre de la Variante</Label>

                    <Input
                        id={nameId}
                        placeholder="Nombre (ej. Grande, 1 Litro)"
                        disabled={disabled}
                        {...register(`variants.${index}.name`, {
                            required: 'El nombre de la variante es requerido',
                        })}
                    />

                    <InputError
                        message={errors.variants?.[index]?.name?.message}
                    />
                </InputContainer>

                <InputContainer className="w-full md:max-w-40">
                    <Label htmlFor={priceId}>Precio de la Variante</Label>

                    <Input
                        id={priceId}
                        type="number"
                        step={0.01}
                        min={0}
                        disabled={disabled}
                        placeholder="0.00"
                        {...register(`variants.${index}.price`, {
                            valueAsNumber: true,
                            validate: (val) =>
                                (typeof val === 'number' &&
                                    !Number.isNaN(val)) ||
                                'El precio es requerido',
                            min: {
                                value: 0,
                                message: 'El precio debe ser mayor o igual a 0',
                            },
                        })}
                    />

                    <InputError
                        message={errors.variants?.[index]?.price?.message}
                    />
                </InputContainer>

                {variants?.[index].id && (
                    <div className="flex items-center">
                        <Label
                            htmlFor={availableId}
                            className="flex items-center gap-2"
                        >
                            Disponible
                            <Controller
                                control={control}
                                name={`variants.${index}.available`}
                                render={({
                                    field: { onChange, value, disabled, name },
                                }) => (
                                    <Switch
                                        onCheckedChange={onChange}
                                        checked={value}
                                        disabled={disabled}
                                        id={availableId}
                                        name={name}
                                    />
                                )}
                            />
                        </Label>
                    </div>
                )}
            </div>

            {length > 1 && (
                <Button
                    type="button"
                    variant="destructive"
                    size="icon"
                    disabled={disabled}
                    onClick={() => remove(index)}
                >
                    <Trash2 className="size-4" />
                </Button>
            )}
        </div>
    );
}
