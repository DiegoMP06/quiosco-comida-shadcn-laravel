export type UserAddress = {
    id: number;
    name: string;
    number: string | null;
    street: string;
    colony: string;
    city: string;
    zip: string | null;
    lat: number;
    lng: number;
    description: string | null;
    user_id: number;
};

export type DraftUserAddress = Pick<
    UserAddress,
    | 'name'
    | 'street'
    | 'number'
    | 'colony'
    | 'city'
    | 'zip'
    | 'description'
    | 'lat'
    | 'lng'
> & {
    in_checkout?: boolean;
};
