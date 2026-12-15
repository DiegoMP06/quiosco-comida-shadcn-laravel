import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import orders from "@/routes/orders";
import { useCartStore } from "@/stores/cart";
import { MaskUser } from "@/types/orders/orders";
import { AlertCircle, CheckCircle2, Loader2, Search, X } from "lucide-react";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";

export default function SearchCustomerForm() {
    const setCustomerId = useCartStore((state) => state.setCustomerId);
    const [searchQuery, setSearchQuery] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [searchError, setSearchError] = useState<string | null>(null);
    const [foundCustomer, setFoundCustomer] = useState<MaskUser | null>(null);

    const handleClearCustomer = () => {
        setCustomerId(null);
        setFoundCustomer(null);
        setSearchQuery("");
        setSearchError(null);
    };

    const handleSearchClient = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        e.stopPropagation();

        const trimmedQuery = searchQuery.trim();
        if (!trimmedQuery || isSearching) return;

        setIsSearching(true);
        setSearchError(null);
        setFoundCustomer(null);
        setCustomerId(null);

        try {
            const response = await fetch(
                orders.customer.search({ query: { search: trimmedQuery } }).url,
                {
                    headers: {
                        Accept: "application/json",
                        "X-Requested-With": "XMLHttpRequest",
                    },
                },
            );

            const data = await response.json();

            if (response.ok) {
                const customer: MaskUser | null =
                    data.customer ??
                    data.client ??
                    data.data ??
                    (data.id ? data : null);

                if (customer) {
                    setFoundCustomer(customer);
                    setCustomerId(customer.id);
                    toast.success(`Cliente localizado: ${customer.name}`);
                    return;
                }
            }

            const validationMessage = data.errors?.search?.[0];
            setSearchError(
                validationMessage ||
                    data.message ||
                    "No se encontró ningún cliente activo con esos datos.",
            );
        } catch {
            setSearchError("Error de conexión al consultar el servidor.");
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="space-y-3">
            <form onSubmit={handleSearchClient} className="flex gap-2">
                <Input
                    placeholder="Correo o teléfono (ej. cliente@correo.com)"
                    type="text"
                    autoComplete="off"
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        if (searchError) setSearchError(null);
                    }}
                    className="h-9 text-xs"
                />

                <Button
                    type="submit"
                    size="sm"
                    disabled={isSearching || !searchQuery.trim()}
                    className="h-9 shrink-0"
                    aria-label="Buscar cliente"
                >
                    {isSearching ? (
                        <Loader2 className="size-4 animate-spin" />
                    ) : (
                        <Search className="size-4" />
                    )}
                </Button>
            </form>

            {searchError && (
                <Alert variant="destructive" className="py-2 text-xs">
                    <AlertCircle className="size-4" />
                    <AlertDescription>{searchError}</AlertDescription>
                </Alert>
            )}

            {foundCustomer && (
                <div className="flex items-start justify-between gap-2 rounded-md border border-emerald-500/20 bg-emerald-500/10 p-2.5 text-xs">
                    <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-1.5 font-bold text-emerald-800 dark:text-emerald-300">
                            <CheckCircle2 className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                            <span className="truncate">
                                {foundCustomer.name}
                            </span>
                        </div>

                        <div className="truncate text-[11px] text-muted-foreground">
                            {foundCustomer.email}
                            {foundCustomer.phone
                                ? ` • Tel: ${foundCustomer.phone}`
                                : ""}
                        </div>
                    </div>

                    <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleClearCustomer}
                        className="size-6 shrink-0 text-muted-foreground hover:text-foreground"
                        aria-label="Quitar cliente seleccionado"
                    >
                        <X className="size-3.5" />
                    </Button>
                </div>
            )}
        </div>
    );
}
