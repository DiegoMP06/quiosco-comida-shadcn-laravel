import { Card, CardContent, CardHeader } from '@/components/ui/card';

type OrderConfirmCodeProps = {
    code: string;
};

export default function OrderConfirmCode({ code }: OrderConfirmCodeProps) {
    return (
        <Card className="overflow-hidden border-2 border-primary bg-primary/5 text-center shadow-sm">
            <CardHeader className="pb-2">
                <span className="text-xs font-extrabold tracking-wider text-primary uppercase">
                    Tu Código de Retiro
                </span>
            </CardHeader>
            <CardContent className="space-y-2">
                <div className="font-mono text-5xl font-black tracking-widest text-primary select-all">
                    {code}
                </div>
                <p className="mx-auto max-w-sm text-xs text-muted-foreground">
                    Guarda este código. Con él podrás retirar tu pedido en el
                    mostrador cuando aparezca como <strong>Listo</strong> en la
                    pantalla.
                </p>
            </CardContent>
        </Card>
    );
}
