import { useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

export function useCartHydrated(): boolean {
    return useSyncExternalStore(
        emptySubscribe,
        () => true,
        () => false,
    );
}
