import React from "react";
import CheckoutItemsContainer from "./checkout-items-container";
import CheckoutDetails from "./checkout-details";
import CheckoutAddress from "./checkout-address";
import { UserAddress } from "@/types/client/addresses";

type CheckoutContainerProps = {
    addresses: UserAddress[];
};

export default function CheckoutContainer({
    addresses,
}: CheckoutContainerProps) {
    return (
        <main className="container mx-auto max-w-5xl px-4 py-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                <div className="space-y-6 lg:col-span-7">
                    <CheckoutItemsContainer />

                    <CheckoutAddress addresses={addresses} />
                </div>

                <div className="space-y-6 lg:col-span-5">
                    <CheckoutDetails />
                </div>
            </div>
        </main>
    );
}
