import { PropsWithChildren } from 'react';

type HeadingProps = PropsWithChildren;

export default function Heading({ children }: HeadingProps) {
    return <h1 className="font-heading text-4xl font-bold">{children}</h1>;
}
