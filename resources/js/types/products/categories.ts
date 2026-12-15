export type ProductCategory = {
    id: number;
    name: string;
    icon: string;
};

export type DraftProductCategory = Pick<ProductCategory, 'name'> & {
    icon: FileList | null;
};
