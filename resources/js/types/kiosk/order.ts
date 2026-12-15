import { Product, ProductVariant } from "../products/products";

export type OrderItemVariant = Pick<ProductVariant, "id" | "name" | "price"> & {
    quantity: number;
};

export type OrderItem = Pick<Product, "id" | "name" | "with_variants"> & {
    image: Product["thumb_url"];
    variants: OrderItemVariant[];
};

type StoreOrderItem = {
    product_variant_id: number;
    quantity: number;
};

export type StoreOrder = {
    items: StoreOrderItem[];
    home_delivery: boolean;
    customer_name: string | null;
    user_address_id: number | null;
    customer_id?: number;
};
