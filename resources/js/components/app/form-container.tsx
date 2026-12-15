import { PropsWithChildren } from 'react';

type FormContainerProps = PropsWithChildren;

export default function FormContainer({ children }: FormContainerProps) {
    return (
        <div className="mx-auto my-20 grid max-w-2xl grid-cols-1 gap-6">
            {children}
        </div>
    );
}
