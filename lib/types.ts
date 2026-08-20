export type UserRole = 'SUPER_ADMIN' | 'DONO_BARBEARIA' | 'BARBEIRO';

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  plan: 'Básico' | 'Pro' | 'Elite';
  monthlyPrice: number;
  status: 'ATIVO' | 'PAUSADO' | 'CANCELADO';
  ownerName: string;
  ownerEmail: string;
  createdAt: string;
  barbersCount: number;
  maxBarbers: number; // Maximum barbers limit by plan (e.g. Básico = 3, Pro = 6, Elite = 15)
  monthlyRevenue: number;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  tenantId?: string;
  barberId?: string;
  avatar?: string;
  phone?: string;
  initialPassword?: string;
  active: boolean;
}

export interface BarberTeamMember {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  phone: string;
  specialty: string;
  commissionRate: number; // percentage e.g. 50%
  avatar?: string;
  active: boolean;
  userAccountId?: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  isVip: boolean;
  status: 'ativo' | 'em_risco' | 'novo';
  lastVisit: string;
  lastService: string;
  frequency: string;
  totalSpend: number;
  cutsCount: number;
  daysToReturn: number;
  birthday: string;
  birthdayDaysAway: number;
  tags: string[];
  favoriteStyle: string;
  drinkPreference: string;
  preferredBarber: string;
  aiChurnRisk: 'baixo' | 'medio' | 'alto';
  aiSuggestedAction: string;
  aiWhatsappDraft: string;
  technicalNotes: {
    id: string;
    category: 'corte' | 'barba' | 'bebida' | 'geral';
    title: string;
    content: string;
    pinned: boolean;
  }[];
  visitHistory: {
    id: string;
    date: string;
    service: string;
    price: number;
    paymentMethod: string;
    barber: string;
    isLatest?: boolean;
    photos?: string[];
  }[];
}

export interface Campaign {
  id: string;
  title: string;
  subtitle: string;
  status: 'ATIVA' | 'PAUSADA';
  openRate: string;
  returnRate: string;
  icon: string;
  audience: string;
  copy: string;
}

export interface AILog {
  id: string;
  type: 'sent' | 'response' | 'event';
  recipientOrSender: string;
  timeAgo: string;
  message: string;
  successEvent?: string;
}

export interface ChatMessage {
  id: string;
  sender: 'client' | 'ai' | 'barber';
  text: string;
  time: string;
  options?: string[];
  isAiGenerated?: boolean;
}

export interface Conversation {
  id: string;
  clientId: string;
  clientName: string;
  clientAvatar: string;
  clientPhone: string;
  isVip: boolean;
  lastTime: string;
  lastMessage: string;
  unread: boolean;
  badge?: string; // e.g. 'REATIVAÇÃO'
  aiActive: boolean;
  messages: ChatMessage[];
}

export interface ServiceItem {
  id: string;
  name: string;
  category: string;
  price: number;
  durationMin: number;
  description: string;
  active: boolean;
}

export interface BlockedPeriod {
  id: string;
  title: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  scope: 'ALL' | string; // 'ALL' for whole salon, or barber name
  active: boolean;
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  serviceName: string;
  barberName: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMin: number;
  price: number;
  status: 'confirmado' | 'concluido' | 'cancelado' | 'em_andamento';
  origem?: 'ONLINE' | 'BALCAO' | 'ADMIN';
  clientPhone?: string;
  serviceId?: string;
  barberId?: string;
  tenantId?: string;
  createdAt?: string;
}

export interface OnlineBookingConfig {
  active: boolean;
  minAdvanceMin: number; // e.g. 30 min
  maxAdvanceDays: number; // e.g. 30 days
  allowCancel: boolean;
  minCancelHours: number; // e.g. 2 hours
  showPrices: boolean;
  allowChooseBarber: boolean;
  allowAnyBarber: boolean;
  salonPhone: string;
  slug: string;
}

export interface BarberActivityLog {
  id: string;
  tenantId?: string;
  barberName: string;
  barberAvatar?: string;
  actionType: 'CADASTRO_CLIENTE' | 'NOVO_AGENDAMENTO' | 'CONCLUSAO_ATENDIMENTO' | 'SERVICO_EDITADO';
  description: string;
  clientName?: string;
  timestamp: string; // e.g. "Há 15 minutos", "Hoje às 10:30"
  dateFormatted?: string;
}
