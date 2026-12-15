export const Role = {
    Admin: 'admin',
    Employee: 'employee',
    Client: 'client',
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const ROLE_LABELS: Record<Role, string> = {
    [Role.Admin]: 'Administrador',
    [Role.Employee]: 'Empleado',
    [Role.Client]: 'Cliente',
};

export function getRoleLabel(role: Role | (string & {})): string {
    return ROLE_LABELS[role as Role] ?? role;
}
