export type UserRole = "admin" | "employee" | "client";

export type User = {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: UserRole;
    is_admin: boolean;
    is_employee: boolean;
    is_client: boolean;
    avatar?: string;
    email_verified_at: string | null;
    two_factor_enabled?: boolean;
    created_at: string;
    updated_at?: string;
    [key: string]: unknown;
};

export type UserDetails = User & {
    is_active: boolean;
    is_blocked: boolean;
    is_suspended: boolean;
    suspended_until: string | null;
    suspension_reason: string | null;
    is_current_user: boolean;
};

export type Auth = {
    user: User;
};

export type Passkey = {
    id: number;
    name: string;
    authenticator: string | null;
    created_at_diff: string;
    last_used_at_diff: string | null;
};

export type TwoFactorSetupData = {
    svg: string;
    url: string;
};

export type TwoFactorSecretKey = {
    secretKey: string;
};

export type SuspendForm = {
    suspended_until: string;
    suspension_reason: string;
};
