'use client';

import React, { useState } from 'react';
import { ServiceItem } from '@/lib/types';

interface ServicosViewProps {
  services: ServiceItem[];
  setServices?: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
}

export default function ServicosView({ services, setServices }: ServicosViewProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('30');
  const [newServiceDesc, setNewServiceDesc] = useState('');

  const handleAddService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName || !newServicePrice || !setServices) return;

    const newItem: ServiceItem = {
      id: `s-${Date.now()}`,
      name: newServiceName,
      category: 'Geral',
      price: parseFloat(newServicePrice),
      durationMin: parseInt(newServiceDuration),
      description: newServiceDesc || 'Serviço profissional SpaceCut',
      active: true,
    };

    setServices((prev) => [...prev, newItem]);
    setShowAddModal(false);
    setNewServiceName('');
    setNewServicePrice('');
    setNewServiceDesc('');
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-white p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto gap-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Catálogo de Serviços</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">Gerencie preços, prazos e descrições dos serviços oferecidos.</p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-black hover:bg-gray-800 text-white font-semibold text-xs px-5 py-2.5 rounded-full transition-all shadow-md flex items-center gap-2"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          Novo Serviço
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {services.map((s) => (
          <div key={s.id} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col gap-3">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50 px-2.5 py-0.5 rounded-full border border-gray-100">
                  {s.category}
                </span>
                <h3 className="font-bold text-base text-gray-900 mt-2">{s.name}</h3>
              </div>
              <span className="text-lg font-extrabold text-gray-900">R$ {s.price}</span>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">{s.description}</p>

            <div className="flex items-center justify-between text-xs text-gray-400 pt-3 border-t border-gray-100 mt-auto">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px] text-gray-900">schedule</span>
                {s.durationMin} minutos
              </span>
              <span className="text-emerald-600 font-bold text-[10px] uppercase">Ativo</span>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 border border-gray-100 max-w-md w-full space-y-4 shadow-xl">
            <h2 className="text-lg font-bold text-gray-900">Cadastrar Novo Serviço</h2>
            <form onSubmit={handleAddService} className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 block mb-1 font-medium">Nome do Serviço</label>
                <input
                  type="text"
                  required
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black"
                  placeholder="Ex: Barba Vaporizadora"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-500 block mb-1 font-medium">Preço (R$)</label>
                  <input
                    type="number"
                    required
                    value={newServicePrice}
                    onChange={(e) => setNewServicePrice(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black"
                    placeholder="80"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 block mb-1 font-medium">Duração (Minutos)</label>
                  <input
                    type="number"
                    required
                    value={newServiceDuration}
                    onChange={(e) => setNewServiceDuration(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-full px-4 py-2 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs text-gray-500 block mb-1 font-medium">Descrição</label>
                <textarea
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black"
                  rows={3}
                ></textarea>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-full bg-gray-100 text-xs font-semibold text-gray-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-black text-white text-xs font-semibold"
                >
                  Salvar Serviço
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
