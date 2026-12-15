import FormContainer from '@/components/app/form-container';
import { DraftUserAddress, UserAddress } from '@/types/client/addresses';
import React, { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import CommonAddressForm from './common-address-form';
import { Button } from '@/components/ui/button';
import { router } from '@inertiajs/react';
import userAddresses from '@/routes/user-addresses';
import { toast } from 'sonner';

type UpdateAddressFormProps = {
    address: UserAddress;
};

export default function UpdateAddressForm({ address }: UpdateAddressFormProps) {
    const [loading, setLoading] = useState(false);

    const defaultValues: DraftUserAddress = {
        name: address.name,
        street: address.street,
        number: address.number || '',
        colony: address.colony,
        city: address.city,
        zip: address.zip || '',
        description: address.description || '',
        lat:
            typeof address.lat === 'number'
                ? address.lat
                : Number.parseFloat(address.lat),
        lng:
            typeof address.lng === 'number'
                ? address.lng
                : Number.parseFloat(address.lng),
    };

    const formState = useForm({ defaultValues });
    const { handleSubmit } = formState;

    const handleUpdateAddress = (data: DraftUserAddress) => {
        setLoading(true);
        router.put(userAddresses.update({ user_address: address.id }), data, {
            onFinish() {
                setLoading(false);
            },
            onError(errors) {
                Object.values(errors).forEach((e) => toast.error(e));
            },
            onSuccess() {
                toast.success('La Dirección se edito Correctamente');
            },
        });
    };

    return (
        <FormProvider {...formState}>
            <form onSubmit={handleSubmit(handleUpdateAddress)}>
                <FormContainer>
                    <CommonAddressForm />

                    <Button disabled={loading} type="submit">
                        Guardar Cambios
                    </Button>
                </FormContainer>
            </form>
        </FormProvider>
    );
}
