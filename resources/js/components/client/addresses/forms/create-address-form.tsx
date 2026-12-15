import FormContainer from '@/components/app/form-container';
import { Button } from '@/components/ui/button';
import { DraftUserAddress } from '@/types/client/addresses';
import { FormProvider, useForm } from 'react-hook-form';
import CommonAddressForm from './common-address-form';
import { router, usePage } from '@inertiajs/react';
import userAddresses from '@/routes/user-addresses';
import { useState } from 'react';
import { toast } from 'sonner';
import { Auth } from '@/types';

export default function CreateAddressForm() {
    const { in_checkout } = usePage<{ auth: Auth; in_checkout: boolean }>()
        .props;

    const [loading, setLoading] = useState(false);
    const defaultValues: DraftUserAddress = {
        name: '',
        city: '',
        colony: '',
        street: '',
        number: '',
        description: '',
        zip: '',
        lat: 19.2156,
        lng: -98.2404,
        in_checkout,
    };

    const formState = useForm({ defaultValues });
    const { handleSubmit } = formState;

    const handleCreateAddress = (data: DraftUserAddress) => {
        setLoading(true);
        router.post(userAddresses.store(), data, {
            onFinish() {
                setLoading(false);
            },
            onError(errors) {
                Object.values(errors).forEach((e) => toast.error(e));
            },
            onSuccess() {
                toast.success('La Dirección se creo Correctamente');
            },
        });
    };

    return (
        <FormProvider {...formState}>
            <form onSubmit={handleSubmit(handleCreateAddress)}>
                <FormContainer>
                    <CommonAddressForm />

                    <Button disabled={loading} type="submit">
                        Guardar Dirección
                    </Button>
                </FormContainer>
            </form>
        </FormProvider>
    );
}
