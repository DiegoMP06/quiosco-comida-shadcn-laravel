import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CheckCircle2 } from "lucide-react";
import React from "react";

export default function NewOrderModal() {
    return (
        <Dialog
            open={false}
            onOpenChange={() => {}}
        >
            <DialogContent className="space-y-4 text-center sm:max-w-md">
                <DialogHeader>
                    <DialogTitle className="flex items-center justify-center gap-2 text-xl font-bold">
                        <CheckCircle2 className="size-6 text-emerald-600 dark:text-emerald-400" />
                        ¡Orden Creada con Éxito!
                    </DialogTitle>
                    <DialogDescription>
                        La orden ha sido enviada al tablero de preparación.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-2 rounded-xl border bg-muted/40 p-4">
                    <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
                        {orderResult?.code
                            ? "Código de Reclamo"
                            : "Cliente Registrado"}
                    </p>
                    {orderResult?.code ? (
                        <div className="font-mono text-3xl font-black tracking-widest text-primary">
                            #{orderResult.code}
                        </div>
                    ) : (
                        <div className="text-lg font-bold text-foreground">
                            {orderResult?.customer_name}
                        </div>
                    )}
                    <Badge variant="outline" className="text-xs font-bold">
                        Total:{" "}
                        {orderResult ? formatMoney(orderResult.total) : "$0.00"}
                    </Badge>
                </div>

                <DialogFooter className="sm:justify-center">
                    <Button
                        className="w-full font-bold"
                        onClick={() => setOrderResult(null)}
                    >
                        Nueva Orden
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
