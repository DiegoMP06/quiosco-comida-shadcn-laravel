import InputError from "@/components/app/input-error";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SuspendForm, UserDetails } from "@/types/auth";
import { Clock } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { router } from "@inertiajs/react";
import { suspend } from "@/routes/admin/users";
import { toast } from "sonner";

interface SuspendDialogProps {
    user: UserDetails;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function SuspendDialog({
    user,
    onOpenChange,
    open,
}: SuspendDialogProps) {
    const [disabled, setDisabled] = useState(false);
    const minDateTime = new Date(
        Date.now() - new Date().getTimezoneOffset() * 60000,
    )
        .toISOString()
        .slice(0, 16);

    const defaultValues: SuspendForm = {
        suspended_until: minDateTime,
        suspension_reason: "",
    };

    const {
        handleSubmit,
        formState: { errors },
        register,
    } = useForm({ defaultValues });

    const handleSuspendSubmit = ({
        suspension_reason,
        suspended_until,
    }: SuspendForm) => {
        const data = {
            suspension_reason: suspension_reason.trim(),
            suspended_until,
        };

        setDisabled(true);
        router.post(suspend({ user: user.id }), data, {
            preserveScroll: true,
            onSuccess: () => {
                toast.success(`Usuario ${user.name} suspendido.`);
                onOpenChange(false);
            },
            onError: (errors) => {
                const firstError = Object.values(errors)[0];
                toast.error(firstError || "Error al suspender usuario.");
            },
            onFinish: () => setDisabled(false),
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <form
                    onSubmit={handleSubmit(handleSuspendSubmit)}
                    className="space-y-4"
                >
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-base font-bold">
                            <Clock className="size-5 text-amber-600" />
                            Suspender a {user.name}
                        </DialogTitle>
                        <DialogDescription>
                            Establece la fecha y hora hasta la cual el usuario
                            no podrá acceder al quiosco ni realizar pedidos.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3">
                        <div className="space-y-1">
                            <Label
                                htmlFor={`suspendUntil-${user.id}`}
                                className="text-xs font-semibold"
                            >
                                Suspender hasta (Fecha y Hora) *
                            </Label>

                            <Input
                                id={`suspendUntil-${user.id}`}
                                type="datetime-local"
                                min={minDateTime}
                                className="h-9 text-xs"
                                {...register("suspended_until", {
                                    required: "La fecha es requerida",
                                })}
                            />

                            <InputError
                                message={errors.suspended_until?.message}
                            />
                        </div>

                        <div className="space-y-1">
                            <Label
                                htmlFor={`suspendReason-${user.id}`}
                                className="text-xs font-semibold"
                            >
                                Motivo de la suspensión (opcional)
                            </Label>

                            <Textarea
                                id={`suspendReason-${user.id}`}
                                placeholder="Ej. Comportamiento indebido, orden reiterada no pagada..."
                                rows={3}
                                {...register("suspension_reason")}
                                className="text-xs"
                            />
                        </div>
                    </div>

                    <DialogFooter className="gap-2 sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            Cancelar
                        </Button>

                        <Button
                            type="submit"
                            variant="destructive"
                            disabled={disabled}
                            className="font-bold"
                        >
                            Aplicar Suspensión
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
