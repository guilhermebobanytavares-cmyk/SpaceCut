'use client';

import React, { useState } from 'react';
import { Client } from '@/lib/types';

interface ClientesViewProps {
  clients: Client[];
  setClients?: React.Dispatch<React.SetStateAction<Client[]>>;
  onSelectClient: (clientId: string) => void;
  onOpenNewClientModal: () => void;
  onOpenImportModal?: () => void;
}

export default function ClientesView({
  clients,
  onSelectClient,
  onOpenNewClientModal,
  onOpenImportModal,
}: ClientesViewProps) {
  const [activeFilter, setActiveFilter] = useState<'todos' | 'ativos' | 'em_risco' | 'vips' | 'novos'>('todos');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredClients = clients.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm);

    if (!matchesSearch) return false;

    if (activeFilter === 'ativos') return c.status === 'ativo';
    if (activeFilter === 'em_risco') return c.status === 'em_risco';
    if (activeFilter === 'vips') return c.isVip;
    if (activeFilter === 'novos') return c.status === 'novo';
    return true;
  });

  return (
    <div className="flex flex-col w-full min-h-screen bg-white">
      {/* Header Area */}
      <div className="px-4 sm:px-8 py-6 bg-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gray-100">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Gestão de Clientes</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Monitore e engaje sua base de clientes.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {onOpenImportModal && (
            <button
              onClick={onOpenImportModal}
              className="flex-1 sm:flex-initial bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold text-xs px-4 py-2.5 rounded-full transition-colors flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">upload</span>
              Importar
            </button>
          )}
          <button
            onClick={onOpenNewClientModal}
            className="flex-1 sm:flex-initial bg-black hover:bg-gray-800 text-white font-semibold text-xs px-5 py-2.5 rounded-full transition-all shadow-md flex items-center justify-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">person_add</span>
            Novo Cliente
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="px-4 sm:px-8 py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl p-5 flex flex-col gap-2 border border-gray-100 shadow-xs">
          <div className="flex items-center gap-2 text-gray-400">
            <span className="material-symbols-outlined text-[20px] text-gray-900">group</span>
            <span className="text-[10px] font-bold uppercase tracking-wider">Total de Clientes</span>
          </div>
          <div className="flex items-end gap-2 mt-1">
            <span className="text-3xl font-extrabold text-gray-900">{clients.length}</span>
            <span className="text-xs font-bold text-emerald-600 mb-1 flex items-center">
              <span className="material-symbols-outlined text-[14px]">arrow_upward</span> 12%
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 flex flex-col gap-2 border border-gray-100 shadow-xs">
          <div className="flex items-center gap-2 text-gray-400">
            <span className="material-symbols-outlined text-[20px] text-gray-900">how_to_reg</span>
            <span className="text-[10px] font-bold uppercase tracking-wider">Ativos (30 dias)</span>
          </div>
          <div className="flex items-end gap-2 mt-1">
            <span className="text-3xl font-extrabold text-gray-900">892</span>
            <span className="text-xs text-gray-500 mb-1">71% da base</span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 flex flex-col gap-2 border border-gray-100 shadow-xs">
          <div className="flex items-center gap-2 text-gray-400">
            <span className="material-symbols-outlined text-[20px] text-amber-600">warning</span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700">Em Risco (&gt;45 dias)</span>
          </div>
          <div className="flex items-end gap-2 mt-1">
            <span className="text-3xl font-extrabold text-gray-900">156</span>
            <span className="text-xs font-bold text-amber-600 mb-1 flex items-center">
              <span className="material-symbols-outlined text-[14px]">arrow_upward</span> 4%
            </span>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 flex flex-col gap-2 border border-gray-100 shadow-xs">
          <div className="flex items-center gap-2 text-gray-400">
            <span className="material-symbols-outlined text-[20px] text-gray-900">account_balance_wallet</span>
            <span className="text-[10px] font-bold uppercase tracking-wider">Ticket Médio (LTV)</span>
          </div>
          <div className="flex items-end gap-2 mt-1">
            <span className="text-3xl font-extrabold text-gray-900">R$ 840</span>
            <span className="text-xs font-bold text-emerald-600 mb-1 flex items-center">
              <span className="material-symbols-outlined text-[14px]">arrow_upward</span> R$ 45
            </span>
          </div>
        </div>
      </div>

      {/* Filters & Table Section */}
      <div className="px-4 sm:px-8 pb-12 flex-1">
        <div className="bg-white rounded-3xl flex flex-col shadow-xs border border-gray-100 overflow-hidden">
          {/* Filters Bar */}
          <div className="p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 bg-gray-50/50">
            <div className="flex flex-wrap items-center gap-2">
              {[
                { id: 'todos', label: `Todos (${clients.length})` },
                { id: 'ativos', label: 'Ativos' },
                { id: 'em_risco', label: 'Em Risco' },
                { id: 'vips', label: 'VIPs' },
                { id: 'novos', label: 'Novos' },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setActiveFilter(f.id as any)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    activeFilter === f.id
                      ? 'bg-black text-white shadow-xs'
                      : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* Filter Search */}
            <div className="relative group w-full sm:w-64">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors text-[18px]">
                search
              </span>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar cliente..."
                className="w-full bg-white border border-gray-200 rounded-full py-1.5 pl-9 pr-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black transition-all placeholder:text-gray-400"
              />
            </div>
          </div>

          {/* Table Header (Desktop) */}
          <div className="hidden md:grid grid-cols-12 gap-3 px-6 py-3 bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider items-center border-b border-gray-100">
            <div className="col-span-4">Cliente</div>
            <div className="col-span-3">Última Visita</div>
            <div className="col-span-2">Cortes</div>
            <div className="col-span-2 text-right">Gasto Total</div>
            <div className="col-span-1 text-center">Ação</div>
          </div>

          {/* List Body */}
          <div className="flex flex-col divide-y divide-gray-100">
            {filteredClients.map((client) => (
              <div
                key={client.id}
                onClick={() => onSelectClient(client.id)}
                className="grid grid-cols-1 md:grid-cols-12 gap-3 px-4 sm:px-6 py-4 items-center hover:bg-gray-50/80 transition-colors cursor-pointer group"
              >
                {/* Client Name & Avatar */}
                <div className="col-span-1 md:col-span-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gray-100 overflow-hidden flex-shrink-0 flex items-center justify-center font-bold text-gray-800 border border-gray-200 text-xs">
                    {client.avatar ? (
                      <img src={client.avatar} alt={client.name} className="w-full h-full object-cover" />
                    ) : (
                      <span>{client.name.substring(0, 2).toUpperCase()}</span>
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-bold text-xs sm:text-sm text-gray-900 truncate group-hover:text-black transition-colors">
                      {client.name}
                    </span>
                    <span className="text-[11px] text-gray-400 truncate">{client.email || client.phone}</span>
                  </div>
                </div>

                {/* Last Visit */}
                <div className="hidden md:flex col-span-3 flex-col">
                  <span className="text-xs text-gray-900 font-medium">{client.lastVisit}</span>
                  <span className="text-[11px] text-gray-400">{client.lastService}</span>
                </div>

                {/* Cuts */}
                <div className="hidden md:flex col-span-2 items-center gap-1.5 text-gray-600 text-xs font-semibold">
                  <span>{client.cutsCount} cortes</span>
                </div>

                {/* Total Spend */}
                <div className="hidden md:flex col-span-2 flex-col items-end">
                  <span className="font-bold text-xs text-gray-900">
                    R$ {client.totalSpend ? client.totalSpend.toLocaleString('pt-BR') : 0}
                  </span>
                  {client.isVip && (
                    <span className="text-[9px] font-bold text-gray-900 bg-gray-100 px-2 py-0.5 rounded-full uppercase tracking-wider">VIP</span>
                  )}
                </div>

                {/* Action */}
                <div className="col-span-1 flex justify-start md:justify-center">
                  <span className="text-xs font-semibold text-black hover:underline flex items-center gap-1">
                    Ver <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
