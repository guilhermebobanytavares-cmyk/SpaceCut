'use client';

import React from 'react';
import { UserRole } from '@/lib/types';

interface MobileBottomNavProps {
  currentView: string;
  onNavigate: (view: string) => void;
  currentUserRole?: UserRole;
  onOpenQuickBooking: () => void;
}

export default function MobileBottomNav({
  currentView,
  onNavigate,
  currentUserRole = 'DONO_BARBEARIA',
  onOpenQuickBooking,
}: MobileBottomNavProps) {
  // Determine nav buttons based on role
  const getNavItems = () => {
    if (currentUserRole === 'SUPER_ADMIN') {
      return [
        { id: 'super-admin', label: 'SaaS', icon: 'shield_person' },
        { id: 'visao-geral', label: 'Início', icon: 'grid_view' },
        { id: 'quick-action', label: 'Encaixe', icon: 'bolt', isQuick: true },
        { id: 'agenda', label: 'Agenda', icon: 'calendar_today' },
        { id: 'configuracoes', label: 'Ajustes', icon: 'settings' },
      ];
    }

    if (currentUserRole === 'BARBEIRO') {
      return [
        { id: 'agenda', label: 'Agenda', icon: 'calendar_today' },
        { id: 'quick-action', label: 'Encaixe', icon: 'bolt', isQuick: true },
        { id: 'clientes', label: 'Clientes', icon: 'group' },
        { id: 'servicos', label: 'Serviços', icon: 'design_services' },
      ];
    }

    // Default: DONO_BARBEARIA
    return [
      { id: 'visao-geral', label: 'Início', icon: 'grid_view' },
      { id: 'agenda', label: 'Agenda', icon: 'calendar_today' },
      { id: 'quick-action', label: 'Encaixe', icon: 'bolt', isQuick: true },
      { id: 'clientes', label: 'Clientes', icon: 'group' },
      { id: 'configuracoes', label: 'Ajustes', icon: 'settings' },
    ];
  };

  const navItems = getNavItems();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-gray-200/80 dark:border-slate-800 shadow-2xl px-1 py-1 pb-[calc(0.5rem+env(safe-area-inset-bottom))] transition-colors">
      <div className="flex items-center justify-around max-w-md mx-auto relative px-1">
        {navItems.map((item) => {
          if (item.isQuick) {
            return (
              <button
                key="quick-action"
                onClick={onOpenQuickBooking}
                type="button"
                className="flex flex-col items-center justify-center -mt-6 transition-transform active:scale-90 px-1"
                title="Novo Encaixe / Atendimento Sem Hora Marcada"
              >
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 text-slate-950 flex items-center justify-center shadow-lg ring-4 ring-white dark:ring-slate-900">
                  <span className="material-symbols-outlined text-[22px] sm:text-[24px] font-black">
                    bolt
                  </span>
                </div>
                <span className="text-[9px] font-extrabold text-amber-600 dark:text-amber-400 mt-0.5 uppercase tracking-tighter leading-none">
                  {item.label}
                </span>
              </button>
            );
          }

          const isActive = currentView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              type="button"
              className={`flex-1 flex flex-col items-center justify-center py-1 px-1 rounded-xl transition-all max-w-[68px] ${
                isActive
                  ? 'text-black dark:text-white font-bold'
                  : 'text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <div className="relative flex items-center justify-center">
                <span
                  className={`material-symbols-outlined text-[20px] sm:text-[22px] transition-transform ${
                    isActive ? 'scale-110 text-amber-600 dark:text-amber-400' : ''
                  }`}
                >
                  {item.icon}
                </span>
                {isActive && (
                  <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                )}
              </div>
              <span className="text-[9.5px] font-bold tracking-tight mt-0.5 truncate w-full text-center leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
