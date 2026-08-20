'use client';

import React, { useState } from 'react';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';
import VisaoGeralView from '@/components/views/VisaoGeralView';
import AgendaView from '@/components/views/AgendaView';
import ClientesView from '@/components/views/ClientesView';
import ClienteDetalhesView from '@/components/views/ClienteDetalhesView';
import ServicosView from '@/components/views/ServicosView';
import FaturamentoView from '@/components/views/FaturamentoView';
import ConfiguracoesView from '@/components/views/ConfiguracoesView';
import SuperAdminView from '@/components/views/SuperAdminView';
import LoginView from '@/components/views/LoginView';

import MobileBottomNav from '@/components/MobileBottomNav';
import NovoClienteModal from '@/components/modals/NovoClienteModal';
import AgendamentoRapidoModal from '@/components/modals/AgendamentoRapidoModal';

import {
  INITIAL_CLIENTS,
  INITIAL_APPOINTMENTS,
  INITIAL_SERVICES,
  INITIAL_TENANTS,
  INITIAL_USERS,
  INITIAL_BARBERS,
  INITIAL_BLOCKED_PERIODS,
} from '@/lib/data';
import { Client, Appointment, ServiceItem, UserRole, Tenant, UserAccount, BarberTeamMember, BlockedPeriod } from '@/lib/types';
import { Store } from '@/lib/store';

export default function Home() {
  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [currentUserAccount, setCurrentUserAccount] = useState<UserAccount | null>(INITIAL_USERS[0]);

  // RBAC & SaaS State
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('SUPER_ADMIN');
  const [tenants, setTenants] = useState<Tenant[]>(() => Store.getTenants());
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [barbers, setBarbers] = useState<BarberTeamMember[]>(() => Store.getBarbers());
  const [activeTenantId, setActiveTenantId] = useState<string>('tenant-spacecut');

  // Navigation State
  const [currentView, setCurrentView] = useState<string>('super-admin');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Core App State
  const [clients, setClients] = useState<Client[]>(() => Store.getClients());
  const [appointments, setAppointments] = useState<Appointment[]>(() => Store.getAppointments());
  const [services, setServices] = useState<ServiceItem[]>(() => Store.getServices());
  const [blockedPeriods, setBlockedPeriods] = useState<BlockedPeriod[]>(() => Store.getBlockedPeriods());

  // Subscribe to Store changes (live sync between admin & public page)
  React.useEffect(() => {
    const syncWithStore = () => {
      setAppointments(Store.getAppointments());
      setClients(Store.getClients());
      setServices(Store.getServices());
      setBarbers(Store.getBarbers());
      setBlockedPeriods(Store.getBlockedPeriods());
      setTenants(Store.getTenants());
    };

    syncWithStore();
    const unsubscribe = Store.subscribe(syncWithStore);
    return () => unsubscribe();
  }, []);

  // Modals state
  const [showNovoClienteModal, setShowNovoClienteModal] = useState(false);
  const [showAgendamentoRapidoModal, setShowAgendamentoRapidoModal] = useState(false);

  // Theme Preference State (Claro / Escuro / Sistema)
  const [themeMode, setThemeMode] = useState<'claro' | 'escuro' | 'sistema'>('claro');

  React.useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'escuro') {
      root.classList.add('dark');
    } else if (themeMode === 'claro') {
      root.classList.remove('dark');
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      if (prefersDark) root.classList.add('dark');
      else root.classList.remove('dark');
    }
  }, [themeMode]);

  const handleSaveQuickAppointment = (newApp: Appointment) => {
    const appWithOrigin = {
      ...newApp,
      origem: newApp.origem || 'BALCAO',
    };
    Store.addAppointment(appWithOrigin);
    setAppointments(Store.getAppointments());
  };

  const activeTenant = tenants.find((t) => t.id === activeTenantId) || tenants[0];
  const activeUser = currentUserAccount || users.find((u) => u.role === currentUserRole) || users[0];

  const handleLoginSuccess = (user: UserAccount) => {
    setCurrentUserAccount(user);
    setCurrentUserRole(user.role);
    setIsAuthenticated(true);

    if (user.tenantId) {
      setActiveTenantId(user.tenantId);
    }

    if (user.role === 'SUPER_ADMIN') {
      setCurrentView('super-admin');
    } else if (user.role === 'BARBEIRO') {
      setCurrentView('agenda');
    } else {
      setCurrentView('visao-geral');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUserAccount(null);
  };

  // Guard Effect: Enforce RBAC for Super Admin view
  React.useEffect(() => {
    if (currentView === 'super-admin' && currentUserRole !== 'SUPER_ADMIN') {
      setCurrentView(currentUserRole === 'BARBEIRO' ? 'agenda' : 'visao-geral');
    }
  }, [currentView, currentUserRole]);

  const handleNavigate = (view: string, clientId?: string) => {
    if (view === 'super-admin' && currentUserRole !== 'SUPER_ADMIN') {
      alert('Acesso negado: O portal de gestão Super Admin é exclusivo para administradores da plataforma SaaS.');
      setCurrentView(currentUserRole === 'BARBEIRO' ? 'agenda' : 'visao-geral');
      return;
    }
    setCurrentView(view);
    if (clientId) {
      setSelectedClientId(clientId);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectClient = (clientId: string) => {
    setSelectedClientId(clientId);
    setCurrentView('cliente-detalhes');
  };

  const selectedClient = clients.find((c) => c.id === selectedClientId) || clients[0];

  const handleSaveClient = (client: Client) => {
    Store.saveClients([client, ...clients]);
    setClients(Store.getClients());
  };

  const handleSwitchTenantFromSuperAdmin = (tenantId: string) => {
    setActiveTenantId(tenantId);
    setCurrentUserRole('DONO_BARBEARIA');
    setCurrentView('visao-geral');
  };

  // If user is not logged in, render Login Screen
  if (!isAuthenticated) {
    return (
      <LoginView
        users={users}
        tenants={tenants}
        onLoginSuccess={handleLoginSuccess}
      />
    );
  }

  // Check if tenant subscription is inactive/cancelled for non-SuperAdmin users
  const isTenantCancelledOrPaused =
    currentUserRole !== 'SUPER_ADMIN' &&
    activeTenant &&
    (activeTenant.status === 'CANCELADO' || activeTenant.status === 'PAUSADO');

  if (isTenantCancelledOrPaused) {
    return (
      <div className="min-h-screen w-full bg-slate-950 text-white flex flex-col items-center justify-center p-4 sm:p-6 font-sans relative overflow-hidden">
        {/* Background glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-rose-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="max-w-md w-full bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 text-center space-y-6 shadow-2xl relative z-10">
          <div className="w-16 h-16 rounded-3xl bg-rose-500/20 text-rose-500 border border-rose-500/30 flex items-center justify-center mx-auto shadow-inner">
            <span className="material-symbols-outlined text-[36px]">block</span>
          </div>

          <div className="space-y-2">
            <span className="px-3 py-1 bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-extrabold uppercase rounded-full tracking-wider">
              ASSINATURA {activeTenant.status}
            </span>
            <h1 className="text-2xl font-extrabold text-white">
              Acesso ao Sistema Suspenso
            </h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              A assinatura do salão <strong className="text-white">{activeTenant.name}</strong> está atualmente <strong className="text-rose-400">{activeTenant.status}</strong>. O acesso aos módulos de agendamentos e clientes foi bloqueado.
            </p>
          </div>

          {/* Details Card */}
          <div className="bg-slate-950/60 p-4 rounded-2xl border border-slate-800/80 text-left space-y-2 text-xs font-mono text-slate-300">
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Salão:</span>
              <span className="font-bold text-white">{activeTenant.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">E-mail Titular:</span>
              <span className="text-slate-400">{activeTenant.ownerEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Plano Contratado:</span>
              <span className="text-amber-400 font-bold">{activeTenant.plan}</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              onClick={() =>
                alert(
                  `Para reativar a assinatura da ${activeTenant.name}, entre em contato com o Suporte SaaS pelo e-mail suporte@spacecut.com.br ou WhatsApp +55 11 99999-0000.`
                )
              }
              className="w-full py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-extrabold text-xs transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">support_agent</span>
              Falar com Suporte do SaaS
            </button>

            <button
              onClick={handleLogout}
              className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-all flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">logout</span>
              Voltar para Tela de Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans antialiased flex flex-col md:flex-row">
      {/* Sidebar */}
      <Sidebar
        currentView={currentView}
        onNavigate={(v) => handleNavigate(v)}
        isMobileOpen={isMobileMenuOpen}
        setIsMobileOpen={setIsMobileMenuOpen}
        currentUserRole={currentUserRole}
        currentUserName={activeUser.name}
        activeTenantName={activeTenant?.name || 'SpaceCut SaaS'}
        onLogout={handleLogout}
      />

      {/* Main Layout Container */}
      <div className="flex-1 flex flex-col md:pl-72 min-w-0 min-h-screen">
        {/* Header with Role & Tenant Switcher */}
        <Header
          currentView={currentView}
          onNavigate={handleNavigate}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          clients={clients}
          onSelectClient={handleSelectClient}
          isMobileMenuOpen={isMobileMenuOpen}
          setIsMobileMenuOpen={setIsMobileMenuOpen}
          currentUserRole={currentUserRole}
          setCurrentUserRole={(role) => {
            setCurrentUserRole(role);
            if (role === 'SUPER_ADMIN') {
              setCurrentView('super-admin');
            } else if (role === 'BARBEIRO') {
              setCurrentView('agenda');
            } else {
              setCurrentView('visao-geral');
            }
          }}
          tenants={tenants}
          activeTenantId={activeTenantId}
          setActiveTenantId={setActiveTenantId}
          onLogout={handleLogout}
          onOpenQuickBooking={() => setShowAgendamentoRapidoModal(true)}
          themeMode={themeMode}
          onToggleTheme={(t) => setThemeMode(t)}
        />

        {/* View Router Render */}
        <main className="flex-1 pt-24 pb-28 md:pb-12 px-4 sm:px-6 lg:px-8 w-full max-w-7xl mx-auto">
          {/* SUPER ADMIN VIEW */}
          {currentView === 'super-admin' &&
            (currentUserRole === 'SUPER_ADMIN' ? (
              <SuperAdminView
                tenants={tenants}
                setTenants={setTenants}
                users={users}
                setUsers={setUsers}
                onSwitchTenant={handleSwitchTenantFromSuperAdmin}
              />
            ) : (
              <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-3xl p-8 text-center space-y-4 max-w-lg mx-auto my-12">
                <div className="w-16 h-16 bg-rose-500/20 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mx-auto border border-rose-500/30">
                  <span className="material-symbols-outlined text-[36px]">gpp_bad</span>
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">Acesso Negado</h2>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    O Portal Super Admin é restrito exclusivamente a Administradores da Plataforma SaaS. Seu perfil atual (<strong>{currentUserRole}</strong>) não possui privilégios de acesso.
                  </p>
                </div>
                <button
                  onClick={() => setCurrentView(currentUserRole === 'BARBEIRO' ? 'agenda' : 'visao-geral')}
                  className="px-6 py-3 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl transition-all shadow-md"
                >
                  Voltar para Meu Painel
                </button>
              </div>
            ))}

          {/* SALÃO DASHBOARD / DONO / BARBEIRO VIEWS */}
          {currentView === 'visao-geral' && (
            <VisaoGeralView
              clients={clients}
              appointments={appointments}
              currentUserRole={currentUserRole}
              onNavigate={handleNavigate}
              onOpenBookingModal={() => setShowNovoClienteModal(true)}
              onOpenQuickBooking={() => setShowAgendamentoRapidoModal(true)}
            />
          )}

          {currentView === 'agenda' && (
            <AgendaView
              appointments={appointments}
              setAppointments={setAppointments}
              clients={clients}
              services={services}
              currentUserRole={currentUserRole}
              currentBarberName={
                currentUserRole === 'BARBEIRO' ? 'Marcos Andrade' : 'Mestre Barbeiro'
              }
              blockedPeriods={blockedPeriods}
              onOpenBookingModal={() => setShowNovoClienteModal(true)}
              onOpenQuickBooking={() => setShowAgendamentoRapidoModal(true)}
            />
          )}

          {currentView === 'clientes' && (
            <ClientesView
              clients={clients}
              setClients={setClients}
              onSelectClient={handleSelectClient}
              onOpenNewClientModal={() => setShowNovoClienteModal(true)}
            />
          )}

          {currentView === 'cliente-detalhes' && (
            <ClienteDetalhesView
              client={selectedClient}
              setClients={setClients}
              onBack={() => setCurrentView('clientes')}
            />
          )}

          {currentView === 'servicos' && (
            <ServicosView services={services} setServices={setServices} />
          )}

          {currentView === 'faturamento' && <FaturamentoView />}

          {currentView === 'configuracoes' && (
            <ConfiguracoesView
              barbers={barbers}
              setBarbers={setBarbers}
              currentUserRole={currentUserRole}
              themeMode={themeMode}
              onToggleTheme={(t) => setThemeMode(t)}
              blockedPeriods={blockedPeriods}
              setBlockedPeriods={setBlockedPeriods}
            />
          )}
        </main>

        {/* Mobile Bottom Navigation Dock */}
        <MobileBottomNav
          currentView={currentView}
          onNavigate={handleNavigate}
          currentUserRole={currentUserRole}
          onOpenQuickBooking={() => setShowAgendamentoRapidoModal(true)}
        />
      </div>

      {/* Shared Modals */}
      <NovoClienteModal
        isOpen={showNovoClienteModal}
        onClose={() => setShowNovoClienteModal(false)}
        onSaveClient={handleSaveClient}
      />

      <AgendamentoRapidoModal
        isOpen={showAgendamentoRapidoModal}
        onClose={() => setShowAgendamentoRapidoModal(false)}
        onSaveAppointment={handleSaveQuickAppointment}
        clients={clients}
        services={services}
        barbers={barbers}
        blockedPeriods={blockedPeriods}
      />
    </div>
  );
}
