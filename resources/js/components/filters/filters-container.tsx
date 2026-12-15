import { PropsWithChildren } from "react";

export default function FiltersContainer({ children }: PropsWithChildren) {
    return (
        <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div>
    );
}
