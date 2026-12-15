import InputError from "@/components/app/input-error";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCartHydrated } from "@/hooks/use-cart-hydrated";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/stores/cart";
import { useState } from "react";

type GuestNameFormProps = {
    externalError?: string;
    isCounterOrder?: boolean;
};

export default function GuestNameForm({
    externalError,
    isCounterOrder = false,
}: GuestNameFormProps) {
    const customerName = useCartStore((state) => state.customerName);
    const setCustomerName = useCartStore((state) => state.setCustomerName);
    const hydrated = useCartHydrated();
    const [touched, setTouched] = useState(false);

    const safeValue = hydrated ? customerName : "";

    const localError =
        touched && !safeValue.trim()
            ? "El nombre es obligatorio para tomar la orden"
            : undefined;

    const errorMessage = externalError ?? localError;
    const inputId = isCounterOrder ? "counter-guest-name" : "guest-name";

    return (
        <div
            className={
                isCounterOrder ? "space-y-1.5" : "space-y-2 border-t pt-3"
            }
        >
            <Label
                htmlFor={inputId}
                className={cn(
                    "font-semibold",
                    isCounterOrder ? "text-xs" : "text-sm",
                )}
            >
                {isCounterOrder
                    ? "Nombre del Cliente"
                    : "Tu Nombre para el Pedido"}{" "}
                <span className="text-destructive">*</span>
            </Label>

            <Input
                id={inputId}
                type="text"
                autoComplete={isCounterOrder ? "off" : "name"}
                maxLength={80}
                placeholder={
                    isCounterOrder ? "Ej. Roberto Martínez" : "Ej. Juan Pérez"
                }
                value={safeValue}
                onChange={(e) => setCustomerName(e.target.value)}
                onBlur={() => setTouched(true)}
                aria-invalid={Boolean(errorMessage)}
                className={cn(
                    isCounterOrder && "h-9",
                    errorMessage &&
                        "border-destructive focus-visible:ring-destructive",
                )}
            />

            <InputError message={errorMessage} />

            {isCounterOrder && (
                <p className="text-[11px] text-muted-foreground">
                    Se le asignará un código único de 6 caracteres para recoger
                    su orden.
                </p>
            )}
        </div>
    );
}
