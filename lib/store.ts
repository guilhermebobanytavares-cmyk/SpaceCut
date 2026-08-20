import {
  Appointment,
  Client,
  ServiceItem,
  BarberTeamMember,
  BlockedPeriod,
  OnlineBookingConfig,
  Tenant,
} from './types';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_CLIENTS,
  INITIAL_SERVICES,
  INITIAL_BARBERS,
  INITIAL_BLOCKED_PERIODS,
  INITIAL_TENANTS,
} from './data';

export const DEFAULT_ONLINE_CONFIG: OnlineBookingConfig = {
  active: true,
  minAdvanceMin: 30,
  maxAdvanceDays: 30,
  allowCancel: true,
  minCancelHours: 2,
  showPrices: true,
  allowChooseBarber: true,
  allowAnyBarber: true,
  salonPhone: '+55 11 98888-1111',
  slug: 'spacecut-elite',
};

const STORE_EVENT = 'spacecut_store_change';

function notifySubscribers() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(STORE_EVENT));
  }
}

// Helpers for localStorage
function getItem<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
}

function setItem<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    notifySubscribers();
  } catch (error) {
    console.error(`Error saving ${key} to localStorage:`, error);
  }
}

// Store API
export const Store = {
  getAppointments: (): Appointment[] => {
    return getItem('spacecut_appointments', INITIAL_APPOINTMENTS);
  },
  saveAppointments: (appointments: Appointment[]): void => {
    setItem('spacecut_appointments', appointments);
  },
  addAppointment: (newApp: Appointment): void => {
    const current = Store.getAppointments();
    // Add new appointment at beginning
    Store.saveAppointments([newApp, ...current]);
  },

  getClients: (): Client[] => {
    return getItem('spacecut_clients', INITIAL_CLIENTS);
  },
  saveClients: (clients: Client[]): void => {
    setItem('spacecut_clients', clients);
  },
  addOrUpdateClient: (clientData: Partial<Client> & { name: string; phone: string }): Client => {
    const clients = Store.getClients();
    const cleanPhone = clientData.phone.replace(/\D/g, '');

    const existing = clients.find((c) => {
      const existingCleanPhone = c.phone ? c.phone.replace(/\D/g, '') : '';
      return existingCleanPhone && existingCleanPhone === cleanPhone;
    });

    if (existing) {
      // Update existing client counts and last visit
      const updatedClients = clients.map((c) => {
        if (c.id === existing.id) {
          return {
            ...c,
            lastVisit: 'Hoje',
            cutsCount: (c.cutsCount || 0) + 1,
            totalSpend: (c.totalSpend || 0) + (clientData.totalSpend || 0),
          };
        }
        return c;
      });
      Store.saveClients(updatedClients);
      return existing;
    } else {
      // Create new client
      const newClient: Client = {
        id: `client-${Date.now()}`,
        name: clientData.name,
        email: clientData.email || '',
        phone: clientData.phone,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&auto=format&fit=crop&q=80',
        isVip: false,
        status: 'novo',
        lastVisit: 'Hoje',
        lastService: clientData.lastService || 'Atendimento Agendado',
        frequency: 'Primeiro atendimento',
        totalSpend: clientData.totalSpend || 0,
        cutsCount: 1,
        daysToReturn: 15,
        birthday: 'Não informado',
        birthdayDaysAway: 0,
        tags: ['Agendamento Online'],
        favoriteStyle: 'A definir',
        drinkPreference: 'Água / Café',
        preferredBarber: clientData.preferredBarber || 'Mestre Barbeiro',
        aiChurnRisk: 'baixo',
        aiSuggestedAction: 'Enviar mensagem de boas-vindas após o atendimento.',
        aiWhatsappDraft: `Olá ${clientData.name}! Obrigado por agendar na SpaceCut. Esperamos você no horário marcado!`,
        technicalNotes: [],
        visitHistory: [],
      };
      Store.saveClients([newClient, ...clients]);
      return newClient;
    }
  },

  getServices: (): ServiceItem[] => {
    return getItem('spacecut_services', INITIAL_SERVICES);
  },
  saveServices: (services: ServiceItem[]): void => {
    setItem('spacecut_services', services);
  },

  getBarbers: (): BarberTeamMember[] => {
    return getItem('spacecut_barbers', INITIAL_BARBERS);
  },
  saveBarbers: (barbers: BarberTeamMember[]): void => {
    setItem('spacecut_barbers', barbers);
  },

  getBlockedPeriods: (): BlockedPeriod[] => {
    return getItem('spacecut_blocked_periods', INITIAL_BLOCKED_PERIODS);
  },
  saveBlockedPeriods: (periods: BlockedPeriod[]): void => {
    setItem('spacecut_blocked_periods', periods);
  },

  getOnlineConfig: (): OnlineBookingConfig => {
    return getItem('spacecut_online_config', DEFAULT_ONLINE_CONFIG);
  },
  saveOnlineConfig: (config: OnlineBookingConfig): void => {
    setItem('spacecut_online_config', config);
  },

  getTenants: (): Tenant[] => {
    return getItem('spacecut_tenants', INITIAL_TENANTS);
  },
  saveTenants: (tenants: Tenant[]): void => {
    setItem('spacecut_tenants', tenants);
  },

  subscribe: (callback: () => void) => {
    if (typeof window === 'undefined') return () => {};
    window.addEventListener(STORE_EVENT, callback);
    window.addEventListener('storage', callback);
    return () => {
      window.removeEventListener(STORE_EVENT, callback);
      window.removeEventListener('storage', callback);
    };
  },
};
