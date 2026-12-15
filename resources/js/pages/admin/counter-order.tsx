import CounterOrderSidebar from "@/components/admin/counter-order/counter-order-sidebar";
import Container from "@/components/dashboard/container";
import Header from "@/components/dashboard/header";
import FiltersContainer from "@/components/filters/filters-container";
import ResetFilters from "@/components/filters/reset-filters";
import { SearchFilter } from "@/components/filters/search-filter";
import { SelectFilter } from "@/components/filters/select-filter";
import KioskItem from "@/components/kiosk/kiosk-item";
import { useDashboardSearch } from "@/hooks/use-dashboard-search";
import { admin } from "@/routes";
import { counter } from "@/routes/admin";
import { ProductCategory } from "@/types/products/categories";
import { Product } from "@/types/products/products";
import { Head, router } from "@inertiajs/react";
import { useState } from "react";
import { toast } from "sonner";

type CounterItem = {
    product_variant_id: number;
    product_name: string;
    variant_name: string;
    price: number;
    quantity: number;
};

type FoundClient = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
};

type CreatedOrderResult = {
    id: number;
    code: string | null;
    total: number;
    customer_name: string;
};

type CounterOrderFilters = {
    category?: number | string;
    search?: string;
};

type CounterOrderProps = {
    categories: ProductCategory[];
    filters: CounterOrderFilters;
    products: Product[];
};

export default function CounterOrderPage({
    categories,
    filters,
    products,
}: CounterOrderProps) {
    const {
        activeFilters,
        handleResetFilters,
        handleSearch,
        hasActiveFilters,
        updateFilters,
    } = useDashboardSearch({ filters, url: counter().url });

    const categoriesOptions = categories.map(({ name, id }): SelectOption => ({
        label: name,
        value: id,
    }));

    // Carrito del mostrador (estado local independiente del quiosco cliente)
    const [cartItems, setCartItems] = useState<CounterItem[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(
        null,
    );

    // Modo de cliente: 'anonymous' o 'registered'
    const [customerMode, setCustomerMode] = useState<
        "anonymous" | "registered"
    >("anonymous");
    const [guestName, setGuestName] = useState("");

    // Búsqueda de cliente con cuenta
    const [searchEmail, setSearchEmail] = useState("");
    const [isSearchingClient, setIsSearchingClient] = useState(false);
    const [foundClient, setFoundClient] = useState<FoundClient | null>(null);
    const [searchError, setSearchError] = useState<string | null>(null);

    // Estado de envío y resultado
    const [submitting, setSubmitting] = useState(false);
    const [orderResult, setOrderResult] = useState<CreatedOrderResult | null>(
        null,
    );

    const totalCents = cartItems.reduce(
        (acc, item) => acc + item.price * item.quantity,
        0,
    );

    const handleCategorySelect = (categoryId: number) => {
        router.get(
            "/admin/mostrador",
            { category: categoryId },
            { preserveState: true, preserveScroll: true },
        );
    };

    const handleAddToCart = (
        product: never,
        variant: never,
        quantity: number,
    ) => {
        setCartItems((prev) => {
            const existingIndex = prev.findIndex(
                (i) => i.product_variant_id === variant.id,
            );
            if (existingIndex > -1) {
                const updated = [...prev];
                updated[existingIndex].quantity += quantity;
                return updated;
            }
            return [
                ...prev,
                {
                    product_variant_id: variant.id,
                    product_name: product.name,
                    variant_name: variant.name,
                    price: variant.price,
                    quantity,
                },
            ];
        });
        toast.success(
            `Agregado: ${product.name} (${variant.name}) x${quantity}`,
        );
    };

    const updateQuantity = (variantId: number, delta: number) => {
        setCartItems(
            (prev) =>
                prev
                    .map((item) => {
                        if (item.product_variant_id === variantId) {
                            const newQ = item.quantity + delta;
                            return newQ > 0
                                ? { ...item, quantity: newQ }
                                : null;
                        }
                        return item;
                    })
                    .filter(Boolean) as CounterItem[],
        );
    };

    const removeItem = (variantId: number) => {
        setCartItems((prev) =>
            prev.filter((i) => i.product_variant_id !== variantId),
        );
    };

    const clearCart = () => {
        setCartItems([]);
        setGuestName("");
        setFoundClient(null);
        setSearchEmail("");
        setSearchError(null);
    };

    const handleSearchClient = async (e: React.FormEvent) => {
        e.preventDefault();
        const trimmedEmail = searchEmail.trim();
        if (!trimmedEmail) return;

        setIsSearchingClient(true);
        setSearchError(null);
        setFoundClient(null);

        try {
            const response = await fetch(
                `/admin/orders/search-customer?email=${encodeURIComponent(trimmedEmail)}`,
                {
                    headers: {
                        Accept: "application/json",
                    },
                },
            );

            const data = await response.json();

            if (response.ok && data.found) {
                setFoundClient(data.client);
                toast.success(`Cliente localizado: ${data.client.name}`);
            } else {
                setSearchError(
                    data.message ||
                        "No se encontró ningún cliente activo con ese correo.",
                );
            }
        } catch {
            setSearchError("Error de conexión al consultar el servidor.");
        } finally {
            setIsSearchingClient(false);
        }
    };

    const handleSubmitOrder = async () => {
        if (cartItems.length === 0) {
            toast.error("Agrega al menos un producto a la orden.");
            return;
        }

        if (customerMode === "anonymous" && !guestName.trim()) {
            toast.error(
                "Ingresa el nombre del cliente para la orden sin cuenta.",
            );
            return;
        }

        if (customerMode === "registered" && !foundClient) {
            toast.error("Debes buscar y seleccionar un cliente registrado.");
            return;
        }

        setSubmitting(true);

        const payload = {
            items: cartItems.map((item) => ({
                product_variant_id: item.product_variant_id,
                quantity: item.quantity,
            })),
            customer_name:
                customerMode === "anonymous" ? guestName.trim() : null,
            customer_email:
                customerMode === "registered" ? foundClient?.email : null,
        };

        try {
            const res = await fetch("/admin/orders/counter", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-CSRF-TOKEN":
                        (
                            document.querySelector(
                                'meta[name="csrf-token"]',
                            ) as HTMLMetaElement
                        )?.content || "",
                },
                body: JSON.stringify(payload),
            });

            const data = await res.json();

            if (res.ok && data.order) {
                setOrderResult({
                    id: data.order.id,
                    code: data.order.code,
                    total: data.order.total,
                    customer_name: data.order.customer_name || "Cliente",
                });
                clearCart();
                toast.success("¡Orden de mostrador registrada con éxito!");
            } else {
                toast.error(
                    data.message || "Error al crear la orden de mostrador.",
                );
            }
        } catch {
            toast.error("Error de red al procesar la orden.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Container className="w-full max-w-7xl">
            <Head title="Mostrador" />

            <Header
                title="Toma de Pedidos en Mostrador"
                description="Registra órdenes de consumo en local para clientes registrados o clientes sin cuenta."
            />

            <FiltersContainer>
                <SearchFilter
                    value={activeFilters.search}
                    onSearch={handleSearch}
                    placeholder="Buscar producto..."
                />

                <SelectFilter
                    options={categoriesOptions}
                    value={activeFilters.category}
                    onChange={(category) => updateFilters({ category })}
                />

                {hasActiveFilters && (
                    <ResetFilters handleResetFilters={handleResetFilters} />
                )}
            </FiltersContainer>

            <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 my-10">
                <div className="space-y-4 lg:col-span-7">
                    <div className="grid grid-cols-2 gap-3 ">
                        {products.map((product) => (
                            <KioskItem key={product.id} product={product} />
                        ))}
                    </div>
                </div>

                <CounterOrderSidebar />
            </div>
        </Container>
    );
}

CounterOrderPage.layout = {
    breadcrumbs: [
        { title: "Administración", href: admin() },
        { title: "Mostrador", href: counter() },
    ],
};
