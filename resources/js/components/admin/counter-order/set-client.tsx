import GuestNameForm from '@/components/client/checkout/forms/guest-name-form';
import { cn } from '@/lib/utils';
import { useCartStore } from '@/stores/cart';
import { UserCheck, UserX } from 'lucide-react';
import { useEffect, useState } from 'react';
import SearchCustomerForm from './forms/search-customer-form';

export default function SetClient() {
    const setCustomerName = useCartStore((state) => state.setCustomerName);
    const setCustomerId = useCartStore((state) => state.setCustomerId);
    const [hasAccount, setHasAccount] = useState(false);

    const handleModeChange = (withAccount: boolean) => {
        if (withAccount === hasAccount) return;

        setHasAccount(withAccount);
        setCustomerName('');
        setCustomerId(null);
    };

    useEffect(() => {
        setCustomerId(null);

        return () => {
            setCustomerId(null);
        };
    }, []);

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1 text-xs font-bold">
                <button
                    type="button"
                    onClick={() => handleModeChange(false)}
                    className={cn(
                        'flex items-center justify-center gap-1.5 rounded-md py-1.5 transition-all',
                        !hasAccount
                            ? 'bg-background text-foreground shadow'
                            : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    <UserX className="size-3.5" />
                    Sin Cuenta (Código)
                </button>

                <button
                    type="button"
                    onClick={() => handleModeChange(true)}
                    className={cn(
                        'flex items-center justify-center gap-1.5 rounded-md py-1.5 transition-all',
                        hasAccount
                            ? 'bg-background text-foreground shadow'
                            : 'text-muted-foreground hover:text-foreground',
                    )}
                >
                    <UserCheck className="size-3.5" />
                    Con Cuenta (Cliente)
                </button>
            </div>

            {!hasAccount ? (
                <GuestNameForm isCounterOrder />
            ) : (
                <SearchCustomerForm />
            )}
        </div>
    );
}
