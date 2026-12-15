import { ProductOrder } from '../orders/orders';
import { ProductCategory } from './categories';

export type ProductVariant = {
    id: number;
    name: string;
    available: boolean;
    price: number;
    product_id: number;
    pivot?: ProductOrder;
    product?: Product;
};

export type Product = {
    id: number;
    name: string;
    available: boolean;
    with_variants: boolean;
    product_category_id: number;
    main_image_url: string;
    thumb_url: string;
    category?: ProductCategory;
    variants?: ProductVariant[];
};

export type DraftProductVariant = Pick<ProductVariant, 'name' | 'price'> & {
    id?: number;
    available?: boolean;
};

export type DraftProduct = Pick<
    Product,
    'name' | 'with_variants' | 'product_category_id'
> & {
    image: FileList | null;
    variants: DraftProductVariant[];
};
