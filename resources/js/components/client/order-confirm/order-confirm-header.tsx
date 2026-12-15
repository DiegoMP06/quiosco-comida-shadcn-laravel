import { CheckCircle } from "lucide-react";

export default function OrderConfirmHeader() {
    return (
        <div className="space-y-3 text-center">
            <div className="inline-flex size-16 items-center justify-center rounded-full bg-green-100 text-green-600 dark:bg-green-950/50">
                <CheckCircle className="size-10" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight">
                ¡Hemos recibido tu pedido!
            </h1>
            <p className="mx-auto max-w-md text-sm text-muted-foreground">
                Tu orden ha sido enviada a cocina y comenzará a prepararse
                enseguida.
            </p>
        </div>
    );
}
