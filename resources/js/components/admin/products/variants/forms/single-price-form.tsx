import InputContainer from '@/components/app/input-container';
import InputError from '@/components/app/input-error';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { DraftProduct } from '@/types/products/products';
import { useFormContext, useFormState } from 'react-hook-form';

export default function SinglePriceForm() {
    const { control, register } = useFormContext<DraftProduct>();
    const { errors, disabled } = useFormState({
        control,
        name: 'variants.0.price',
    });

    return (
        <>
            <input
                type="hidden"
                value="default"
                {...register('variants.0.name')}
            />

            <InputContainer>
                <Label htmlFor="single-price">Precio del producto:</Label>

                <Input
                    id="single-price"
                    type="number"
                    step={0.01}
                    min={0}
                    disabled={disabled}
                    placeholder="0.00"
                    {...register('variants.0.price', {
                        valueAsNumber: true,
                        validate: (val) =>
                            (typeof val === 'number' && !Number.isNaN(val)) ||
                            'El precio es requerido',
                        min: {
                            value: 0,
                            message: 'El precio debe ser mayor o igual a 0',
                        },
                    })}
                />

                <InputError message={errors.variants?.[0]?.price?.message} />
            </InputContainer>
        </>
    );
}
