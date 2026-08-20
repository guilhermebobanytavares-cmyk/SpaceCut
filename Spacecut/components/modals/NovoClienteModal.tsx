'use client';

import React, { useState } from 'react';
import { Client } from '@/lib/types';

interface NovoClienteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveClient: (client: Client) => void;
}

export default function NovoClienteModal({
  isOpen,
  onClose,
  onSaveClient,
}: NovoClienteModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;

    const newClient: Client = {
      id: `c-${Date.now()}`,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim() || `${name.toLowerCase().replace(/\s+/g, '')}@gmail.com`,
      avatar: '',
      isVip: false,
      status: 'novo',
      lastVisit: 'Hoje',
      lastService: 'Corte Clássico',
      frequency: 'Primeira visita',
      totalSpend: 0,
      cutsCount: 1,
      daysToReturn: 15,
      birthday: '',
      birthdayDaysAway: 0,
      tags: ['Novo Cliente'],
      favoriteStyle: 'Corte Clássico',
      drinkPreference: 'Água com Gás',
      preferredBarber: 'Mestre Barbeiro',
      aiChurnRisk: 'baixo',
      aiSuggestedAction: 'Sugerir retorno em 15 dias',
      aiWhatsappDraft: 'Olá, bem-vindo!',
      technicalNotes: [],
      visitHistory: [],
    };

    onSaveClient(newClient);
    setName('');
    setPhone('');
    setEmail('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 max-w-md w-full space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-gray-100 pb-4">
          <h2 className="text-xl font-bold text-gray-900">Novo Cliente</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-900 transition-colors">
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Nome Completo
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Carlos Eduardo"
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              Telefone / WhatsApp
            </label>
            <input
              type="text"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="(11) 98888-7777"
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-gray-500 uppercase tracking-wider block mb-1">
              E-mail (Opcional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="carlos@exemplo.com"
              className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-black focus:bg-white transition-all"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 rounded-full bg-gray-100 text-xs font-semibold text-gray-700 hover:bg-gray-200 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3 rounded-full bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-all shadow-md"
            >
              Cadastrar Cliente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
