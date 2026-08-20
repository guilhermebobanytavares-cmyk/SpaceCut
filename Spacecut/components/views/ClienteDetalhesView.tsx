'use client';

import React from 'react';
import { Client } from '@/lib/types';

interface ClienteDetalhesViewProps {
  client: Client;
  setClients?: React.Dispatch<React.SetStateAction<Client[]>>;
  onBack: () => void;
  aiTone?: string;
}

export default function ClienteDetalhesView({
  client,
  onBack,
}: ClienteDetalhesViewProps) {
  return (
    <div className="flex flex-col w-full min-h-screen bg-white p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto gap-6">
      {/* Back Button & Breadcrumb */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-gray-600 hover:text-black transition-colors bg-gray-50 px-4 py-2 rounded-full border border-gray-200"
        >
          <span className="material-symbols-outlined text-[18px]">chevron_left</span>
          Voltar para a Lista
        </button>

        <span className="text-xs text-gray-400 font-medium hidden sm:block">
          Clientes / <span className="text-gray-900 font-bold">{client.name}</span>
        </span>
      </div>

      {/* Main Profile Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 shadow-xs relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-black text-white flex items-center justify-center font-bold text-2xl shadow-md overflow-hidden">
                {client.avatar ? (
                  <img src={client.avatar} alt={client.name} className="w-full h-full object-cover" />
                ) : (
                  client.name.substring(0, 2).toUpperCase()
                )}
              </div>
              {client.isVip && (
                <span className="absolute -bottom-1 -right-1 bg-amber-100 text-amber-900 text-[9px] uppercase font-bold px-2.5 py-0.5 rounded-full border border-amber-200 shadow-xs">
                  VIP
                </span>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-3 flex-wrap">
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{client.name}</h1>
              </div>

              <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap mt-1">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-gray-900">call</span>
                  {client.phone}
                </span>
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[16px] text-gray-900">mail</span>
                  {client.email}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <button
              onClick={() => alert('Mensagem enviada no WhatsApp!')}
              className="flex-1 lg:flex-initial bg-black hover:bg-gray-800 text-white font-semibold text-xs px-6 py-3 rounded-full transition-all shadow-md flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              WhatsApp
            </button>
          </div>
        </div>
      </div>

      {/* Main Grid: Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col gap-4">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-900">history</span>
            Histórico & Atendimento
          </h2>
          <div className="p-4 rounded-2xl bg-gray-50 border border-gray-100 space-y-2 text-xs text-gray-700">
            <div className="flex justify-between">
              <span className="text-gray-400 uppercase font-bold text-[10px]">Última Visita</span>
              <span className="font-semibold text-gray-900">{client.lastVisit}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 uppercase font-bold text-[10px]">Último Serviço</span>
              <span className="font-semibold text-gray-900">{client.lastService}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 uppercase font-bold text-[10px]">Barbeiro Preferido</span>
              <span className="font-semibold text-gray-900">{client.preferredBarber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400 uppercase font-bold text-[10px]">Gasto Total (LTV)</span>
              <span className="font-bold text-gray-900">R$ {client.totalSpend}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-xs flex flex-col gap-4">
          <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-900">auto_awesome</span>
            Perfil de IA & Retenção
          </h2>
          <p className="text-xs text-gray-600 bg-gray-50 p-4 rounded-2xl border border-gray-100 leading-relaxed">
            {client.aiSuggestedAction || 'Sem sugestões ativas.'}
          </p>
        </div>
      </div>
    </div>
  );
}
