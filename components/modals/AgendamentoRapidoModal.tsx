'use client';

import React, { useState } from 'react';
import { Appointment, Client, ServiceItem, BarberTeamMember, BlockedPeriod } from '@/lib/types';

interface AgendamentoRapidoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveAppointment: (appointment: Appointment) => void;
  clients?: Client[];
  services?: ServiceItem[];
  barbers?: BarberTeamMember[];
  blockedPeriods?: BlockedPeriod[];
}

export default function AgendamentoRapidoModal({
  isOpen,
  onClose,
  onSaveAppointment,
  clients = [],
  services = [],
  barbers = [],
  blockedPeriods = [],
}: AgendamentoRapidoModalProps) {
  const [clientNameInput, setClientNameInput] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string>('');
  const [selectedServiceName, setSelectedServiceName] = useState('Corte Clássico');
  const [selectedPrice, setSelectedPrice] = useState(70);
  const [selectedBarber, setSelectedBarber] = useState('Marcos Andrade');
  const [isImmediate, setIsImmediate] = useState(true); // Immediate walk-in vs Next in line
  const [clientPhone, setClientPhone] = useState('');

  if (!isOpen) return null;

  const handleSelectClient = (cId: string) => {
    const c = clients.find((item) => item.id === cId);
    if (c) {
      setSelectedClientId(c.id);
      setClientNameInput(c.name);
      setClientPhone(c.phone);
    }
  };

  const handleSelectService = (sName: string) => {
    setSelectedServiceName(sName);
    const s = services.find((srv) => srv.name === sName);
    if (s) {
      setSelectedPrice(s.price);
    } else {
      if (sName.includes('Corte')) setSelectedPrice(70);
      else if (sName.includes('Barba')) setSelectedPrice(50);
      else setSelectedPrice(100);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Check if today (2026-08-07) is in a blocked period for selectedBarber or ALL
    const todayStr = '2026-08-07';
    const activeBlock = blockedPeriods.find((bp) => {
      if (!bp.active) return false;
      const inRange = todayStr >= bp.startDate && todayStr <= bp.endDate;
      if (!inRange) return false;
      return bp.scope === 'ALL' || bp.scope === selectedBarber;
    });

    if (activeBlock) {
      alert(
        `⛔ ATENÇÃO: Não é possível realizar encaixes nesta data pois o salão/barbeiro está bloqueado por "${activeBlock.title}".\n\nMotivo: ${activeBlock.reason}`
      );
      return;
    }

    const finalName = clientNameInput.trim() || 'Cliente Sem Hora Marcada';

    const nowTime = new Date().toLocaleTimeString('pt-BR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const newAppointment: Appointment = {
      id: `ap-quick-${Date.now()}`,
      clientId: selectedClientId || `c-${Date.now()}`,
      clientName: finalName,
      barberName: selectedBarber,
      serviceName: `${selectedServiceName} (Encaixe Rápido)`,
      time: `⚡ Encaixe ${nowTime}`,
      date: '2026-08-07',
      durationMin: 30,
      price: selectedPrice,
      status: isImmediate ? 'em_andamento' : 'confirmado',
    };

    onSaveAppointment(newAppointment);

    // Reset Form
    setClientNameInput('');
    setSelectedClientId('');
    setClientPhone('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-gray-100 dark:border-slate-800 max-w-lg w-full space-y-6 shadow-2xl relative">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-4">
          <div>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider inline-flex items-center gap-1 mb-1">
              <span className="material-symbols-outlined text-[12px]">bolt</span>
              Sem Hora Marcada / Encaixe
            </span>
            <h2 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="material-symbols-outlined text-amber-500">flash_on</span>
              Agendamento Rápido de Salão
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Client Selection or Fast Input */}
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider block">
              1. Nome do Cliente
            </label>

            {clients.length > 0 && (
              <select
                onChange={(e) => handleSelectClient(e.target.value)}
                value={selectedClientId}
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-2.5 text-xs text-gray-900 dark:text-white focus:outline-none mb-1"
              >
                <option value="">-- Selecionar Cliente da Base (Opcional) --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            )}

            <input
              type="text"
              required
              value={clientNameInput}
              onChange={(e) => {
                setClientNameInput(e.target.value);
                if (selectedClientId) setSelectedClientId('');
              }}
              placeholder="Digite o nome do cliente walk-in..."
              className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white transition-all"
            />
          </div>

          {/* Service & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider block mb-1">
                2. Serviço
              </label>
              <select
                value={selectedServiceName}
                onChange={(e) => handleSelectService(e.target.value)}
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none"
              >
                <option value="Corte Clássico">Corte Clássico (R$ 70)</option>
                <option value="Barba Terapia">Barba Terapia (R$ 50)</option>
                <option value="Combo Corte + Barba">Combo Corte + Barba (R$ 100)</option>
                <option value="Visagismo & Pigmentação">Visagismo & Pigmentação (R$ 130)</option>
                <option value="Sobrancelha">Sobrancelha (R$ 30)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider block mb-1">
                Valor Cobrado (R$)
              </label>
              <input
                type="number"
                value={selectedPrice}
                onChange={(e) => setSelectedPrice(Number(e.target.value))}
                className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-xs font-bold text-gray-900 dark:text-white focus:outline-none"
              />
            </div>
          </div>

          {/* Barber Assignment */}
          <div>
            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider block mb-1">
              3. Profissional Atendente
            </label>
            <select
              value={selectedBarber}
              onChange={(e) => setSelectedBarber(e.target.value)}
              className="w-full bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-2xl p-3 text-xs font-semibold text-gray-900 dark:text-white focus:outline-none"
            >
              <option value="Marcos Andrade">Marcos Andrade (Disponível)</option>
              <option value="Lucas Silva">Lucas Silva (Livre)</option>
              <option value="Mestre Barbeiro">Mestre Barbeiro</option>
              {barbers.map((b) => (
                <option key={b.id} value={b.name}>
                  {b.name} ({b.specialty})
                </option>
              ))}
            </select>
          </div>

          {/* Status Mode */}
          <div className="bg-gray-50 dark:bg-slate-800/80 p-3.5 rounded-2xl border border-gray-200 dark:border-slate-700 space-y-2">
            <span className="text-[11px] font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider block">
              4. Status do Encaixe
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setIsImmediate(true)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  isImmediate
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-slate-600'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">play_circle</span>
                Em Atendimento Já
              </button>
              <button
                type="button"
                onClick={() => setIsImmediate(false)}
                className={`py-2 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  !isImmediate
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'bg-white dark:bg-slate-700 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-slate-600'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">hourglass_top</span>
                Próximo da Fila
              </button>
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-3 flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3.5 rounded-2xl border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 text-xs font-bold hover:bg-gray-100 dark:hover:bg-slate-800 transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="flex-1 py-3.5 rounded-2xl bg-black hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-gray-200 text-white text-xs font-extrabold transition-all shadow-lg flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">bolt</span>
              Confirmar Encaixe
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
