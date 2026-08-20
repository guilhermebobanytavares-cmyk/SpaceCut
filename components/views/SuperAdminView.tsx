'use client';

import React, { useState } from 'react';
import { Tenant, UserAccount, UserRole } from '@/lib/types';
import { Store } from '@/lib/store';

interface SuperAdminViewProps {
  tenants: Tenant[];
  setTenants: React.Dispatch<React.SetStateAction<Tenant[]>>;
  users: UserAccount[];
  setUsers: React.Dispatch<React.SetStateAction<UserAccount[]>>;
  onSwitchTenant: (tenantId: string) => void;
}

export default function SuperAdminView({
  tenants,
  setTenants,
  users,
  setUsers,
  onSwitchTenant,
}: SuperAdminViewProps) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedTenantForAccountMgmt, setSelectedTenantForAccountMgmt] = useState<Tenant | null>(null);

  // New Tenant Form State
  const [newSalaoName, setNewSalaoName] = useState('');
  const [newSlug, setNewSlug] = useState('');
  const [newPlan, setNewPlan] = useState<'Básico' | 'Pro' | 'Elite'>('Pro');
  const [newMaxBarbers, setNewMaxBarbers] = useState(6);
  const [newOwnerName, setNewOwnerName] = useState('');
  const [newOwnerEmail, setNewOwnerEmail] = useState('');
  const [newOwnerPassword, setNewOwnerPassword] = useState('SpaceCut2026!Master');

  // New User for Selected Tenant inside Account Mgmt Modal
  const [showModalAddUser, setShowModalAddUser] = useState(false);
  const [modalNewUserName, setModalNewUserName] = useState('');
  const [modalNewUserEmail, setModalNewUserEmail] = useState('');
  const [modalNewUserRole, setModalNewUserRole] = useState<UserRole>('DONO_BARBEARIA');
  const [modalNewUserPassword, setModalNewUserPassword] = useState('Pass123!User');

  // Calculated SaaS KPIs
  const totalTenants = tenants.length;
  const activeTenants = tenants.filter((t) => t.status === 'ATIVO').length;
  const totalMrr = tenants.reduce(
    (acc, t) => (t.status === 'ATIVO' ? acc + t.monthlyPrice : acc),
    0
  );
  const totalNetworkRevenue = tenants.reduce((acc, t) => acc + t.monthlyRevenue, 0);
  const totalBarbersInPlatform = tenants.reduce((acc, t) => acc + t.barbersCount, 0);

  const handlePlanChangeDefaultLimit = (plan: 'Básico' | 'Pro' | 'Elite') => {
    setNewPlan(plan);
    setNewMaxBarbers(plan === 'Elite' ? 15 : plan === 'Pro' ? 6 : 3);
  };

  const handleCreateTenant = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSalaoName.trim() || !newOwnerEmail.trim()) return;

    const tenantId = `tenant-${Date.now()}`;
    const monthlyPrice = newPlan === 'Elite' ? 299 : newPlan === 'Pro' ? 199 : 99;

    const newTenantObj: Tenant = {
      id: tenantId,
      name: newSalaoName.trim(),
      slug: newSlug || newSalaoName.toLowerCase().replace(/\s+/g, '-'),
      logo: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=120&auto=format&fit=crop&q=80',
      plan: newPlan,
      monthlyPrice,
      status: 'ATIVO',
      ownerName: newOwnerName.trim() || 'Dono Administrador',
      ownerEmail: newOwnerEmail.trim(),
      createdAt: new Date().toISOString().split('T')[0],
      barbersCount: 1,
      maxBarbers: newMaxBarbers,
      monthlyRevenue: 0,
    };

    const newOwnerUser: UserAccount = {
      id: `user-owner-${Date.now()}`,
      name: `${newTenantObj.ownerName} (Dono)`,
      email: newOwnerEmail.trim(),
      role: 'DONO_BARBEARIA',
      tenantId: tenantId,
      initialPassword: newOwnerPassword,
      active: true,
    };

    setTenants((prev) => {
      const updated = [newTenantObj, ...prev];
      Store.saveTenants(updated);
      return updated;
    });
    setUsers([newOwnerUser, ...users]);

    // Reset Form
    setNewSalaoName('');
    setNewSlug('');
    setNewOwnerName('');
    setNewOwnerEmail('');
    setShowCreateModal(false);

    // Open Account Management Modal immediately for review
    setSelectedTenantForAccountMgmt(newTenantObj);
  };

  const handleToggleStatus = (tenantId: string) => {
    setTenants((prev) => {
      const updated = prev.map((t) => {
        if (t.id === tenantId) {
          const nextStatus: 'ATIVO' | 'PAUSADO' | 'CANCELADO' =
            t.status === 'ATIVO' ? 'PAUSADO' : 'ATIVO';
          return { ...t, status: nextStatus };
        }
        return t;
      });
      Store.saveTenants(updated);
      return updated;
    });
  };

  const handleDeleteTenant = (tenantId: string, tenantName: string) => {
    if (confirm(`Tem certeza que deseja remover o salão "${tenantName}" da plataforma SaaS?`)) {
      setTenants((prev) => {
        const updated = prev.filter((t) => t.id !== tenantId);
        Store.saveTenants(updated);
        return updated;
      });
      setUsers((prev) => prev.filter((u) => u.tenantId !== tenantId));
    }
  };

  const handleUpdateTenantLimitsAndPlan = (
    tenantId: string,
    plan: 'Básico' | 'Pro' | 'Elite',
    maxBarbers: number,
    status: 'ATIVO' | 'PAUSADO' | 'CANCELADO'
  ) => {
    const price = plan === 'Elite' ? 299 : plan === 'Pro' ? 199 : 99;
    setTenants((prev) => {
      const updated = prev.map((t) =>
        t.id === tenantId
          ? { ...t, plan, maxBarbers, monthlyPrice: price, status }
          : t
      );
      Store.saveTenants(updated);
      return updated;
    });

    setSelectedTenantForAccountMgmt((prev) =>
      prev ? { ...prev, plan, maxBarbers, monthlyPrice: price, status } : null
    );

    alert(`Configurações da conta do salão atualizadas com sucesso!`);
  };

  const handleAddUserToTenantInModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTenantForAccountMgmt || !modalNewUserEmail.trim()) return;

    const newUserObj: UserAccount = {
      id: `user-${Date.now()}`,
      name: modalNewUserName.trim() || 'Novo Usuário',
      email: modalNewUserEmail.trim(),
      role: modalNewUserRole,
      tenantId: selectedTenantForAccountMgmt.id,
      initialPassword: modalNewUserPassword,
      active: true,
    };

    setUsers([newUserObj, ...users]);

    setModalNewUserName('');
    setModalNewUserEmail('');
    setShowModalAddUser(false);
    alert(`Novo login cadastrado com sucesso para ${newUserObj.email}!`);
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-white p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto gap-8 font-sans">
      {/* Header Banner */}
      <div className="bg-black text-white rounded-3xl p-6 sm:p-8 relative overflow-hidden flex flex-col md:flex-row justify-between items-start md:items-center gap-6 shadow-xl">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-amber-400 text-black text-[10px] font-extrabold uppercase rounded-full tracking-wider">
              SUPER ADMIN PAINEL MASTER
            </span>
            <span className="text-xs text-gray-400">Plataforma SaaS Multi-Tenant</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Base de Clientes & Gestão de Contas
          </h1>
          <p className="text-xs sm:text-sm text-gray-400 max-w-2xl">
            Gerencie todos os salões parceiros, limite de profissionais por plano, status de assinatura e controle de logins e usuários RBAC.
          </p>
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-white hover:bg-gray-100 text-black font-bold text-xs px-6 py-3.5 rounded-full transition-all shadow-lg flex items-center gap-2 self-start md:self-auto"
        >
          <span className="material-symbols-outlined text-[18px]">add_business</span>
          Novo Salão (Tenant)
        </button>
      </div>

      {/* Global SaaS Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Active Tenants */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Salões na Base</span>
            <span className="material-symbols-outlined text-gray-900 text-[20px]">storefront</span>
          </div>
          <div className="mt-2">
            <div className="text-3xl font-extrabold text-gray-900">{totalTenants} Unidades</div>
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-1">
              <span className="material-symbols-outlined text-[14px]">check_circle</span>
              {activeTenants} Ativas e operando
            </span>
          </div>
        </div>

        {/* Total SaaS MRR */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Faturamento SaaS (MRR)</span>
            <span className="material-symbols-outlined text-emerald-600 text-[20px]">payments</span>
          </div>
          <div className="mt-2">
            <div className="text-3xl font-extrabold text-gray-900">
              R$ {totalMrr.toLocaleString('pt-BR')} <span className="text-xs font-normal text-gray-400">/mês</span>
            </div>
            <span className="text-xs text-gray-500 font-medium mt-1 block">
              Elite (R$299), Pro (R$199), Básico (R$99)
            </span>
          </div>
        </div>

        {/* Total Network Revenue */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">GMV Redes Processado</span>
            <span className="material-symbols-outlined text-gray-900 text-[20px]">analytics</span>
          </div>
          <div className="mt-2">
            <div className="text-3xl font-extrabold text-gray-900">
              R$ {totalNetworkRevenue.toLocaleString('pt-BR')}
            </div>
            <span className="text-xs text-gray-500 font-medium mt-1 block">
              Faturamento somado dos salões
            </span>
          </div>
        </div>

        {/* Total Barbers */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Profissionais Cadastrados</span>
            <span className="material-symbols-outlined text-gray-900 text-[20px]">badge</span>
          </div>
          <div className="mt-2">
            <div className="text-3xl font-extrabold text-gray-900">{totalBarbersInPlatform} Profissionais</div>
            <span className="text-xs text-gray-500 font-medium mt-1 block">
              Atendendo na rede SpaceCut
            </span>
          </div>
        </div>
      </div>

      {/* Tenants Table & Management List */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gray-50/50">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-gray-900">apartment</span>
              Base de Clientes (Salões / Tenants)
            </h2>
            <p className="text-xs text-gray-500">
              Gerencie a assinatura, limite de profissionais, e usuários cadastrados para cada salão contratante.
            </p>
          </div>

          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-black hover:bg-gray-800 text-white font-semibold text-xs px-5 py-2.5 rounded-full transition-all shadow-md flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Cadastrar Novo Salão
          </button>
        </div>

        {/* Table Header */}
        <div className="hidden lg:grid grid-cols-12 gap-4 px-6 py-3 bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
          <div className="col-span-3">Salão / Slug</div>
          <div className="col-span-2">Dono / E-mail</div>
          <div className="col-span-2">Plano & Valor</div>
          <div className="col-span-2">Profissionais / Limite</div>
          <div className="col-span-1 text-center">Status</div>
          <div className="col-span-2 text-right">Ações de Conta</div>
        </div>

        {/* Tenant Rows */}
        <div className="divide-y divide-gray-100">
          {tenants.map((t) => {
            const tenantUsersList = users.filter((u) => u.tenantId === t.id);
            const maxAllowed = t.maxBarbers || (t.plan === 'Elite' ? 15 : t.plan === 'Pro' ? 6 : 3);

            return (
              <div
                key={t.id}
                className="grid grid-cols-1 lg:grid-cols-12 gap-4 px-6 py-4 items-center hover:bg-gray-50/80 transition-colors"
              >
                {/* Tenant Info */}
                <div className="col-span-1 lg:col-span-3 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-black text-white font-bold text-sm flex items-center justify-center flex-shrink-0 overflow-hidden border border-gray-200">
                    {t.name.substring(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <span className="text-xs font-extrabold text-gray-900 block">{t.name}</span>
                    <span className="text-[10px] font-mono text-gray-400">/{t.slug} • {tenantUsersList.length} Usuários</span>
                  </div>
                </div>

                {/* Owner */}
                <div className="col-span-1 lg:col-span-2">
                  <span className="text-xs font-semibold text-gray-900 block">{t.ownerName}</span>
                  <span className="text-[10px] text-gray-500 font-mono">{t.ownerEmail}</span>
                </div>

                {/* Plan */}
                <div className="col-span-1 lg:col-span-2">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-gray-100 text-gray-900 border border-gray-200 mb-0.5">
                    Plano {t.plan}
                  </span>
                  <span className="text-xs font-bold text-gray-900 block">
                    R$ {t.monthlyPrice.toFixed(2)}/mês
                  </span>
                </div>

                {/* Barbers limit */}
                <div className="col-span-1 lg:col-span-2">
                  <span className="text-xs font-extrabold text-gray-900 block">
                    {t.barbersCount} / {maxAllowed} Vagas
                  </span>
                  <div className="w-24 bg-gray-200 rounded-full h-1.5 mt-1 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        t.barbersCount >= maxAllowed ? 'bg-rose-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, (t.barbersCount / maxAllowed) * 100)}%` }}
                    ></div>
                  </div>
                </div>

                {/* Status */}
                <div className="col-span-1 lg:col-span-1 text-left lg:text-center">
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                      t.status === 'ATIVO'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-amber-50 text-amber-700 border border-amber-200'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>

                {/* Actions */}
                <div className="col-span-1 lg:col-span-2 flex items-center justify-start lg:justify-end gap-1.5">
                  {/* Account Management & Logins Modal button */}
                  <button
                    onClick={() => setSelectedTenantForAccountMgmt(t)}
                    title="Gerenciar Conta, Limites e Logins"
                    className="p-2 rounded-xl bg-black hover:bg-gray-800 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-xs"
                  >
                    <span className="material-symbols-outlined text-[16px]">manage_accounts</span>
                    <span className="text-[10px]">Gestão de Conta</span>
                  </button>

                  {/* Switch to view this tenant */}
                  <button
                    onClick={() => onSwitchTenant(t.id)}
                    title="Acessar Painel deste Salão"
                    className="p-2 rounded-xl bg-gray-100 text-gray-800 hover:bg-black hover:text-white text-xs font-semibold transition-all flex items-center gap-1"
                  >
                    <span className="material-symbols-outlined text-[16px]">open_in_new</span>
                  </button>

                  {/* Delete */}
                  <button
                    onClick={() => handleDeleteTenant(t.id, t.name)}
                    title="Excluir Salão"
                    className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition-all"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* MODAL: Create New Tenant & Provision Owner Credentials */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 max-w-lg w-full space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block">
                  PROVISIONAR TENANT SAAS
                </span>
                <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2 mt-0.5">
                  <span className="material-symbols-outlined text-gray-900">add_business</span>
                  Cadastrar Novo Salão
                </h2>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleCreateTenant} className="space-y-4">
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  1. Dados do Salão (Tenant)
                </h3>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Nome do Salão *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSalaoName}
                    onChange={(e) => {
                      setNewSalaoName(e.target.value);
                      if (!newSlug) {
                        setNewSlug(e.target.value.toLowerCase().replace(/\s+/g, '-'));
                      }
                    }}
                    placeholder="Ex: Salão Beauty & Style"
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Identificador / Slug
                    </label>
                    <input
                      type="text"
                      value={newSlug}
                      onChange={(e) => setNewSlug(e.target.value)}
                      placeholder="viking-barber"
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-mono text-gray-900 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-gray-700 block mb-1">
                      Plano SaaS
                    </label>
                    <select
                      value={newPlan}
                      onChange={(e) =>
                        handlePlanChangeDefaultLimit(e.target.value as any)
                      }
                      className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-bold text-gray-900 focus:outline-none"
                    >
                      <option value="Básico">Plano Básico (R$ 99/mês)</option>
                      <option value="Pro">Plano Pro (R$ 199/mês)</option>
                      <option value="Elite">Plano Elite (R$ 299/mês)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Limite Máximo de Barbeiros no Plano
                  </label>
                  <input
                    type="number"
                    value={newMaxBarbers}
                    onChange={(e) => setNewMaxBarbers(Number(e.target.value))}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-bold text-gray-900 focus:outline-none"
                  />
                  <span className="text-[10px] text-gray-400 mt-1 block">
                    Básico: 3 barbeiros | Pro: 6 barbeiros | Elite: 15 barbeiros
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-gray-100">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  2. Acesso do Dono / Administrador
                </h3>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Nome do Dono *
                  </label>
                  <input
                    type="text"
                    required
                    value={newOwnerName}
                    onChange={(e) => setNewOwnerName(e.target.value)}
                    placeholder="Ex: Carlos Eduardo"
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    E-mail do Dono (Login Master) *
                  </label>
                  <input
                    type="email"
                    required
                    value={newOwnerEmail}
                    onChange={(e) => setNewOwnerEmail(e.target.value)}
                    placeholder="carlos@salaoviking.com"
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-mono text-gray-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-1">
                    Senha Inicial Provisionada
                  </label>
                  <input
                    type="text"
                    required
                    value={newOwnerPassword}
                    onChange={(e) => setNewOwnerPassword(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs font-mono text-gray-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-3 rounded-full bg-gray-100 text-xs font-semibold text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full bg-black text-white text-xs font-bold hover:bg-gray-800 transition-all shadow-md flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px]">check</span>
                  Criar Salão & Login
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: Comprehensive Account Management, Barber Limits & Logins for Selected Tenant */}
      {selectedTenantForAccountMgmt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 max-w-2xl w-full space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div>
                <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider block">
                  GESTÃO COMPLETA DE CONTA & LOGINS
                </span>
                <h2 className="text-xl font-extrabold text-gray-900 flex items-center gap-2 mt-0.5">
                  <span className="material-symbols-outlined text-black">storefront</span>
                  {selectedTenantForAccountMgmt.name}
                </h2>
              </div>
              <button
                onClick={() => setSelectedTenantForAccountMgmt(null)}
                className="text-gray-400 hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Section 1: Account Plan & Status Controls */}
            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200 space-y-4">
              <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-700 text-[18px]">verified</span>
                1. Status da Assinatura & Limites do Plano
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-bold text-gray-500 block mb-1">
                    Plano Atual
                  </label>
                  <select
                    value={selectedTenantForAccountMgmt.plan}
                    onChange={(e) => {
                      const newP = e.target.value as any;
                      const defaultMax = newP === 'Elite' ? 15 : newP === 'Pro' ? 6 : 3;
                      handleUpdateTenantLimitsAndPlan(
                        selectedTenantForAccountMgmt.id,
                        newP,
                        defaultMax,
                        selectedTenantForAccountMgmt.status
                      );
                    }}
                    className="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs font-bold text-gray-900"
                  >
                    <option value="Básico">Básico (R$ 99/mês)</option>
                    <option value="Pro">Pro (R$ 199/mês)</option>
                    <option value="Elite">Elite (R$ 299/mês)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-500 block mb-1">
                    Limite de Barbeiros
                  </label>
                  <input
                    type="number"
                    value={selectedTenantForAccountMgmt.maxBarbers || 6}
                    onChange={(e) => {
                      const newMax = Number(e.target.value);
                      handleUpdateTenantLimitsAndPlan(
                        selectedTenantForAccountMgmt.id,
                        selectedTenantForAccountMgmt.plan,
                        newMax,
                        selectedTenantForAccountMgmt.status
                      );
                    }}
                    className="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs font-extrabold text-gray-900"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-bold text-gray-500 block mb-1">
                    Status da Conta
                  </label>
                  <select
                    value={selectedTenantForAccountMgmt.status}
                    onChange={(e) => {
                      const newSt = e.target.value as any;
                      handleUpdateTenantLimitsAndPlan(
                        selectedTenantForAccountMgmt.id,
                        selectedTenantForAccountMgmt.plan,
                        selectedTenantForAccountMgmt.maxBarbers || 6,
                        newSt
                      );
                    }}
                    className="w-full bg-white border border-gray-200 rounded-xl p-2.5 text-xs font-bold text-gray-900"
                  >
                    <option value="ATIVO">ATIVO</option>
                    <option value="PAUSADO">PAUSADO</option>
                    <option value="CANCELADO">CANCELADO</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Section 2: Logins & Users List for this Tenant */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-gray-100 pb-2">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider flex items-center gap-2">
                  <span className="material-symbols-outlined text-gray-700 text-[18px]">group</span>
                  2. Logins e Usuários Cadastrados ({users.filter((u) => u.tenantId === selectedTenantForAccountMgmt.id).length})
                </h3>

                <button
                  onClick={() => setShowModalAddUser(true)}
                  className="bg-black text-white hover:bg-gray-800 font-bold text-[11px] px-3.5 py-1.5 rounded-full transition-all flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">add</span>
                  Novo Login
                </button>
              </div>

              {/* Add user subform */}
              {showModalAddUser && (
                <form
                  onSubmit={handleAddUserToTenantInModal}
                  className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 space-y-3 text-xs"
                >
                  <span className="font-bold text-amber-950 block">Novo Login de Usuário:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Nome Completo"
                      value={modalNewUserName}
                      onChange={(e) => setModalNewUserName(e.target.value)}
                      className="bg-white border border-amber-200 rounded-xl p-2 text-xs"
                    />
                    <input
                      type="email"
                      required
                      placeholder="E-mail (Login)"
                      value={modalNewUserEmail}
                      onChange={(e) => setModalNewUserEmail(e.target.value)}
                      className="bg-white border border-amber-200 rounded-xl p-2 text-xs font-mono"
                    />
                    <select
                      value={modalNewUserRole}
                      onChange={(e) => setModalNewUserRole(e.target.value as UserRole)}
                      className="bg-white border border-amber-200 rounded-xl p-2 text-xs font-bold"
                    >
                      <option value="DONO_BARBEARIA">DONO_BARBEARIA</option>
                      <option value="BARBEIRO">BARBEIRO</option>
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Senha Inicial"
                      value={modalNewUserPassword}
                      onChange={(e) => setModalNewUserPassword(e.target.value)}
                      className="bg-white border border-amber-200 rounded-xl p-2 text-xs font-mono"
                    />
                  </div>

                  <div className="flex gap-2 justify-end">
                    <button
                      type="button"
                      onClick={() => setShowModalAddUser(false)}
                      className="px-3 py-1 rounded-full bg-gray-200 text-[11px] font-semibold"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1 rounded-full bg-black text-white text-[11px] font-bold"
                    >
                      Criar Acesso
                    </button>
                  </div>
                </form>
              )}

              {/* Users list */}
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                {users
                  .filter((u) => u.tenantId === selectedTenantForAccountMgmt.id)
                  .map((u) => (
                    <div
                      key={u.id}
                      className="bg-gray-50 p-3 rounded-2xl border border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-gray-900">{u.name}</strong>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                              u.role === 'DONO_BARBEARIA'
                                ? 'bg-black text-white'
                                : 'bg-blue-100 text-blue-900'
                            }`}
                          >
                            {u.role}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-gray-500 mt-0.5">
                          Login: {u.email} | Senha: {u.initialPassword || '••••••••'}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            const newPass = prompt(`Redefinir senha para ${u.email}:`, u.initialPassword || 'SpaceCut2026!Master');
                            if (newPass && setUsers) {
                              setUsers((prev) =>
                                prev.map((usr) =>
                                  usr.id === u.id ? { ...usr, initialPassword: newPass } : usr
                                )
                              );
                              alert('Senha atualizada!');
                            }
                          }}
                          className="px-3 py-1 rounded-xl bg-gray-200 hover:bg-black hover:text-white font-bold text-[10px] transition-all"
                        >
                          Alterar Senha
                        </button>
                        <button
                          onClick={() => {
                            const text = `Credenciais SpaceCut:\nLogin: ${u.email}\nSenha: ${u.initialPassword || 'Pass123!Master'}`;
                            navigator.clipboard?.writeText(text);
                            alert('Credenciais copiadas!');
                          }}
                          className="px-3 py-1 rounded-xl bg-black text-white font-bold text-[10px]"
                        >
                          Copiar
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setSelectedTenantForAccountMgmt(null)}
                className="bg-black text-white font-bold text-xs px-6 py-2.5 rounded-full hover:bg-gray-800 transition-all shadow-md"
              >
                Concluído
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
