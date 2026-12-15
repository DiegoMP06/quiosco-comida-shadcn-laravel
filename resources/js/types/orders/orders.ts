import { OrderStatus } from '@/enums/order-status';
import { UserAddress } from '../client/addresses';
import { ProductVariant } from '../products/products';
import { User } from '../auth';

export type MaskUser = Pick<User, 'id' | 'email' | 'name' | 'phone'>;

export type Order = {
    id: number;
    code: null | string;
    total: number;
    customer_name: null | string;
    home_delivery: boolean;
    delivery_time: number | null;
    status: OrderStatus;
    completed_at: null | string;
    user_id: number;
    created_by: null | number;
    user_address_id: null | number;
    created_at: string;
    updated_at: string;
    address: UserAddress;
    items: ProductVariant[];
    user: MaskUser;
};

export type ProductOrder = {
    quantity: number;
    unit_price: number;
    subtotal: number;
    created_at: string;
    updated_at: string;
};
