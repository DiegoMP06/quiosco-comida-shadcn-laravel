import { Button } from '@/components/ui/button';
import { DraftProduct } from '@/types/products/products';
import { Plus } from 'lucide-react';
import { useFieldArray, useFormContext, useFormState } from 'react-hook-form';
import VariantForm from './variant-form';

type VariantsContainerFormProps = {
    edit?: boolean;
};

export default function VariantsContainerForm({
    edit,
}: VariantsContainerFormProps) {
    const { control } = useFormContext<DraftProduct>();
    const { disabled } = useFormState({ control });

    const { fields, append, remove } = useFieldArray({
        control,
        name: 'variants',
    });

    return (
        <div className="space-y-6">
            {fields.map((field, index) => (
                <VariantForm
                    key={field.id}
                    index={index}
                    length={fields.length}
                    remove={remove}
                    edit={edit}
                />
            ))}

            <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled}
                onClick={() => append({ name: '', price: 0 })}
            >
                <Plus className="mr-2 size-4" />
                Agregar variante
            </Button>
        </div>
    );
}
