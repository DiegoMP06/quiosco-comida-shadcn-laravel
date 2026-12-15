import { OrderItem, OrderItemVariant } from "@/types/kiosk/order";
import { Product } from "@/types/products/products";
import { create } from "zustand";
import { persist } from "zustand/middleware";

type CartState = {
    order: OrderItem[];
    homeDelivery: boolean;
    address: number | null;
    customerName: string;
    customerId: number | null;
    addToOrder: (item: OrderItem) => void;
    updateOrder: (item: OrderItem) => void;
    updateVariantQuantity: (
        productId: Product["id"],
        variantId: OrderItemVariant["id"],
        quantity: number,
    ) => void;
    deleteVariantFromOrder: (
        productId: Product["id"],
        variantId: OrderItemVariant["id"],
    ) => void;
    deleteFromOrder: (id: Product["id"]) => void;
    existsInOrder: (id: Product["id"]) => boolean;
    getById: (id: Product["id"]) => OrderItem | undefined;
    clearCart: () => void;
    getTotalCount: () => number;
    getTotalCents: () => number;
    setHomeDelivery: (value: boolean) => void;
    setAddress: (value: number | null) => void;
    setCustomerName: (value: string) => void;
    setCustomerId: (value: number | null) => void;
};

export const useCartStore = create<CartState>()(
    persist(
        (set, get) => ({
            order: [],
            homeDelivery: false,
            address: null,
            customerName: "",
            customerId: null,
            addToOrder: (item) => {
                set((state) => ({
                    order: [...state.order, item],
                }));
            },
            updateOrder: (item) => {
                set((state) => ({
                    order: state.order.map((orderItem) =>
                        orderItem.id === item.id ? item : orderItem,
                    ),
                }));
            },
            updateVariantQuantity: (productId, variantId, quantity) => {
                if (quantity <= 0) {
                    get().deleteVariantFromOrder(productId, variantId);
                    return;
                }

                set((state) => ({
                    order: state.order.map((orderItem) => {
                        if (orderItem.id !== productId) return orderItem;

                        return {
                            ...orderItem,
                            variants: orderItem.variants.map((variant) =>
                                variant.id === variantId
                                    ? { ...variant, quantity }
                                    : variant,
                            ),
                        };
                    }),
                }));
            },
            deleteVariantFromOrder: (productId, variantId) => {
                set((state) => ({
                    order: state.order
                        .map((orderItem) => {
                            if (orderItem.id !== productId) return orderItem;

                            return {
                                ...orderItem,
                                variants: orderItem.variants.filter(
                                    (variant) => variant.id !== variantId,
                                ),
                            };
                        })
                        .filter((orderItem) => orderItem.variants.length > 0),
                }));
            },
            deleteFromOrder: (id) => {
                set((state) => ({
                    order: state.order.filter(
                        (orderItem) => orderItem.id !== id,
                    ),
                }));
            },
            existsInOrder: (id) => {
                return get().order.some((item) => item.id === id);
            },
            getById: (id) => {
                return get().order.find((item) => item.id === id);
            },
            clearCart: () => {
                set({
                    order: [],
                    homeDelivery: false,
                    address: null,
                    customerName: "",
                    customerId: null,
                });
            },
            getTotalCount: () => {
                return get().order.reduce(
                    (acc, item) =>
                        acc +
                        item.variants.reduce(
                            (variantAcc, variant) =>
                                variantAcc + variant.quantity,
                            0,
                        ),
                    0,
                );
            },
            getTotalCents: () => {
                return get().order.reduce(
                    (acc, item) =>
                        acc +
                        item.variants.reduce(
                            (variantAcc, variant) =>
                                variantAcc + variant.price * variant.quantity,
                            0,
                        ),
                    0,
                );
            },
            setHomeDelivery(value) {
                set((state) => ({
                    ...state,
                    homeDelivery: value,
                }));
            },
            setAddress(value) {
                set((state) => ({
                    ...state,
                    address: state.homeDelivery ? value : null,
                }));
            },
            setCustomerName(value) {
                set((state) => ({
                    ...state,
                    customerName: value,
                }));
            },
            setCustomerId(value) {
                set((state) => ({
                    ...state,
                    customerId: value,
                }));
            },
        }),
        {
            name: "quiosco-cart",
        },
    ),
);
