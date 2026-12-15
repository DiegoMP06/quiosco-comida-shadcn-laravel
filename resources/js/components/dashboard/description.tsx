import { PropsWithChildren } from 'react';

type DescriptionProps = PropsWithChildren;

export default function Description({ children }: DescriptionProps) {
    return <p className="text-lg text-muted-foreground">{children}</p>;
}
