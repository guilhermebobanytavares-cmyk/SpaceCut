'use client';

import React, { useState } from 'react';
import { Client, Appointment, BarberActivityLog, UserRole } from '@/lib/types';
import { INITIAL_BARBER_ACTIVITY_LOGS } from '@/lib/data';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

// Data for Monthly Appointment Growth Chart
const MONTHLY_APPOINTMENTS_DATA = [
  { month: 'Mar', agendamentos: 280, encaixes: 45, total: 325 },
  { month: 'Abr', agendamentos: 310, encaixes: 52, total: 362 },
  { month: 'Mai', agendamentos: 350, encaixes: 60, total: 410 },
  { month: 'Jun', agendamentos: 390, encaixes: 68, total: 458 },
  { month: 'Jul', agendamentos: 430, encaixes: 75, total: 505 },
  { month: 'Ago', agendamentos: 480, encaixes: 90, total: 570 },
];

// Data for Revenue vs Goal Chart
const REVENUE_VS_GOAL_DATA = [
  { month: 'Mar', faturamento: 28500, meta: 25000 },
  { month: 'Abr', faturamento: 31200, meta: 28000 },
  { month: 'Mai', faturamento: 34800, meta: 32000 },
  { month: 'Jun', faturamento: 36500, meta: 35000 },
  { month: 'Jul', faturamento: 41200, meta: 38000 },
  { month: 'Ago (Atual)', faturamento: 38450, meta: 40000 },
];

interface VisaoGeralViewProps {
  clients: Client[];
  appointments: Appointment[];
  currentUserRole?: UserRole;
  activityLogs?: BarberActivityLog[];
  onNavigate: (view: string, clientId?: string) => void;
  onOpenBookingModal: () => void;
  onOpenQuickBooking?: () => void;
}

export default function VisaoGeralView({
  clients,
  appointments,
  currentUserRole = 'DONO_BARBEARIA',
  activityLogs: propsLogs,
  onNavigate,
  onOpenBookingModal,
  onOpenQuickBooking,
}: VisaoGeralViewProps) {
  const [logs, setLogs] = useState<BarberActivityLog[]>(
    propsLogs || INITIAL_BARBER_ACTIVITY_LOGS
  );
  const [selectedActionFilter, setSelectedActionFilter] = useState<
    'TODOS' | 'CADASTRO_CLIENTE' | 'NOVO_AGENDAMENTO' | 'CONCLUSAO_ATENDIMENTO'
  >('TODOS');
  const [selectedBarberFilter, setSelectedBarberFilter] = useState<string>('TODOS');

  const todayAppointments = appointments.filter((ap) => ap.date === '2026-08-07' || true);

  // Indicators calculations
  const activeClientsCount = clients.filter(
    (c) => c.status === 'ativo' || (c.status as string) === 'ATIVO' || !c.status
  ).length || clients.length;

  const pendingAppointmentsToday = appointments.filter(
    (ap) => ap.status === 'confirmado' || ap.status === 'em_andamento'
  ).length;

  const monthlyForecast = 38450;

  // Filter activity logs
  const barberNames = Array.from(new Set(logs.map((l) => l.barberName)));

  const filteredLogs = logs.filter((log) => {
    if (selectedActionFilter !== 'TODOS' && log.actionType !== selectedActionFilter) {
      return false;
    }
    if (selectedBarberFilter !== 'TODOS' && log.barberName !== selectedBarberFilter) {
      return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col w-full min-h-screen bg-white p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto gap-8">
      {/* Welcome Banner */}
      <div className="bg-gray-50 rounded-3xl p-6 sm:p-8 border border-gray-100 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-2 relative z-10">
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[14px]">waving_hand</span>
            BEM-VINDO DE VOLTA, MESTRE
          </span>
          <h1 className="text-2xl sm:text-4xl font-light text-gray-400 italic">
            Painel Executivo <span className="text-gray-900 font-bold not-italic">SpaceCut.</span>
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 max-w-xl">
            Seu salão tem <strong className="text-gray-900 font-semibold">{pendingAppointmentsToday} agendamentos pendentes para hoje</strong>. O faturamento estimado do mês é de <strong className="text-gray-900 font-semibold">R$ {monthlyForecast.toLocaleString('pt-BR')}</strong>.
          </p>
        </div>

        <div className="flex flex-wrap md:flex-nowrap gap-2 sm:gap-3 relative z-10 w-full sm:w-auto">
          {onOpenQuickBooking && (
            <button
              onClick={onOpenQuickBooking}
              className="flex-1 sm:flex-initial bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-4 py-3 rounded-full transition-all shadow-md flex items-center justify-center gap-1.5"
            >
              <span className="material-symbols-outlined text-[18px]">bolt</span>
              Encaixe Rápido
            </button>
          )}
          <button
            onClick={() => onNavigate('faturamento')}
            className="flex-1 sm:flex-initial bg-white hover:bg-gray-100 text-gray-900 font-semibold text-xs px-4 py-3 rounded-full transition-colors border border-gray-200 flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px] text-gray-900">payments</span>
            Faturamento
          </button>
          <button
            onClick={onOpenBookingModal}
            className="flex-1 sm:flex-initial bg-black hover:bg-gray-800 text-white font-semibold text-xs px-5 py-3 rounded-full transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">add</span>
            Novo Agendamento
          </button>
        </div>
      </div>

      {/* CARDS DE INDICADORES (Top Indicators Component) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
            <span className="material-symbols-outlined text-[16px] text-black">analytics</span>
            Cards de Indicadores
          </h2>
          <span className="text-[11px] text-gray-400 font-medium">Atualizado em tempo real</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Card 1: Total de Clientes Ativos */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between gap-3 hover:border-gray-200 transition-all">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Total de Clientes Ativos</span>
              <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100">
                <span className="material-symbols-outlined text-[20px]">person_check</span>
              </div>
            </div>
            <div>
              <div className="text-3xl font-extrabold text-gray-900">{activeClientsCount} <span className="text-sm font-semibold text-gray-400">clientes</span></div>
              <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
                <span className="material-symbols-outlined text-[14px]">trending_up</span>
                {clients.length > 0 ? `${Math.round((activeClientsCount / clients.length) * 100)}% da base total (${clients.length})` : 'Base ativa cadastrada'}
              </p>
            </div>
          </div>

          {/* Card 2: Agendamentos Pendentes para Hoje */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between gap-3 hover:border-gray-200 transition-all">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Agendamentos Pendentes para Hoje</span>
              <div className="w-9 h-9 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100">
                <span className="material-symbols-outlined text-[20px]">pending_actions</span>
              </div>
            </div>
            <div>
              <div className="text-3xl font-extrabold text-gray-900">{pendingAppointmentsToday} <span className="text-sm font-semibold text-gray-400">agendamentos</span></div>
              <p className="text-xs text-amber-600 font-medium flex items-center gap-1 mt-1">
                <span className="material-symbols-outlined text-[14px]">schedule</span>
                {pendingAppointmentsToday > 0 ? 'Aguardando atendimento hoje' : 'Agenda do dia concluída'}
              </p>
            </div>
          </div>

          {/* Card 3: Faturamento Previsto do Mês */}
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between gap-3 hover:border-gray-200 transition-all">
            <div className="flex items-center justify-between text-gray-400">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500">Faturamento Previsto do Mês</span>
              <div className="w-9 h-9 rounded-2xl bg-black text-white flex items-center justify-center shadow-xs">
                <span className="material-symbols-outlined text-[20px]">payments</span>
              </div>
            </div>
            <div>
              <div className="text-3xl font-extrabold text-gray-900">R$ {monthlyForecast.toLocaleString('pt-BR')}</div>
              <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-1">
                <span className="material-symbols-outlined text-[14px]">arrow_upward</span>
                Projeção estimada de faturamento
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Faturamento Hoje</span>
            <span className="material-symbols-outlined text-gray-900 text-[18px]">payments</span>
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mt-1">R$ 1.480</div>
          <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span> +18% vs ontem
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Agendamentos Hoje</span>
            <span className="material-symbols-outlined text-gray-900 text-[18px]">calendar_today</span>
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mt-1">8 Clientes</div>
          <span className="text-xs text-gray-500">8 confirmados</span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Ticket Médio</span>
            <span className="material-symbols-outlined text-gray-900 text-[18px]">receipt_long</span>
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mt-1">R$ 145</div>
          <span className="text-xs text-emerald-600 font-medium flex items-center gap-1">
            <span className="material-symbols-outlined text-[14px]">arrow_upward</span> +R$ 15 este mês
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col gap-2">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Base de Clientes</span>
            <span className="material-symbols-outlined text-gray-900 text-[18px]">group</span>
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mt-1">{clients.length} Clientes</div>
          <span className="text-xs text-gray-500">Com frequência média de 18 dias</span>
        </div>
      </div>

      {/* GRÁFICOS DE DESEMPENHO (Performance Charts with Recharts) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-widest flex items-center gap-1.5 mb-0.5">
              <span className="material-symbols-outlined text-[14px]">monitoring</span>
              MÉTRICAS OPERACIONAIS
            </span>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-gray-900 dark:text-white text-[22px]">query_stats</span>
              Gráficos de Desempenho do Salão
            </h2>
          </div>
          <span className="hidden sm:inline-flex px-3 py-1 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 rounded-full text-[11px] font-semibold border border-gray-200 dark:border-slate-700">
            Comparativo Trimestral & Semestral
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Monthly Appointment Growth */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  Crescimento Mensal de Agendamentos
                </h3>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                  Agendamentos regulares vs Encaixes rápidos por mês
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1 rounded-full border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                <span className="material-symbols-outlined text-[14px]">trending_up</span>
                +12.8%
              </span>
            </div>

            <div className="h-[280px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_APPOINTMENTS_DATA} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAgendamentos" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="colorEncaixes" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#334155',
                      borderRadius: '16px',
                      color: '#ffffff',
                      fontSize: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.3)',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Area
                    type="monotone"
                    dataKey="agendamentos"
                    name="Agendamentos Marcados"
                    stroke="#f59e0b"
                    strokeWidth={3}
                    fillOpacity={1}
                    fill="url(#colorAgendamentos)"
                  />
                  <Area
                    type="monotone"
                    dataKey="encaixes"
                    name="Encaixes Rápido"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorEncaixes)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Revenue vs Salon Goal */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
              <div>
                <h3 className="font-extrabold text-sm text-gray-900 dark:text-white flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-900 dark:bg-white"></span>
                  Faturamento Realizado vs Meta do Salão
                </h3>
                <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                  Acompanhamento de metas financeiras do estabelecimento
                </p>
              </div>
              <span className="text-xs font-bold text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2.5 py-1 rounded-full border border-amber-200 dark:border-amber-800">
                Meta do Mês: 96.1%
              </span>
            </div>

            <div className="h-[280px] w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={REVENUE_VS_GOAL_DATA} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" opacity={0.5} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 11, fill: '#6b7280' }}
                    tickFormatter={(val) => `R$${val / 1000}k`}
                  />
                  <Tooltip
                    formatter={(value: any) => [`R$ ${Number(value).toLocaleString('pt-BR')}`, '']}
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#1e293b',
                      borderRadius: '16px',
                      color: '#ffffff',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="faturamento" name="Faturamento Realizado" fill="#111827" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="meta" name="Meta Estipulada" fill="#fbbf24" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>

      {/* Content Grid: Today's Schedule + Financial Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's Schedule (2 Cols) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-gray-900">schedule</span>
              Agenda de Hoje
            </h2>
            <button
              onClick={() => onNavigate('agenda')}
              className="text-xs font-semibold text-gray-600 hover:text-black flex items-center gap-1 transition-colors"
            >
              Ver Agenda <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
            </button>
          </div>

          <div className="space-y-3">
            {todayAppointments.map((ap) => (
              <div
                key={ap.id}
                onClick={() => onNavigate('clientes', ap.clientId)}
                className="bg-gray-50 p-4 rounded-2xl border border-gray-100 hover:border-gray-200 hover:bg-white transition-all cursor-pointer flex items-center justify-between gap-4 group"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-black text-white font-bold px-3.5 py-2 rounded-xl text-xs text-center min-w-[64px]">
                    {ap.time}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-900 group-hover:text-black transition-colors">
                      {ap.clientName}
                    </h3>
                    <p className="text-xs text-gray-500">{ap.serviceName} • {ap.barberName}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-extrabold text-sm text-gray-900">R$ {ap.price}</span>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider border border-emerald-100">
                    {ap.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Financial Quick Controls Sidebar (1 Col) */}
        <div className="flex flex-col gap-4">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col gap-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-gray-900">analytics</span>
              Atalhos Financeiros
            </h2>

            <button
              onClick={() => onNavigate('faturamento')}
              className="w-full text-left bg-gray-50 hover:bg-gray-100 p-4 rounded-2xl border border-gray-100 transition-all flex items-center gap-3 group"
            >
              <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[16px]">point_of_sale</span>
              </div>
              <div>
                <span className="font-bold text-xs text-gray-900 block group-hover:text-black transition-colors">
                  Relatórios de Faturamento
                </span>
                <span className="text-[10px] text-gray-400">Ver gráfico diário, semanal e mensal</span>
              </div>
            </button>

            <button
              onClick={() => onNavigate('servicos')}
              className="w-full text-left bg-gray-50 hover:bg-gray-100 p-4 rounded-2xl border border-gray-100 transition-all flex items-center gap-3 group"
            >
              <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[16px]">price_change</span>
              </div>
              <div>
                <span className="font-bold text-xs text-gray-900 block group-hover:text-black transition-colors">
                  Tabela de Preços & Serviços
                </span>
                <span className="text-[10px] text-gray-400">Atualizar valores do catálogo</span>
              </div>
            </button>

            <button
              onClick={() => onNavigate('clientes')}
              className="w-full text-left bg-gray-50 hover:bg-gray-100 p-4 rounded-2xl border border-gray-100 transition-all flex items-center gap-3 group"
            >
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-900 flex items-center justify-center flex-shrink-0">
                <span className="material-symbols-outlined text-[16px]">group</span>
              </div>
              <div>
                <span className="font-bold text-xs text-gray-900 block group-hover:text-black transition-colors">
                  Base de Clientes
                </span>
                <span className="text-[10px] text-gray-400">Consultar gasto acumulado (LTV)</span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* PAINEL DE LOG DE ATIVIDADES DOS BARBEIROS (Auditoria para o Dono) */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-extrabold text-[10px] uppercase tracking-wider flex items-center gap-1 border border-amber-200">
                <span className="material-symbols-outlined text-[12px]">verified_user</span>
                PAINEL DO DONO
              </span>
              <span className="text-[11px] text-gray-400 font-medium">Auditoria em Tempo Real</span>
            </div>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-gray-900 text-[20px]">history_edu</span>
              Log de Atividades da Equipe (Barbeiros)
            </h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Visualize quais barbeiros realizaram cadastros de clientes ou agendamentos recentemente.
            </p>
          </div>

          {/* Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-2 self-stretch sm:self-auto">
            {/* Barber / Professional Selector */}
            <select
              value={selectedBarberFilter}
              onChange={(e) => setSelectedBarberFilter(e.target.value)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-black"
            >
              <option value="TODOS">Todos os Profissionais</option>
              {barberNames.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            {/* Action Filter */}
            <select
              value={selectedActionFilter}
              onChange={(e) => setSelectedActionFilter(e.target.value as any)}
              className="bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 text-xs font-semibold text-gray-800 focus:outline-none focus:ring-1 focus:ring-black"
            >
              <option value="TODOS">Todas as Ações</option>
              <option value="CADASTRO_CLIENTE">Cadastros de Clientes</option>
              <option value="NOVO_AGENDAMENTO">Novos Agendamentos</option>
              <option value="CONCLUSAO_ATENDIMENTO">Atendimentos Concluídos</option>
            </select>
          </div>
        </div>

        {/* Action Type Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setSelectedActionFilter('TODOS')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all ${
              selectedActionFilter === 'TODOS'
                ? 'bg-black text-white shadow-xs'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            Todos ({logs.length})
          </button>
          <button
            onClick={() => setSelectedActionFilter('CADASTRO_CLIENTE')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              selectedActionFilter === 'CADASTRO_CLIENTE'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">person_add</span>
            Cadastros ({logs.filter((l) => l.actionType === 'CADASTRO_CLIENTE').length})
          </button>
          <button
            onClick={() => setSelectedActionFilter('NOVO_AGENDAMENTO')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              selectedActionFilter === 'NOVO_AGENDAMENTO'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-blue-50 text-blue-800 hover:bg-blue-100 border border-blue-200'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">calendar_add_on</span>
            Agendamentos ({logs.filter((l) => l.actionType === 'NOVO_AGENDAMENTO').length})
          </button>
          <button
            onClick={() => setSelectedActionFilter('CONCLUSAO_ATENDIMENTO')}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex items-center gap-1.5 ${
              selectedActionFilter === 'CONCLUSAO_ATENDIMENTO'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200'
            }`}
          >
            <span className="material-symbols-outlined text-[14px]">task_alt</span>
            Conclusões ({logs.filter((l) => l.actionType === 'CONCLUSAO_ATENDIMENTO').length})
          </button>
        </div>

        {/* Activity Log List */}
        <div className="divide-y divide-gray-100 space-y-2">
          {filteredLogs.length === 0 ? (
            <div className="text-center py-8 text-gray-400 text-xs">
              Nenhuma atividade registrada para os filtros selecionados.
            </div>
          ) : (
            filteredLogs.map((log) => {
              const isCadastro = log.actionType === 'CADASTRO_CLIENTE';
              const isAgendamento = log.actionType === 'NOVO_AGENDAMENTO';

              return (
                <div
                  key={log.id}
                  className="pt-3 first:pt-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 hover:bg-gray-50/80 p-3 rounded-2xl transition-all"
                >
                  <div className="flex items-start gap-3">
                    {/* Barber Avatar */}
                    <div className="relative flex-shrink-0">
                      {log.barberAvatar ? (
                        <img
                          src={log.barberAvatar}
                          alt={log.barberName}
                          className="w-10 h-10 rounded-2xl object-cover border border-gray-200"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-2xl bg-black text-white font-bold text-xs flex items-center justify-center">
                          {log.barberName.substring(0, 2).toUpperCase()}
                        </div>
                      )}
                      <span
                        className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] text-white shadow-xs ${
                          isCadastro
                            ? 'bg-emerald-500'
                            : isAgendamento
                            ? 'bg-blue-500'
                            : 'bg-purple-500'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[12px]">
                          {isCadastro ? 'person_add' : isAgendamento ? 'calendar_add_on' : 'task_alt'}
                        </span>
                      </span>
                    </div>

                    {/* Log Details */}
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-extrabold text-gray-900">{log.barberName}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider ${
                            isCadastro
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : isAgendamento
                              ? 'bg-blue-50 text-blue-700 border border-blue-200'
                              : 'bg-purple-50 text-purple-700 border border-purple-200'
                          }`}
                        >
                          {isCadastro ? 'NOVO CLIENTE' : isAgendamento ? 'AGENDAMENTO' : 'CONCLUÍDO'}
                        </span>
                        {log.clientName && (
                          <span className="text-[10px] font-semibold text-gray-600 bg-gray-100 px-2 py-0.5 rounded-md">
                            Cliente: {log.clientName}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 mt-1">{log.description}</p>
                    </div>
                  </div>

                  {/* Timestamp */}
                  <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto text-[11px] text-gray-400 font-medium">
                    <span className="text-gray-900 font-bold">{log.timestamp}</span>
                    <span className="text-[10px] text-gray-400">{log.dateFormatted}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
