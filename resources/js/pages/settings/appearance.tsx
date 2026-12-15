import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/app/appearance-tabs';
import Heading from '@/components/app/heading';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    return (
        <>
            <Head title="Ajustes de apariencia" />

            <h1 className="sr-only">Ajustes de apariencia</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Ajustes de apariencia"
                    description="Actualiza las preferencias de apariencia para tu cuenta"
                />
                <AppearanceTabs />
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Ajustes de apariencia',
            href: editAppearance(),
        },
    ],
};
