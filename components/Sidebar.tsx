'use client';

import React from 'react';
import Link from 'next/link';
import { UserRole } from '@/lib/types';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  isMobileOpen: boolean;
  setIsMobileOpen: (open: boolean) => void;
  currentUserRole?: UserRole;
  currentUserName?: string;
  activeTenantName?: string;
  onLogout?: () => void;
}

export default function Sidebar({
  currentView,
  onNavigate,
  isMobileOpen,
  setIsMobileOpen,
  currentUserRole = 'DONO_BARBEARIA',
  currentUserName = 'Mestre Barbeiro',
  activeTenantName = 'SpaceCut Elite Grooming',
  onLogout,
}: SidebarProps) {
  // Navigation Items per RBAC Role
  const getNavItems = () => {
    if (currentUserRole === 'SUPER_ADMIN') {
      return [
        { id: 'super-admin', label: 'Painel SaaS Super Admin', icon: 'shield_person', badge: 'Master' },
        { id: 'visao-geral', label: 'Visão Geral Salão', icon: 'grid_view' },
        { id: 'agenda', label: 'Agenda de Hoje', icon: 'calendar_today' },
        { id: 'clientes', label: 'Base de Clientes', icon: 'group' },
        { id: 'servicos', label: 'Catálogo de Serviços', icon: 'design_services' },
        { id: 'faturamento', label: 'Faturamento & Caixa', icon: 'payments' },
        { id: 'configuracoes', label: 'Configurações', icon: 'settings' },
      ];
    }

    if (currentUserRole === 'BARBEIRO') {
      return [
        { id: 'agenda', label: 'Minha Agenda', icon: 'calendar_today' },
        { id: 'clientes', label: 'Meus Clientes', icon: 'group' },
        { id: 'servicos', label: 'Catálogo de Serviços', icon: 'design_services' },
      ];
    }

    // Default: DONO_BARBEARIA
    return [
      { id: 'visao-geral', label: 'Visão Geral', icon: 'grid_view' },
      { id: 'agenda', label: 'Agenda da Unidade', icon: 'calendar_today' },
      { id: 'clientes', label: 'Gestão de Clientes', icon: 'group' },
      { id: 'servicos', label: 'Catálogo de Serviços', icon: 'design_services' },
      { id: 'faturamento', label: 'Faturamento & Caixa', icon: 'payments', badge: 'Financeiro' },
      { id: 'configuracoes', label: 'Configurações & Equipe', icon: 'settings' },
    ];
  };

  const navItems = getNavItems();

  const handleSelect = (id: string) => {
    onNavigate(id);
    setIsMobileOpen(false);
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          onClick={() => setIsMobileOpen(false)}
          className="fixed inset-0 bg-black/30 backdrop-blur-xs z-40 md:hidden"
        ></div>
      )}

      {/* Main Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full w-72 bg-white dark:bg-slate-900 border-r border-gray-100 dark:border-slate-800 z-50 flex flex-col transition-transform duration-300 ease-in-out ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="p-6 flex items-center justify-between border-b border-gray-100 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-black dark:bg-white text-white dark:text-black rounded-full flex items-center justify-center shadow-md">
              <span className="material-symbols-outlined text-[18px]">
                {currentUserRole === 'SUPER_ADMIN' ? 'shield_person' : 'content_cut'}
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-gray-900 dark:text-white">
                spacecut<span className="text-amber-500 font-light">.</span>
              </span>
              <span className="text-[9px] font-bold text-gray-400 dark:text-gray-400 uppercase tracking-widest truncate max-w-[140px]">
                {currentUserRole === 'SUPER_ADMIN' ? 'Plataforma SaaS Multi-Tenant' : activeTenantName}
              </span>
            </div>
          </div>
          <button
            onClick={() => setIsMobileOpen(false)}
            className="md:hidden text-gray-400 hover:text-black dark:hover:text-white"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <div className="px-3 pb-2 flex items-center justify-between">
            <span className="text-[10px] uppercase font-bold text-gray-400 dark:text-gray-500 tracking-wider">
              Navegação RBAC
            </span>
            <span className="text-[9px] font-extrabold px-2 py-0.5 rounded-full bg-black dark:bg-white text-white dark:text-black uppercase">
              {currentUserRole}
            </span>
          </div>

          {navItems.map((item) => {
            const isActive = currentView === item.id;

            return (
              <button
                key={item.id}
                onClick={() => handleSelect(item.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all font-medium text-xs ${
                  isActive
                    ? 'bg-black dark:bg-white text-white dark:text-black font-semibold shadow-md'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 hover:text-gray-900 dark:hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`material-symbols-outlined text-[18px] ${
                      isActive ? 'text-white dark:text-black' : 'text-gray-400 dark:text-gray-500'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`text-[9px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                      isActive
                        ? 'bg-white/20 dark:bg-black/20 text-white dark:text-black'
                        : 'bg-amber-100 dark:bg-amber-950/80 text-amber-900 dark:text-amber-300'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-2">
            <Link
              href="/agendar"
              className="w-full flex items-center justify-between px-4 py-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-300 hover:bg-amber-500/20 transition-all font-bold text-xs"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-[18px] text-amber-500">
                  public
                </span>
                <span>Portal Público Agendar</span>
              </div>
              <span className="material-symbols-outlined text-[16px]">open_in_new</span>
            </Link>
          </div>
        </nav>

        {/* User Account Footer */}
        <div className="p-4 border-t border-gray-100 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-2">
          <div className="flex items-center justify-between gap-2 bg-gray-50 dark:bg-slate-800/80 p-3 rounded-2xl border border-gray-100 dark:border-slate-700">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-bold text-xs flex-shrink-0 shadow-xs">
                <span className="material-symbols-outlined text-[16px]">person</span>
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-xs font-bold text-gray-900 dark:text-white truncate">{currentUserName}</span>
                <span className="text-[9px] text-gray-500 dark:text-gray-400 font-bold uppercase tracking-wider">
                  {currentUserRole === 'SUPER_ADMIN'
                    ? 'SaaS Master Admin'
                    : currentUserRole === 'DONO_BARBEARIA'
                    ? 'Dono / Admin'
                    : 'Profissional / Staff'}
                </span>
              </div>
            </div>

            {onLogout && (
              <button
                onClick={onLogout}
                title="Sair da Conta (Logout)"
                className="p-1.5 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/50 hover:text-rose-600 text-gray-400 transition-colors flex-shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">logout</span>
              </button>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}
