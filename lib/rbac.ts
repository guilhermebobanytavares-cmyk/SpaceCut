// Role-Based Access Control (RBAC) & Multi-Tenant Helpers

export type Role = 'SUPER_ADMIN' | 'DONO_BARBEARIA' | 'BARBEIRO';

export interface UserContext {
  id: string;
  name: string;
  email: string;
  role: Role;
  tenantId?: string; // Null if SUPER_ADMIN
  barberId?: string; // If role is BARBEIRO
}

export interface Permission {
  canManageTenants: boolean;         // SUPER_ADMIN only
  canCreateOwnerAccount: boolean;    // SUPER_ADMIN only
  canViewGlobalSaaSMetrics: boolean; // SUPER_ADMIN only
  canManageBarbers: boolean;         // SUPER_ADMIN or DONO_BARBEARIA
  canManageServices: boolean;        // SUPER_ADMIN or DONO_BARBEARIA
  canViewFullRevenue: boolean;       // SUPER_ADMIN or DONO_BARBEARIA
  canExportCSV: boolean;             // SUPER_ADMIN or DONO_BARBEARIA
  canViewAllAppointments: boolean;   // SUPER_ADMIN or DONO_BARBEARIA
  canViewOwnScheduleOnly: boolean;   // BARBEIRO
  canManageClients: boolean;         // DONO_BARBEARIA or SUPER_ADMIN
}

export const ROLE_PERMISSIONS: Record<Role, Permission> = {
  SUPER_ADMIN: {
    canManageTenants: true,
    canCreateOwnerAccount: true,
    canViewGlobalSaaSMetrics: true,
    canManageBarbers: true,
    canManageServices: true,
    canViewFullRevenue: true,
    canExportCSV: true,
    canViewAllAppointments: true,
    canViewOwnScheduleOnly: false,
    canManageClients: true,
  },
  DONO_BARBEARIA: {
    canManageTenants: false,
    canCreateOwnerAccount: false,
    canViewGlobalSaaSMetrics: false,
    canManageBarbers: true,
    canManageServices: true,
    canViewFullRevenue: true,
    canExportCSV: true,
    canViewAllAppointments: true,
    canViewOwnScheduleOnly: false,
    canManageClients: true,
  },
  BARBEIRO: {
    canManageTenants: false,
    canCreateOwnerAccount: false,
    canViewGlobalSaaSMetrics: false,
    canManageBarbers: false,
    canManageServices: false,
    canViewFullRevenue: false,
    canExportCSV: false,
    canViewAllAppointments: false,
    canViewOwnScheduleOnly: true,
    canManageClients: false,
  },
};

/**
  Check if a user context has permission for a specific action.
 */
export function hasPermission(user: UserContext, action: keyof Permission): boolean {
  if (!user || !user.role) return false;
  return ROLE_PERMISSIONS[user.role]?.[action] ?? false;
}

/**
  Verify if a request is allowed to access tenant data.
 */
export function authorizeTenantAccess(
  user: UserContext,
  targetTenantId: string
): { allowed: boolean; reason?: string } {
  if (user.role === 'SUPER_ADMIN') {
    return { allowed: true };
  }

  if (user.tenantId !== targetTenantId) {
    return {
      allowed: false,
      reason: 'Acesso negado: Você não tem permissão para visualizar dados de outros salões.',
    };
  }

  return { allowed: true };
}

/**
  Filter appointments based on user role (Barber vs Owner vs SuperAdmin)
 */
export function filterAppointmentsByRole<T extends { barberName?: string; barberId?: string; tenantId?: string }>(
  user: UserContext,
  appointments: T[]
): T[] {
  if (user.role === 'SUPER_ADMIN') {
    return appointments;
  }

  // Filter by tenant first
  let filtered = appointments;
  if (user.tenantId) {
    filtered = filtered.filter((ap) => !ap.tenantId || ap.tenantId === user.tenantId);
  }

  // If Barber, filter strictly to appointments assigned to this barber
  if (user.role === 'BARBEIRO') {
    filtered = filtered.filter(
      (ap) =>
        (ap.barberId && ap.barberId === user.barberId) ||
        (ap.barberName && user.name && ap.barberName.toLowerCase().includes(user.name.toLowerCase()))
    );
  }

  return filtered;
}
