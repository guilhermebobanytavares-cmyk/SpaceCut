'use client';

import React, { useState } from 'react';
import { UserRole, Tenant } from '@/lib/types';

interface HeaderProps {
  currentView: string;
  onNavigate: (view: string, clientId?: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  clients: any[];
  onSelectClient: (clientId: string) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  currentUserRole: UserRole;
  setCurrentUserRole: (role: UserRole) => void;
  tenants: Tenant[];
  activeTenantId: string;
  setActiveTenantId: (tenantId: string) => void;
  onLogout?: () => void;
  onOpenQuickBooking?: () => void;
  themeMode?: 'claro' | 'escuro' | 'sistema';
  onToggleTheme?: (theme: 'claro' | 'escuro' | 'sistema') => void;
}

export default function Header({
  currentView,
  onNavigate,
  searchQuery,
  setSearchQuery,
  clients,
  onSelectClient,
  isMobileMenuOpen,
  setIsMobileMenuOpen,
  currentUserRole,
  setCurrentUserRole,
  tenants,
  activeTenantId,
  setActiveTenantId,
  onLogout,
  onOpenQuickBooking,
  themeMode = 'claro',
  onToggleTheme,
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRoleDropdown, setShowRoleDropdown] = useState(false);

  const activeTenant = tenants.find((t) => t.id === activeTenantId) || tenants[0];

  const filteredClients = searchQuery.trim()
    ? clients.filter(
        (c) =>
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.phone.includes(searchQuery) ||
          c.email.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : [];

  const notifications = [
    {
      id: 1,
      title: 'Agendamento Confirmado por IA',
      desc: 'Lucas Fernandes confirmou para Sexta às 18:00 (Combo).',
      time: 'Há 5 min',
      unread: true,
    },
    {
      id: 2,
      title: 'Novo Cliente Cadastrado',
      desc: 'Thiago Silva realizou a 1ª visita via Instagram.',
      time: 'Há 35 min',
      unread: true,
    },
  ];

  const roleLabels: Record<UserRole, { label: string; badgeColor: string }> = {
    SUPER_ADMIN: { label: 'SUPER_ADMIN (Plataforma SaaS)', badgeColor: 'bg-amber-400 text-black font-extrabold' },
    DONO_BARBEARIA: { label: 'DONO_BARBEARIA (Cliente / Admin)', badgeColor: 'bg-black text-white font-extrabold' },
    BARBEIRO: { label: 'BARBEIRO (Funcionário / Agenda)', badgeColor: 'bg-blue-600 text-white font-bold' },
  };

  return (
    <header className="fixed top-0 left-0 md:left-72 right-0 h-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md z-40 px-4 md:px-8 flex items-center justify-between border-b border-gray-100 dark:border-slate-800 shadow-2xs transition-colors">
      {/* Mobile Toggle & Brand */}
      <div className="flex items-center gap-3 md:hidden">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors focus:outline-none"
          aria-label="Abrir Menu"
        >
          <span className="material-symbols-outlined text-[26px]">
            {isMobileMenuOpen ? 'close' : 'menu'}
          </span>
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-black dark:bg-white text-white dark:text-black rounded-full flex items-center justify-center">
            <span className="material-symbols-outlined text-[16px]">content_cut</span>
          </div>
          <span className="font-bold text-base tracking-tight text-gray-900 dark:text-white">spacecut</span>
        </div>
      </div>

      {/* Authenticated User Role & Unit Badge */}
      <div className="hidden lg:flex items-center gap-3 bg-gray-50 dark:bg-slate-800/80 border border-gray-200/80 dark:border-slate-700 rounded-full p-1.5 px-3">
        {/* Static Authenticated Role Badge */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Acesso:</span>
          <span className={`text-[10px] uppercase px-2.5 py-1 rounded-full ${roleLabels[currentUserRole].badgeColor} flex items-center gap-1 shadow-2xs`}>
            <span className="material-symbols-outlined text-[12px]">verified_user</span>
            {currentUserRole === 'SUPER_ADMIN' ? 'Super Admin (SaaS)' : currentUserRole === 'DONO_BARBEARIA' ? 'Dono / Admin' : 'Profissional'}
          </span>
        </div>

        {/* Tenant Unit Selector (For SuperAdmin or multi-branch management) */}
        {tenants.length > 0 && (
          <div className="flex items-center gap-1.5 border-l border-gray-200 dark:border-slate-700 pl-3">
            <span className="text-[10px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-wider">Unidade:</span>
            <select
              value={activeTenantId}
              onChange={(e) => setActiveTenantId(e.target.value)}
              className="bg-transparent text-xs font-bold text-gray-900 dark:text-white border-none focus:outline-none cursor-pointer py-0.5 pr-2"
            >
              {tenants.map((t) => (
                <option key={t.id} value={t.id} className="text-gray-900 dark:text-slate-900 font-medium">
                  {t.name} ({t.plan})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Global Search Bar */}
      <div className="flex-1 max-w-xs md:max-w-sm mx-2 md:mx-4 relative">
        <div className="relative group">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors text-[18px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar clientes, serviços..."
            className="w-full bg-gray-100 border-none rounded-full py-2 pl-10 pr-4 text-xs font-medium text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black focus:bg-white transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          )}
        </div>

        {/* Live Search Results Dropdown */}
        {searchQuery.trim() && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 overflow-hidden max-h-80 overflow-y-auto">
            <div className="p-3 text-[10px] uppercase font-bold tracking-wider text-gray-400 border-b border-gray-100">
              Resultados da Busca ({filteredClients.length})
            </div>
            {filteredClients.length > 0 ? (
              filteredClients.map((client) => (
                <button
                  key={client.id}
                  onClick={() => {
                    onSelectClient(client.id);
                    setSearchQuery('');
                  }}
                  className="w-full p-3 text-left hover:bg-gray-50 flex items-center justify-between transition-colors border-b border-gray-50 group"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-gray-200 overflow-hidden flex-shrink-0 flex items-center justify-center font-bold text-gray-700 text-xs">
                      {client.avatar ? (
                        <img src={client.avatar} alt={client.name} className="w-full h-full object-cover" />
                      ) : (
                        client.name.charAt(0)
                      )}
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-gray-900 group-hover:text-black transition-colors">
                        {client.name}
                      </div>
                      <div className="text-[11px] text-gray-400">{client.phone}</div>
                    </div>
                  </div>
                  <span className="text-[10px] px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 font-semibold uppercase">
                    Ver Perfil
                  </span>
                </button>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-gray-400">
                Nenhum cliente encontrado
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Quick Booking Button */}
        {onOpenQuickBooking && (
          <button
            onClick={onOpenQuickBooking}
            className="flex items-center gap-1.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-3 sm:px-4 py-2 rounded-full transition-all shadow-sm active:scale-95"
            title="Encaixe Rápido / Atendimento Sem Hora Marcada"
          >
            <span className="material-symbols-outlined text-[16px]">bolt</span>
            <span className="hidden sm:inline">Encaixe Rápido</span>
          </button>
        )}

        {/* Theme Mode Quick Switch */}
        {onToggleTheme && (
          <button
            onClick={() => {
              const nextTheme = themeMode === 'claro' ? 'escuro' : themeMode === 'escuro' ? 'sistema' : 'claro';
              onToggleTheme(nextTheme);
            }}
            className="p-2 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors rounded-full hover:bg-gray-100 dark:hover:bg-slate-800"
            title={`Tema: ${themeMode} (Clique para alternar)`}
          >
            <span className="material-symbols-outlined text-[20px]">
              {themeMode === 'escuro' ? 'dark_mode' : themeMode === 'sistema' ? 'desktop_windows' : 'light_mode'}
            </span>
          </button>
        )}

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 text-gray-600 hover:text-black transition-colors rounded-full hover:bg-gray-100"
            title="Notificações"
          >
            <span className="material-symbols-outlined text-[20px]">notifications</span>
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-black rounded-full"></span>
          </button>

          {/* Notifications Drawer */}
          {showNotifications && (
            <div className="absolute right-0 mt-3 w-80 bg-white border border-gray-100 rounded-2xl shadow-xl z-50 p-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <span className="font-bold text-xs text-gray-900 flex items-center gap-2">
                  <span className="material-symbols-outlined text-gray-900 text-[16px]">notifications</span>
                  Notificações do Sistema
                </span>
              </div>
              <div className="space-y-2 mt-3 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="p-3 rounded-xl bg-gray-50 border border-gray-100 hover:border-gray-300 transition-all">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-bold text-gray-900">{n.title}</span>
                      <span className="text-[10px] text-gray-400">{n.time}</span>
                    </div>
                    <p className="text-[11px] text-gray-500 mt-1 leading-snug">{n.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Current Active Tenant Profile Badge & Logout */}
        <div className="flex items-center gap-2 border-l border-gray-200 pl-3">
          <div className="text-right hidden xl:block">
            <div className="text-xs font-extrabold text-gray-900">{activeTenant.name}</div>
            <div className="text-[10px] text-gray-400 font-semibold uppercase">{currentUserRole}</div>
          </div>
          <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-extrabold text-xs shadow-xs">
            {currentUserRole === 'SUPER_ADMIN' ? 'SA' : activeTenant.name.substring(0, 1)}
          </div>

          {onLogout && (
            <button
              onClick={onLogout}
              title="Sair da Conta (Logout)"
              className="p-2 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-full transition-colors ml-1"
            >
              <span className="material-symbols-outlined text-[20px]">logout</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
