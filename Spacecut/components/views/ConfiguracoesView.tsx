'use client';

import React, { useState } from 'react';
import { BarberTeamMember, UserRole, Tenant, UserAccount, BlockedPeriod } from '@/lib/types';

interface ConfiguracoesViewProps {
  barbers?: BarberTeamMember[];
  setBarbers?: React.Dispatch<React.SetStateAction<BarberTeamMember[]>>;
  currentUserRole?: UserRole;
  activeTenant?: Tenant;
  setTenants?: React.Dispatch<React.SetStateAction<Tenant[]>>;
  users?: UserAccount[];
  setUsers?: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  themeMode?: 'claro' | 'escuro' | 'sistema';
  onToggleTheme?: (theme: 'claro' | 'escuro' | 'sistema') => void;
  blockedPeriods?: BlockedPeriod[];
  setBlockedPeriods?: React.Dispatch<React.SetStateAction<BlockedPeriod[]>>;
}

export default function ConfiguracoesView({
  barbers = [],
  setBarbers,
  currentUserRole = 'DONO_BARBEARIA',
  activeTenant,
  setTenants,
  users = [],
  setUsers,
  themeMode = 'claro',
  onToggleTheme,
  blockedPeriods = [],
  setBlockedPeriods,
}: ConfiguracoesViewProps) {
  const [showAddBarberModal, setShowAddBarberModal] = useState(false);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [showAddBlockedPeriodModal, setShowAddBlockedPeriodModal] = useState(false);
  const [editingPasswordUser, setEditingPasswordUser] = useState<UserAccount | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');

  // Blocked Period / Vacation Form State
  const [bpTitle, setBpTitle] = useState('Férias Coletivas do Salão');
  const [bpStartDate, setBpStartDate] = useState('2026-08-20');
  const [bpEndDate, setBpEndDate] = useState('2026-08-25');
  const [bpReason, setBpReason] = useState('Manutenção preventiva da estrutura e férias da equipe.');
  const [bpScope, setBpScope] = useState<'ALL' | string>('ALL');

  // New Barber Form State
  const [barberName, setBarberName] = useState('');
  const [barberEmail, setBarberEmail] = useState('');
  const [barberPhone, setBarberPhone] = useState('');
  const [specialty, setSpecialty] = useState('Especialista Fade & Barba');
  const [commissionRate, setCommissionRate] = useState(50);
  const [barberPassword, setBarberPassword] = useState('Barber123!Cut');

  // New Staff User Form State
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<UserRole>('BARBEIRO');
  const [newUserPassword, setNewUserPassword] = useState('User123!Pass');

  // Active Tenant Info with fallbacks
  const currentTenant: Tenant = activeTenant || {
    id: 'tenant-spacecut',
    name: 'SpaceCut Elite Grooming',
    slug: 'spacecut-elite',
    plan: 'Pro',
    monthlyPrice: 199,
    status: 'ATIVO',
    ownerName: 'Mestre Barbeiro',
    ownerEmail: 'mestre@spacecut.com.br',
    createdAt: '2025-01-15',
    barbersCount: barbers.length,
    maxBarbers: 6,
    monthlyRevenue: 38450,
  };

  const currentMaxBarbers = currentTenant.maxBarbers || (currentTenant.plan === 'Elite' ? 15 : currentTenant.plan === 'Pro' ? 6 : 3);
  const currentBarbersCount = barbers.length;
  const isLimitReached = currentBarbersCount >= currentMaxBarbers;
  const limitPercentage = Math.min(100, Math.round((currentBarbersCount / currentMaxBarbers) * 100));

  // Tenant Users List
  const tenantUsers = users.filter((u) => u.tenantId === currentTenant.id);

  const handleAddBarberSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barberName.trim() || !barberEmail.trim()) return;

    if (isLimitReached) {
      alert(`Limite de barbeiros atingido (${currentBarbersCount}/${currentMaxBarbers}) para o Plano ${currentTenant.plan}. Faça upgrade do plano para cadastrar mais barbeiros.`);
      return;
    }

    const barberId = `barber-${Date.now()}`;
    const newBarber: BarberTeamMember = {
      id: barberId,
      tenantId: currentTenant.id,
      name: barberName.trim(),
      email: barberEmail.trim(),
      phone: barberPhone.trim() || '+55 11 98888-0000',
      specialty,
      commissionRate: Number(commissionRate) || 50,
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=120&auto=format&fit=crop&q=80',
      active: true,
    };

    // Create Login User Account automatically
    const newBarberUser: UserAccount = {
      id: `user-${barberId}`,
      name: `${barberName.trim()} (Barbeiro)`,
      email: barberEmail.trim(),
      role: 'BARBEIRO',
      tenantId: currentTenant.id,
      barberId: barberId,
      initialPassword: barberPassword,
      active: true,
    };

    if (setBarbers) {
      setBarbers((prev) => [newBarber, ...prev]);
    }
    if (setUsers) {
      setUsers((prev) => [newBarberUser, ...prev]);
    }

    // Update barbersCount in tenant
    if (setTenants) {
      setTenants((prev) =>
        prev.map((t) =>
          t.id === currentTenant.id ? { ...t, barbersCount: t.barbersCount + 1 } : t
        )
      );
    }

    setBarberName('');
    setBarberEmail('');
    setBarberPhone('');
    setShowAddBarberModal(false);
    alert(`Profissional "${newBarber.name}" cadastrado com sucesso!\nLogin: ${newBarber.email}\nSenha: ${barberPassword}`);
  };

  const handleCreateStaffUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim()) return;

    const newUserObj: UserAccount = {
      id: `user-${Date.now()}`,
      name: newUserName.trim(),
      email: newUserEmail.trim(),
      role: newUserRole,
      tenantId: currentTenant.id,
      initialPassword: newUserPassword,
      active: true,
    };

    if (setUsers) {
      setUsers((prev) => [newUserObj, ...prev]);
    }

    setNewUserName('');
    setNewUserEmail('');
    setShowAddUserModal(false);
    alert(`Novo login cadastrado para "${newUserObj.name}"!\nLogin: ${newUserObj.email}\nSenha: ${newUserPassword}`);
  };

  const handleToggleUserActive = (userId: string) => {
    if (setUsers) {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, active: !u.active } : u))
      );
    }
  };

  const handleUpdatePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPasswordUser || !newPasswordInput.trim()) return;

    if (setUsers) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingPasswordUser.id
            ? { ...u, initialPassword: newPasswordInput.trim() }
            : u
        )
      );
    }

    alert(`Senha alterada com sucesso para o usuário "${editingPasswordUser.name}".`);
    setEditingPasswordUser(null);
    setNewPasswordInput('');
  };

  const handleSaveBlockedPeriod = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bpTitle.trim() || !bpStartDate) {
      alert('Por favor, informe pelo menos o título e a data de início do período.');
      return;
    }

    const newPeriod: BlockedPeriod = {
      id: `bp-${Date.now()}`,
      title: bpTitle.trim(),
      startDate: bpStartDate,
      endDate: bpEndDate || bpStartDate,
      reason: bpReason.trim() || 'Bloqueio administrativo da agenda.',
      scope: bpScope,
      active: true,
    };

    if (setBlockedPeriods) {
      setBlockedPeriods((prev) => [newPeriod, ...prev]);
    }

    setShowAddBlockedPeriodModal(false);
    alert(`Período de "${newPeriod.title}" cadastrado com sucesso! Os agendamentos nas datas selecionadas foram bloqueados automaticamente.`);
  };

  const handleToggleBlockedPeriod = (id: string) => {
    if (setBlockedPeriods) {
      setBlockedPeriods((prev) =>
        prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p))
      );
    }
  };

  const handleDeleteBlockedPeriod = (id: string) => {
    if (confirm('Tem certeza que deseja remover este período de bloqueio/férias?')) {
      if (setBlockedPeriods) {
        setBlockedPeriods((prev) => prev.filter((p) => p.id !== id));
      }
    }
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-white p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto gap-8 font-sans">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-gray-900 text-[26px]">settings</span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
            Configurações & Gestão de Conta
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-gray-500 mt-1">
          Gerencie a assinatura do seu salão, limite de profissionais por plano, usuários e logins da equipe.
        </p>
      </div>

      {/* 0. SELETOR DE TEMA DE ILUMINAÇÃO (CLARO / ESCURO) */}
      <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-gray-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-gray-900 dark:text-white font-extrabold text-base">
              <span className="material-symbols-outlined text-amber-500">palette</span>
              Aparência do Sistema & Iluminação
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Escolha o tema ideal para visualização na recepção ou bancada de trabalho em ambientes de iluminação variada.
            </p>
          </div>
          <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20 text-[10px] font-bold uppercase rounded-full self-start sm:self-auto">
            Tema Ativo: {themeMode.toUpperCase()}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          {/* Claro */}
          <button
            type="button"
            onClick={() => onToggleTheme && onToggleTheme('claro')}
            className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between gap-3 ${
              themeMode === 'claro'
                ? 'bg-amber-500/10 border-amber-500 text-gray-900 ring-2 ring-amber-500/30'
                : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-amber-500 text-[24px]">light_mode</span>
              {themeMode === 'claro' && (
                <span className="material-symbols-outlined text-amber-500 text-[18px]">check_circle</span>
              )}
            </div>
            <div>
              <div className="text-xs font-bold">Modo Claro (Dia)</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                Alta luminosidade, ideal para bancadas bem iluminadas e recepção.
              </div>
            </div>
          </button>

          {/* Escuro */}
          <button
            type="button"
            onClick={() => onToggleTheme && onToggleTheme('escuro')}
            className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between gap-3 ${
              themeMode === 'escuro'
                ? 'bg-amber-500/10 border-amber-500 text-gray-900 dark:text-white ring-2 ring-amber-500/30'
                : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-indigo-400 text-[24px]">dark_mode</span>
              {themeMode === 'escuro' && (
                <span className="material-symbols-outlined text-amber-500 text-[18px]">check_circle</span>
              )}
            </div>
            <div>
              <div className="text-xs font-bold">Modo Escuro (Salão / Low-Light)</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                Conforto visual em iluminação focada ou ambientes intimistas.
              </div>
            </div>
          </button>

          {/* Sistema */}
          <button
            type="button"
            onClick={() => onToggleTheme && onToggleTheme('sistema')}
            className={`p-4 rounded-2xl border text-left transition-all flex flex-col justify-between gap-3 ${
              themeMode === 'sistema'
                ? 'bg-amber-500/10 border-amber-500 text-gray-900 dark:text-white ring-2 ring-amber-500/30'
                : 'bg-gray-50 dark:bg-slate-800 border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-blue-500 text-[24px]">desktop_windows</span>
              {themeMode === 'sistema' && (
                <span className="material-symbols-outlined text-amber-500 text-[18px]">check_circle</span>
              )}
            </div>
            <div>
              <div className="text-xs font-bold">Sincronizar com Sistema</div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                Alterna automaticamente conforme as preferências do seu dispositivo.
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* SEÇÃO: FÉRIAS & DIAS DE SALÃO FECHADO (Bloqueio Automático da Agenda) */}
      <div className="bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 p-6 rounded-3xl shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-gray-900 dark:text-white font-extrabold text-base">
              <span className="material-symbols-outlined text-amber-500">event_busy</span>
              Férias & Bloqueio de Salão Fechado
            </div>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Defina períodos de folga coletiva, feriados ou manutenção para bloquear automaticamente novos agendamentos e evitar erros.
            </p>
          </div>

          <button
            onClick={() => setShowAddBlockedPeriodModal(true)}
            className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-xs px-5 py-2.5 rounded-full transition-all shadow-md flex items-center justify-center gap-2 self-start sm:self-auto"
          >
            <span className="material-symbols-outlined text-[18px]">add_circle</span>
            Definir Férias / Salão Fechado
          </button>
        </div>

        {/* List of Blocked Periods */}
        <div className="space-y-3">
          {blockedPeriods.length === 0 ? (
            <div className="text-center py-8 border-2 border-dashed border-gray-100 dark:border-slate-800 rounded-2xl">
              <span className="material-symbols-outlined text-gray-300 dark:text-gray-600 text-[36px]">event_available</span>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 font-medium">
                Nenhum período de férias ou fechamento cadastrado. A agenda está 100% aberta para agendamentos.
              </p>
            </div>
          ) : (
            blockedPeriods.map((period) => (
              <div
                key={period.id}
                className={`p-4 rounded-2xl border transition-all flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  period.active
                    ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-200 dark:border-amber-900/50'
                    : 'bg-gray-50 dark:bg-slate-800/50 border-gray-200 dark:border-slate-700 opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2.5 rounded-xl text-slate-950 ${period.active ? 'bg-amber-400' : 'bg-gray-300 dark:bg-slate-700 dark:text-gray-300'}`}>
                    <span className="material-symbols-outlined text-[20px]">lock</span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-extrabold text-sm text-gray-900 dark:text-white">
                        {period.title}
                      </h4>
                      <span className={`text-[9px] font-extrabold px-2.5 py-0.5 rounded-full uppercase ${
                        period.active
                          ? 'bg-amber-100 dark:bg-amber-900/60 text-amber-900 dark:text-amber-300'
                          : 'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-gray-400'
                      }`}>
                        {period.active ? 'Bloqueio Ativo' : 'Desativado'}
                      </span>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-slate-900 dark:bg-slate-100 text-white dark:text-black uppercase">
                        {period.scope === 'ALL' ? 'Todo o Salão' : `Barbeiro: ${period.scope}`}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-amber-700 dark:text-amber-400 mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[15px]">calendar_month</span>
                      {period.startDate === period.endDate
                        ? `Dia inteiro em ${period.startDate}`
                        : `De ${period.startDate} até ${period.endDate}`}
                    </p>

                    <p className="text-xs text-gray-600 dark:text-gray-300 mt-1">
                      {period.reason}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end md:self-auto">
                  <button
                    onClick={() => handleToggleBlockedPeriod(period.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                      period.active
                        ? 'bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 text-gray-800 dark:text-gray-200'
                        : 'bg-emerald-600 text-white hover:bg-emerald-500'
                    }`}
                  >
                    {period.active ? 'Pausar Bloqueio' : 'Ativar Bloqueio'}
                  </button>

                  <button
                    onClick={() => handleDeleteBlockedPeriod(period.id)}
                    title="Excluir período"
                    className="p-1.5 rounded-full hover:bg-rose-100 dark:hover:bg-rose-950/50 text-gray-400 hover:text-rose-600 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[18px]">delete</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 1. SAAS ACCOUNT & PLAN LIMITS CARD ("Gestão de Conta & Limite de Barbeiros") */}
      <div className="bg-gradient-to-br from-gray-900 via-black to-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-gray-800 shadow-xl space-y-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b border-gray-800 pb-6 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-amber-400 text-slate-950 font-extrabold text-[10px] uppercase rounded-full tracking-wider">
                PLANO {currentTenant.plan.toUpperCase()}
              </span>
              <span className="px-2.5 py-0.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold text-[10px] uppercase rounded-full flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                CONTA {currentTenant.status}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold">{currentTenant.name}</h2>
            <p className="text-xs text-gray-400 font-mono">
              Dono Administrador: {currentTenant.ownerName} ({currentTenant.ownerEmail})
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 text-right self-stretch md:self-auto flex flex-col justify-center">
            <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">Assinatura Mensal</span>
            <div className="text-2xl font-extrabold text-amber-400">
              R$ {currentTenant.monthlyPrice.toFixed(2)}<span className="text-xs font-normal text-gray-300">/mês</span>
            </div>
          </div>
        </div>

        {/* PROFESSIONAL SEATS LIMIT GAUGE */}
        <div className="bg-white/5 border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
            <div>
              <span className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
                <span className="material-symbols-outlined text-amber-400 text-[18px]">badge</span>
                Limite de Profissionais no Plano
              </span>
              <p className="text-[11px] text-gray-400">
                Seu plano <strong className="text-white">{currentTenant.plan}</strong> permite cadastrar até{' '}
                <strong className="text-amber-300 font-bold">{currentMaxBarbers} profissionais</strong> na equipe.
              </p>
            </div>

            <div className="text-right">
              <span className="text-xs font-extrabold text-white">
                {currentBarbersCount} / {currentMaxBarbers} Vagas Utilizadas
              </span>
              <span className="text-[10px] text-gray-400 block font-mono">({limitPercentage}% da capacidade)</span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700/80">
            <div
              className={`h-full transition-all duration-500 rounded-full ${
                limitPercentage >= 100
                  ? 'bg-rose-500'
                  : limitPercentage >= 80
                  ? 'bg-amber-400'
                  : 'bg-emerald-400'
              }`}
              style={{ width: `${limitPercentage}%` }}
            ></div>
          </div>

          {isLimitReached && (
            <div className="bg-rose-500/10 border border-rose-500/30 text-rose-200 p-3 rounded-xl text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-rose-400 text-[20px]">warning</span>
                <span>
                  <strong>Limite Atingido!</strong> Você atingiu a capacidade máxima de profissionais do seu plano atual.
                </span>
              </div>
              <button
                onClick={() =>
                  alert('Para aumentar o limite de profissionais do seu salão, entre em contato com o suporte do SaaS para migrar para o Plano Elite (até 15 profissionais).')
                }
                className="bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-[11px] px-3.5 py-1.5 rounded-full transition-all shadow-md whitespace-nowrap"
              >
                Fazer Upgrade
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. BARBERS TEAM & CREATED LOGINS SECTION */}
      {(currentUserRole === 'DONO_BARBEARIA' || currentUserRole === 'SUPER_ADMIN') && (
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-8 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 dark:border-slate-800 pb-4">
            <div>
              <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
                EQUIPE DE PROFISSIONAIS
              </span>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2 mt-0.5">
                <span className="material-symbols-outlined text-gray-900 dark:text-white">badge</span>
                Profissionais Cadastrados na Unidade ({currentBarbersCount}/{currentMaxBarbers})
              </h2>
            </div>

            <button
              onClick={() => {
                if (isLimitReached) {
                  alert(`Seu salão atingiu o limite de ${currentMaxBarbers} profissionais do seu Plano ${currentTenant.plan}. Faça upgrade para cadastrar mais profissionais.`);
                  return;
                }
                setShowAddBarberModal(true);
              }}
              disabled={isLimitReached}
              className={`font-bold text-xs px-5 py-2.5 rounded-full transition-all shadow-md flex items-center gap-2 ${
                isLimitReached
                  ? 'bg-gray-200 dark:bg-slate-800 text-gray-400 cursor-not-allowed'
                  : 'bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">person_add</span>
              Cadastrar Profissional & Login
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {barbers.map((barber) => (
              <div
                key={barber.id}
                className="bg-gray-50 p-5 rounded-2xl border border-gray-100 hover:border-gray-200 transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-black text-white font-bold text-sm flex items-center justify-center flex-shrink-0">
                      {barber.name.substring(0, 1)}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-gray-900">{barber.name}</h3>
                      <p className="text-[11px] text-gray-500 font-medium">{barber.specialty}</p>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      barber.active
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-gray-200 text-gray-600'
                    }`}
                  >
                    {barber.active ? 'ATIVO' : 'INATIVO'}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-gray-600 pt-3 border-t border-gray-200/60 font-mono">
                  <div className="flex justify-between font-sans">
                    <span className="text-gray-400">E-mail Login:</span>
                    <span className="font-semibold text-gray-900">{barber.email}</span>
                  </div>
                  <div className="flex justify-between font-sans">
                    <span className="text-gray-400">Telefone:</span>
                    <span className="text-gray-700">{barber.phone}</span>
                  </div>
                  <div className="flex justify-between font-sans">
                    <span className="text-gray-400">Comissão de Serviço:</span>
                    <span className="font-extrabold text-black">{barber.commissionRate}%</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. LOGINS & USER ACCOUNTS MANAGEMENT ("logins e usuários") */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 pb-4">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">
              CONTROLE DE ACESSO RBAC
            </span>
            <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mt-0.5">
              <span className="material-symbols-outlined text-gray-900">manage_accounts</span>
              Logins e Usuários Cadastrados no Sistema
            </h2>
          </div>

          <button
            onClick={() => setShowAddUserModal(true)}
            className="bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold text-xs px-5 py-2.5 rounded-full transition-all flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">add_moderator</span>
            Novo Login / Usuário
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-[10px] font-bold uppercase text-gray-400 tracking-wider">
                <th className="py-3 px-4">Nome do Usuário</th>
                <th className="py-3 px-4">E-mail (Login)</th>
                <th className="py-3 px-4">Nível de Acesso (Role)</th>
                <th className="py-3 px-4">Senha Atual</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Ações de Conta</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-xs">
              {tenantUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50/80 transition-colors">
                  <td className="py-3.5 px-4 font-bold text-gray-900 flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full bg-black text-white flex items-center justify-center text-[10px] font-bold">
                      {user.name.substring(0, 1)}
                    </div>
                    {user.name}
                  </td>

                  <td className="py-3.5 px-4 font-mono text-gray-700">{user.email}</td>

                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                        user.role === 'SUPER_ADMIN'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : user.role === 'DONO_BARBEARIA'
                          ? 'bg-black text-white'
                          : 'bg-blue-50 text-blue-800 border border-blue-200'
                      }`}
                    >
                      {user.role}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 font-mono text-gray-500">
                    {user.initialPassword || '••••••••'}
                  </td>

                  <td className="py-3.5 px-4 text-center">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        user.active
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {user.active ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setEditingPasswordUser(user);
                          setNewPasswordInput(user.initialPassword || '');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-black hover:text-white text-gray-700 font-bold text-[11px] transition-all flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[14px]">key</span>
                        Redefinir Senha
                      </button>

                      <button
                        onClick={() => handleToggleUserActive(user.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all ${
                          user.active
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                        }`}
                      >
                        {user.active ? 'Bloquear' : 'Desbloquear'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Add Barber & Create Login */}
      {showAddBarberModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-black">person_add</span>
                Cadastrar Novo Profissional & Criar Acesso
              </h2>
              <button
                onClick={() => setShowAddBarberModal(false)}
                className="text-gray-400 hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleAddBarberSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Nome Completo *
                </label>
                <input
                  type="text"
                  required
                  value={barberName}
                  onChange={(e) => setBarberName(e.target.value)}
                  placeholder="Ex: Gabriel Costa"
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  E-mail de Login *
                </label>
                <input
                  type="email"
                  required
                  value={barberEmail}
                  onChange={(e) => setBarberEmail(e.target.value)}
                  placeholder="gabriel@spacecut.com.br"
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 font-mono focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Telefone
                  </label>
                  <input
                    type="text"
                    value={barberPhone}
                    onChange={(e) => setBarberPhone(e.target.value)}
                    placeholder="+55 11 9..."
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Comissão (%)
                  </label>
                  <input
                    type="number"
                    value={commissionRate}
                    onChange={(e) => setCommissionRate(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 font-extrabold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Especialidade
                </label>
                <input
                  type="text"
                  value={specialty}
                  onChange={(e) => setSpecialty(e.target.value)}
                  placeholder="Especialista Fade & Barba"
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Senha Inicial de Acesso
                </label>
                <input
                  type="text"
                  required
                  value={barberPassword}
                  onChange={(e) => setBarberPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-mono text-gray-900 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBarberModal(false)}
                  className="flex-1 py-3 rounded-full bg-gray-100 text-xs font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full bg-black text-white text-xs font-bold hover:bg-gray-800 transition-all shadow-md"
                >
                  Salvar e Criar Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add New Staff User */}
      {showAddUserModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 max-w-md w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-black">add_moderator</span>
                Cadastrar Novo Login de Usuário
              </h2>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="text-gray-400 hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateStaffUser} className="space-y-3">
              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Nome do Usuário *
                </label>
                <input
                  type="text"
                  required
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Ex: Juliana Recepcionista"
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  E-mail (Login) *
                </label>
                <input
                  type="email"
                  required
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="juliana@spacecut.com.br"
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-mono text-gray-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Nível de Acesso (Role)
                </label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as UserRole)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 font-bold focus:outline-none"
                >
                  <option value="DONO_BARBEARIA">DONO_BARBEARIA (Admin Unidade)</option>
                  <option value="BARBEIRO">BARBEIRO (Profissional / Staff)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-700 block mb-1">
                  Senha do Usuário
                </label>
                <input
                  type="text"
                  required
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-mono text-gray-900 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="flex-1 py-3 rounded-full bg-gray-100 text-xs font-semibold text-gray-700 hover:bg-gray-200"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full bg-black text-white text-xs font-bold hover:bg-gray-800 transition-all shadow-md"
                >
                  Criar Credencial
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Password */}
      {editingPasswordUser && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">key</span>
                Redefinir Senha
              </h3>
              <button
                onClick={() => setEditingPasswordUser(null)}
                className="text-gray-400 hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="text-xs text-gray-600">
              Nova senha de acesso para <strong className="text-gray-900">{editingPasswordUser.name}</strong> ({editingPasswordUser.email}):
            </p>

            <form onSubmit={handleUpdatePassword} className="space-y-3">
              <input
                type="text"
                required
                value={newPasswordInput}
                onChange={(e) => setNewPasswordInput(e.target.value)}
                placeholder="Digite a nova senha"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-mono text-gray-900 focus:outline-none focus:ring-1 focus:ring-black"
              />

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingPasswordUser(null)}
                  className="flex-1 py-2.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-black text-white text-xs font-bold hover:bg-gray-800"
                >
                  Atualizar Senha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Definir Férias ou Salão Fechado */}
      {showAddBlockedPeriodModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 max-w-md w-full space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-500">event_busy</span>
                Definir Férias / Salão Fechado
              </h3>
              <button
                onClick={() => setShowAddBlockedPeriodModal(false)}
                className="text-gray-400 hover:text-black dark:hover:text-white transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="text-xs text-gray-500 dark:text-gray-400">
              O período configurado aqui será bloqueado automaticamente na agenda para evitar agendamentos acidentais.
            </p>

            <form onSubmit={handleSaveBlockedPeriod} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Título do Bloqueio
                </label>
                <input
                  type="text"
                  required
                  value={bpTitle}
                  onChange={(e) => setBpTitle(e.target.value)}
                  placeholder="Ex: Férias Coletivas, Feriado de Carnaval..."
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-xs text-gray-900 dark:text-white font-medium focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                    Data Início
                  </label>
                  <input
                    type="date"
                    required
                    value={bpStartDate}
                    onChange={(e) => setBpStartDate(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-xs text-gray-900 dark:text-white font-bold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                    Data Término
                  </label>
                  <input
                    type="date"
                    value={bpEndDate}
                    onChange={(e) => setBpEndDate(e.target.value)}
                    className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-xs text-gray-900 dark:text-white font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Abrangência do Bloqueio
                </label>
                <select
                  value={bpScope}
                  onChange={(e) => setBpScope(e.target.value)}
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-xs text-gray-900 dark:text-white font-bold focus:outline-none"
                >
                  <option value="ALL">Todo o Salão (Geral - Fechamento Coletivo)</option>
                  {barbers.map((b) => (
                    <option key={b.id} value={b.name}>
                      Apenas Barbeiro: {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">
                  Motivo / Observação Interna
                </label>
                <textarea
                  rows={2}
                  value={bpReason}
                  onChange={(e) => setBpReason(e.target.value)}
                  placeholder="Explique o motivo do fechamento ou férias..."
                  className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-xs text-gray-900 dark:text-white focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddBlockedPeriodModal(false)}
                  className="flex-1 py-3 rounded-full bg-gray-100 dark:bg-slate-800 text-xs font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full bg-amber-400 text-slate-950 font-extrabold text-xs hover:bg-amber-300 transition-all shadow-md flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[18px]">lock</span>
                  Bloquear Agenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
