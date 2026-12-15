import { DraftProduct } from '@/types/products/products';
import { useFormContext, useWatch } from 'react-hook-form';
import SinglePriceForm from './forms/single-price-form';
import VariantsContainerForm from './forms/variants-container-form';

type VariantsInputProps = {
    edit?: boolean;
};

export default function VariantsInput({ edit }: VariantsInputProps) {
    const { control } = useFormContext<DraftProduct>();
    const withVariants = useWatch({ control, name: 'with_variants' });

    return withVariants ? (
        <VariantsContainerForm edit={edit} />
    ) : (
        <SinglePriceForm />
    );
}
