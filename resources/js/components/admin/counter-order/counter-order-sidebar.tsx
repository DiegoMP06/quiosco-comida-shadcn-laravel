import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import SetClient from "./set-client";
import SidebarHeader from "./sidebar-header";
import OrderSummary from "./order-summary";
import { useCartHydrated } from "@/hooks/use-cart-hydrated";
import SidebarFooter from "./sidebar-footer";

export default function CounterOrderSidebar() {
    const hydrated = useCartHydrated();
    return (
        <div className="space-y-4 lg:col-span-5">
            <Card className="border-2 shadow-sm">
                <SidebarHeader />

                <CardContent className="space-y-4 p-4">
                    <SetClient />

                    <Separator />

                    {hydrated && <OrderSummary />}
                </CardContent>

                <SidebarFooter />
            </Card>
        </div>
    );
}
