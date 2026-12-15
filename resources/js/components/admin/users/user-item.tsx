import ConfirmDialog from '@/components/app/confirm-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { getRoleLabel, Role } from '@/enums/roles';
import { formatDateTime } from '@/lib/date';
import {
    block,
    role as updateRole,
    unblock,
    unsuspend,
} from '@/routes/admin/users';
import { UserDetails } from '@/types';
import { router } from '@inertiajs/react';
import {
    Ban,
    Clock,
    Lock,
    Unlock,
    UserCheck,
    UserCog,
    UserRound,
} from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import SuspendDialog from './suspend-dialog';

type UserItemProps = {
    user: UserDetails;
};

type ActiveModal =
    | 'block'
    | 'unblock'
    | 'suspend'
    | 'unsuspend'
    | 'role'
    | null;

export default function UserItem({ user }: UserItemProps) {
    const [activeModal, setActiveModal] = useState<ActiveModal>(null);

    const handleBlock = () => {
        router.post(
            block({ user: user.id }),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setActiveModal(null);
                    toast.success(`Usuario ${user.name} bloqueado.`);
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(firstError || 'Error al bloquear usuario.');
                },
            },
        );
    };

    const handleUnblock = () => {
        router.post(
            unblock({ user: user.id }),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setActiveModal(null);
                    toast.success(`Bloqueo retirado a ${user.name}.`);
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(firstError || 'Error al desbloquear usuario.');
                },
            },
        );
    };

    const handleUnSuspend = () => {
        router.post(
            unsuspend({ user: user.id }),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setActiveModal(null);
                    toast.success(`Suspensión levantada a ${user.name}.`);
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(firstError || 'Error al levantar suspensión.');
                },
            },
        );
    };

    const nextRole = user.role === Role.Employee ? Role.Client : Role.Employee;
    const nextRoleLabel = getRoleLabel(nextRole);

    const handleRoleChange = () => {
        router.patch(
            updateRole({ user: user.id }),
            { role: nextRole },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setActiveModal(null);
                    toast.success(
                        `Rol de ${user.name} actualizado a ${nextRoleLabel}.`,
                    );
                },
                onError: (errors) => {
                    const firstError = Object.values(errors)[0];
                    toast.error(
                        firstError || 'Error al actualizar el rol del usuario.',
                    );
                },
            },
        );
    };

    const canBeBlocked = !user.is_admin && !user.is_current_user;

    return (
        <>
            <Card className="overflow-hidden border shadow-xs">
                <CardContent className="flex flex-col justify-between gap-4 p-4 md:flex-row md:items-center">
                    <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-foreground">
                                {user.name}
                            </span>
                            <Badge
                                variant={
                                    user.role === Role.Admin
                                        ? 'default'
                                        : user.role === Role.Employee
                                          ? 'secondary'
                                          : 'outline'
                                }
                                className="text-[10px] font-bold uppercase"
                            >
                                {getRoleLabel(user.role)}
                            </Badge>

                            {user.is_blocked ? (
                                <Badge
                                    variant="destructive"
                                    className="gap-1 text-[10px] font-bold"
                                >
                                    <Lock className="size-2.5" />
                                    Bloqueado
                                </Badge>
                            ) : user.is_suspended ? (
                                <Badge className="gap-1 border-amber-500/30 bg-amber-500/15 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                    <Clock className="size-2.5" />
                                    Suspendido
                                </Badge>
                            ) : (
                                <Badge className="gap-1 border-emerald-500/30 bg-emerald-500/15 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                                    <UserCheck className="size-2.5" />
                                    Activo
                                </Badge>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                            <span>{user.email}</span>
                            {user.phone && <span>• Tel: {user.phone}</span>}
                            <span>
                                Registrado: {formatDateTime(user.created_at)}
                            </span>
                        </div>

                        {user.is_suspended && user.suspended_until && (
                            <div className="mt-2 rounded border border-amber-500/20 bg-amber-500/10 p-2 text-[11px] text-amber-900 dark:text-amber-200">
                                <p className="font-bold">
                                    Suspendido hasta:{' '}
                                    {formatDateTime(user.suspended_until)}
                                </p>
                                {user.suspension_reason && (
                                    <p className="italic">
                                        Motivo: {user.suspension_reason}
                                    </p>
                                )}
                            </div>
                        )}
                    </div>

                    <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {!canBeBlocked ? (
                            <span className="rounded border bg-muted/40 px-2 py-1 text-xs text-muted-foreground/70 italic">
                                Cuenta protegida
                            </span>
                        ) : (
                            <>
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setActiveModal('role')}
                                    className="h-8 gap-1.5 text-xs font-semibold"
                                >
                                    {user.role === Role.Client ? (
                                        <>
                                            <UserCog className="size-3.5" />
                                            Asignar Empleado
                                        </>
                                    ) : (
                                        <>
                                            <UserRound className="size-3.5" />
                                            Regresar a Cliente
                                        </>
                                    )}
                                </Button>

                                {user.is_blocked ? (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setActiveModal('unblock')
                                        }
                                        className="h-8 gap-1.5 border-emerald-500/30 text-xs font-semibold text-emerald-700 hover:bg-emerald-500/10"
                                    >
                                        <Unlock className="size-3.5" />
                                        Desbloquear
                                    </Button>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="destructive"
                                        onClick={() => setActiveModal('block')}
                                        className="h-8 gap-1.5 text-xs font-semibold"
                                    >
                                        <Lock className="size-3.5" />
                                        Bloquear
                                    </Button>
                                )}

                                {user.is_suspended ? (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        onClick={() =>
                                            setActiveModal('unsuspend')
                                        }
                                        className="h-8 gap-1.5 border-amber-500/30 text-xs font-semibold text-amber-700 hover:bg-amber-500/10"
                                    >
                                        <Clock className="size-3.5" />
                                        Levantar Suspensión
                                    </Button>
                                ) : (
                                    <Button
                                        size="sm"
                                        variant="outline"
                                        disabled={user.is_blocked}
                                        onClick={() =>
                                            setActiveModal('suspend')
                                        }
                                        className="h-8 gap-1.5 border-amber-500/30 text-xs font-semibold text-amber-700 hover:bg-amber-500/10"
                                    >
                                        <Ban className="size-3.5" />
                                        Suspender
                                    </Button>
                                )}
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>

            <ConfirmDialog
                open={activeModal === 'block'}
                onOpenChange={(open) => setActiveModal(open ? 'block' : null)}
                title={`¿Bloquear cuenta de ${user.name}?`}
                description="El usuario será expulsado inmediatamente y no podrá iniciar sesión con contraseña ni con passkey hasta que un administrador retire el bloqueo manualmente."
                confirmText="Sí, bloquear usuario"
                variant="destructive"
                onConfirm={handleBlock}
            />

            <ConfirmDialog
                open={activeModal === 'unblock'}
                onOpenChange={(open) => setActiveModal(open ? 'unblock' : null)}
                title={`¿Desbloquear cuenta de ${user.name}?`}
                description="El usuario podrá volver a iniciar sesión y utilizar la plataforma normalmente."
                confirmText="Sí, desbloquear"
                variant="default"
                onConfirm={handleUnblock}
            />

            <ConfirmDialog
                open={activeModal === 'unsuspend'}
                onOpenChange={(open) =>
                    setActiveModal(open ? 'unsuspend' : null)
                }
                title={`¿Levantar suspensión de ${user.name}?`}
                description="Se reactivará el acceso del usuario antes del plazo programado."
                confirmText="Reactivar cuenta"
                variant="default"
                onConfirm={handleUnSuspend}
            />

            <ConfirmDialog
                open={activeModal === 'role'}
                onOpenChange={(open) => setActiveModal(open ? 'role' : null)}
                title={
                    user.role === Role.Client
                        ? `¿Asignar a ${user.name} como Empleado?`
                        : `¿Regresar a ${user.name} a Cliente?`
                }
                description={
                    user.role === Role.Client
                        ? 'El usuario tendrá acceso al panel de mostrador, tablero de órdenes y cola de delivery.'
                        : 'El usuario perderá el acceso al panel de empleados y volverá a tener permisos únicamente de cliente.'
                }
                confirmText={
                    user.role === Role.Client
                        ? 'Sí, asignar como Empleado'
                        : 'Sí, regresar a Cliente'
                }
                variant="default"
                onConfirm={handleRoleChange}
            />

            <SuspendDialog
                open={activeModal === 'suspend'}
                onOpenChange={(open) => setActiveModal(open ? 'suspend' : null)}
                user={user}
            />
        </>
    );
}
