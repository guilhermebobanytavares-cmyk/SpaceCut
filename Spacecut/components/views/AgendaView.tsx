'use client';

import React, { useState } from 'react';
import { Appointment, Client, ServiceItem, BlockedPeriod } from '@/lib/types';
import { Store } from '@/lib/store';

interface AgendaViewProps {
  appointments: Appointment[];
  setAppointments?: React.Dispatch<React.SetStateAction<Appointment[]>>;
  clients?: Client[];
  services?: ServiceItem[];
  onOpenBookingModal?: () => void;
  onOpenQuickBooking?: () => void;
  onSelectClient?: (clientId: string) => void;
  currentUserRole?: 'SUPER_ADMIN' | 'DONO_BARBEARIA' | 'BARBEIRO';
  currentBarberName?: string;
  blockedPeriods?: BlockedPeriod[];
}

export default function AgendaView({
  appointments,
  setAppointments,
  clients,
  services,
  onOpenBookingModal,
  onOpenQuickBooking,
  onSelectClient,
  currentUserRole = 'DONO_BARBEARIA',
  currentBarberName = 'Marcos Andrade',
  blockedPeriods = [],
}: AgendaViewProps) {
  const isBarber = currentUserRole === 'BARBEIRO';
  const [selectedBarber, setSelectedBarber] = useState(isBarber ? currentBarberName : 'Todos');
  const [selectedDate, setSelectedDate] = useState('2026-08-07');
  const [originFilter, setOriginFilter] = useState<'TODOS' | 'ONLINE' | 'BALCAO' | 'ADMIN'>('TODOS');

  // Selected appointment modal state
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);

  // Check if selected date is within any active blocked period
  const activeBlocks = blockedPeriods.filter((bp) => {
    if (!bp.active) return false;
    const isDateInRange = selectedDate >= bp.startDate && selectedDate <= bp.endDate;
    if (!isDateInRange) return false;
    if (bp.scope === 'ALL') return true;
    if (selectedBarber !== 'Todos' && bp.scope === selectedBarber) return true;
    if (isBarber && bp.scope === currentBarberName) return true;
    return false;
  });

  const isCurrentScheduleBlocked = activeBlocks.length > 0;
  const currentBlockInfo = activeBlocks[0];

  const filteredAppointments = appointments.filter((ap) => {
    // Role check
    if (isBarber) {
      if (!ap.barberName.toLowerCase().includes(currentBarberName.toLowerCase()) && ap.barberName !== 'Marcos Andrade') {
        return false;
      }
    } else if (selectedBarber !== 'Todos' && ap.barberName !== selectedBarber) {
      return false;
    }

    // Origin filter
    if (originFilter === 'ONLINE') return ap.origem === 'ONLINE';
    if (originFilter === 'BALCAO') return ap.origem === 'BALCAO';
    if (originFilter === 'ADMIN') return ap.origem === 'ADMIN' || !ap.origem;

    return true;
  });

  const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00'];

  const handleUpdateStatus = (appId: string, newStatus: 'confirmado' | 'concluido' | 'cancelado' | 'em_andamento') => {
    const updated = appointments.map((ap) => (ap.id === appId ? { ...ap, status: newStatus } : ap));
    Store.saveAppointments(updated);
    if (setAppointments) setAppointments(updated);
    if (activeAppointment && activeAppointment.id === appId) {
      setActiveAppointment({ ...activeAppointment, status: newStatus });
    }
  };

  const handleAttemptBookingInBlockedDate = () => {
    if (currentBlockInfo) {
      alert(
        `⛔ ATENÇÃO: A agenda está bloqueada nesta data devido a "${currentBlockInfo.title}".\n\nMotivo: ${currentBlockInfo.reason}\nPeríodo: ${currentBlockInfo.startDate} até ${currentBlockInfo.endDate}.\n\nPara liberar agendamentos, edite ou desative o período na aba de Configurações.`
      );
    }
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-white dark:bg-slate-950 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto gap-8 transition-colors">
      {/* Barber Restricted View Notice */}
      {isBarber && (
        <div className="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-2xl p-4 flex items-center gap-3 text-blue-900 dark:text-blue-300 text-xs">
          <span className="material-symbols-outlined text-blue-600 dark:text-blue-400">badge</span>
          <div>
            <strong className="font-bold">Acesso de Profissional ({currentBarberName}):</strong> Exibindo exclusivamente os seus atendimentos e clientes agendados.
          </div>
        </div>
      )}

      {/* Header & Date / Filter Selector */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Agenda de Atendimentos</h1>
          <div className="flex items-center gap-2 mt-1">
            <span className="material-symbols-outlined text-gray-400 text-[18px]">calendar_today</span>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-gray-50 dark:bg-slate-800 text-xs font-bold text-gray-900 dark:text-white px-3 py-1 rounded-lg border border-gray-200 dark:border-slate-700 focus:outline-none cursor-pointer"
            />
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium hidden sm:inline">
              (Selecione a data para consultar o calendário)
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto flex-wrap sm:flex-nowrap">
          {/* Barber Filter Dropdown (Hidden for Barbeiro role) */}
          {!isBarber && (
            <select
              value={selectedBarber}
              onChange={(e) => setSelectedBarber(e.target.value)}
              className="bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white text-xs font-semibold px-4 py-2.5 rounded-full border border-gray-200 dark:border-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="Todos">Todos os Profissionais</option>
              <option value="Mestre Barbeiro">Mestre Barbeiro</option>
              <option value="Marcos Andrade">Marcos Andrade</option>
              <option value="Lucas Silva">Lucas Silva</option>
            </select>
          )}

          {onOpenQuickBooking && (
            <button
              onClick={() => {
                if (isCurrentScheduleBlocked) {
                  handleAttemptBookingInBlockedDate();
                } else {
                  onOpenQuickBooking();
                }
              }}
              className={`font-extrabold text-xs px-4 py-2.5 rounded-full transition-all shadow-md flex items-center justify-center gap-1.5 ${
                isCurrentScheduleBlocked
                  ? 'bg-gray-200 dark:bg-slate-800 text-gray-500 dark:text-gray-400 cursor-not-allowed opacity-75'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">bolt</span>
              Encaixe Rápido
            </button>
          )}

          {onOpenBookingModal && (
            <button
              onClick={() => {
                if (isCurrentScheduleBlocked) {
                  handleAttemptBookingInBlockedDate();
                } else {
                  onOpenBookingModal();
                }
              }}
              className={`font-semibold text-xs px-5 py-2.5 rounded-full transition-all shadow-md flex items-center justify-center gap-2 ${
                isCurrentScheduleBlocked
                  ? 'bg-gray-300 dark:bg-slate-800 text-gray-600 dark:text-gray-400 cursor-not-allowed'
                  : 'bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200'
              }`}
            >
              <span className="material-symbols-outlined text-[18px]">{isCurrentScheduleBlocked ? 'lock' : 'add'}</span>
              {isCurrentScheduleBlocked ? 'Agenda Bloqueada' : 'Agendar Horário'}
            </button>
          )}
        </div>
      </div>

      {/* Origin Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-100 dark:border-slate-800 pb-3 overflow-x-auto">
        <span className="text-xs font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider mr-2 shrink-0">
          Origem do Agendamento:
        </span>
        {[
          { id: 'TODOS', label: 'Todos os Canais' },
          { id: 'ONLINE', label: '🌐 Online (Portal Público)' },
          { id: 'BALCAO', label: '💈 Balcão' },
          { id: 'ADMIN', label: '👤 Admin' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setOriginFilter(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
              originFilter === tab.id
                ? 'bg-black dark:bg-white text-white dark:text-black shadow-sm'
                : 'bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-slate-700'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* PROMINENT BANNER FOR BLOCKED PERIOD / VACATION */}
      {isCurrentScheduleBlocked && currentBlockInfo && (
        <div className="bg-amber-500/10 border-2 border-amber-500 rounded-3xl p-5 sm:p-6 text-amber-950 dark:text-amber-200 space-y-3 shadow-lg relative overflow-hidden">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-amber-500 text-slate-950 rounded-2xl shrink-0 shadow-md">
              <span className="material-symbols-outlined text-[28px]">event_busy</span>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-3 py-0.5 bg-amber-500 text-slate-950 font-extrabold text-[10px] uppercase rounded-full">
                  Lembrete de Agenda Bloqueada
                </span>
                <span className="text-xs font-mono font-bold text-amber-800 dark:text-amber-300">
                  ({currentBlockInfo.startDate} até {currentBlockInfo.endDate})
                </span>
              </div>

              <h2 className="text-lg sm:text-xl font-extrabold text-amber-900 dark:text-amber-100">
                🔒 {currentBlockInfo.title}
              </h2>

              <p className="text-xs sm:text-sm text-amber-800 dark:text-amber-300">
                {currentBlockInfo.reason}
              </p>

              <p className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold pt-1 flex items-center gap-1">
                <span className="material-symbols-outlined text-[16px]">info</span>
                Os horários livres foram bloqueados automaticamente para evitar agendamentos nesta data ({currentBlockInfo.scope === 'ALL' ? 'Todo o Salão' : `Profissional: ${currentBlockInfo.scope}`}).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Calendar Grid */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-gray-100 dark:border-slate-800">
          <span className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-400">
            Grade Horária para {selectedDate}
          </span>
          <span className="text-xs text-gray-900 dark:text-white font-bold">
            {isCurrentScheduleBlocked ? '0 Vagas Disponíveis (Bloqueado)' : `${filteredAppointments.length} agendamentos na visão`}
          </span>
        </div>

        <div className="space-y-3">
          {timeSlots.map((slot) => {
            const booked = filteredAppointments.find((ap) => ap.time === slot);

            return (
              <div
                key={slot}
                className={`p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border transition-all ${
                  isCurrentScheduleBlocked && !booked
                    ? 'bg-amber-50/30 dark:bg-amber-950/10 border-amber-200/60 dark:border-amber-900/30'
                    : booked
                    ? 'bg-gray-50 dark:bg-slate-800/80 border-gray-200 dark:border-slate-700 shadow-2xs'
                    : 'bg-white dark:bg-slate-900 border-gray-100 dark:border-slate-800 hover:border-gray-200 dark:hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-16 text-center font-bold text-xs py-2 rounded-xl ${
                    isCurrentScheduleBlocked && !booked
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-black dark:bg-white text-white dark:text-black'
                  }`}>
                    {slot}
                  </div>

                  {booked ? (
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3
                          onClick={() => setActiveAppointment(booked)}
                          className="font-bold text-sm text-gray-900 dark:text-white hover:underline cursor-pointer transition-colors"
                        >
                          {booked.clientName}
                        </h3>

                        {/* Origin Badge */}
                        {booked.origem === 'ONLINE' ? (
                          <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-600 dark:text-blue-300 text-[9px] font-extrabold uppercase border border-blue-500/30">
                            ONLINE
                          </span>
                        ) : booked.origem === 'BALCAO' ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 text-[9px] font-extrabold uppercase border border-amber-500/30">
                            BALCÃO
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 text-[9px] font-extrabold uppercase">
                            ADMIN
                          </span>
                        )}

                        {/* Status Badge */}
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                            booked.status === 'concluido'
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300'
                              : booked.status === 'cancelado'
                              ? 'bg-rose-100 dark:bg-rose-950/60 text-rose-800 dark:text-rose-300'
                              : 'bg-gray-200 dark:bg-slate-700 text-gray-700 dark:text-gray-300'
                          }`}
                        >
                          {booked.status}
                        </span>
                      </div>

                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                        {booked.serviceName} • {booked.barberName} {booked.clientPhone ? `(${booked.clientPhone})` : ''}
                      </p>
                    </div>
                  ) : isCurrentScheduleBlocked ? (
                    <div>
                      <div className="flex items-center gap-1.5 text-amber-800 dark:text-amber-400 text-xs font-bold">
                        <span className="material-symbols-outlined text-[16px]">lock</span>
                        <span>HORÁRIO BLOQUEADO (Férias / Fechado)</span>
                      </div>
                      <p className="text-[11px] text-amber-700/80 dark:text-amber-400/80">
                        {currentBlockInfo?.title} — Não aceita agendamentos.
                      </p>
                    </div>
                  ) : (
                    <span className="text-xs text-gray-400 dark:text-gray-400 font-medium italic">Horário livre na agenda</span>
                  )}
                </div>

                <div>
                  {booked ? (
                    <div className="flex items-center gap-3">
                      <span className="font-extrabold text-sm text-gray-900 dark:text-white">R$ {booked.price}</span>
                      <button
                        onClick={() => setActiveAppointment(booked)}
                        className="px-3 py-1.5 rounded-full bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-900 dark:text-white text-[11px] font-bold transition-all"
                      >
                        Gerenciar
                      </button>
                    </div>
                  ) : isCurrentScheduleBlocked ? (
                    <button
                      onClick={handleAttemptBookingInBlockedDate}
                      className="text-xs font-bold text-amber-700 dark:text-amber-400 hover:underline flex items-center gap-1 bg-amber-100 dark:bg-amber-950/60 px-3 py-1.5 rounded-full"
                    >
                      <span className="material-symbols-outlined text-[15px]">lock</span> Bloqueado
                    </button>
                  ) : (
                    onOpenBookingModal && (
                      <button
                        onClick={onOpenBookingModal}
                        className="text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white flex items-center gap-1"
                      >
                        <span className="material-symbols-outlined text-[16px]">add_circle</span> Agendar
                      </button>
                    )
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Appointment Details & Actions Modal */}
      {activeAppointment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-amber-400">event</span>
                <h3 className="font-bold text-base text-gray-900 dark:text-white">Detalhes do Agendamento</h3>
              </div>
              <button
                onClick={() => setActiveAppointment(null)}
                className="w-8 h-8 rounded-full bg-gray-100 dark:bg-slate-800 text-gray-500 hover:text-gray-900 dark:hover:text-white flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-slate-800">
                <span className="text-gray-500">Cliente:</span>
                <span className="font-bold text-gray-900 dark:text-white">{activeAppointment.clientName}</span>
              </div>
              {activeAppointment.clientPhone && (
                <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-slate-800">
                  <span className="text-gray-500">Telefone / WhatsApp:</span>
                  <span className="font-bold font-mono text-gray-900 dark:text-white">{activeAppointment.clientPhone}</span>
                </div>
              )}
              <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-slate-800">
                <span className="text-gray-500">Serviço:</span>
                <span className="font-bold text-amber-500">{activeAppointment.serviceName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-slate-800">
                <span className="text-gray-500">Profissional:</span>
                <span className="font-bold text-gray-900 dark:text-white">{activeAppointment.barberName}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-slate-800">
                <span className="text-gray-500">Data e Horário:</span>
                <span className="font-mono font-bold text-gray-900 dark:text-white">
                  {activeAppointment.date} às {activeAppointment.time}
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-slate-800">
                <span className="text-gray-500">Valor:</span>
                <span className="font-extrabold text-sm text-gray-900 dark:text-white">
                  R$ {activeAppointment.price},00
                </span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-100 dark:border-slate-800">
                <span className="text-gray-500">Origem:</span>
                <span className="font-extrabold px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-500 text-[10px] uppercase">
                  {activeAppointment.origem || 'ADMIN'}
                </span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-gray-500">Status Atual:</span>
                <span className="font-extrabold text-xs uppercase text-emerald-500">
                  {activeAppointment.status}
                </span>
              </div>
            </div>

            {/* Quick Status Action Buttons */}
            <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
              <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">
                Alterar Status do Atendimento
              </label>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleUpdateStatus(activeAppointment.id, 'confirmado')}
                  className="py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 font-bold text-xs hover:bg-blue-100 transition-all flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">check</span>
                  Confirmar
                </button>

                <button
                  onClick={() => handleUpdateStatus(activeAppointment.id, 'concluido')}
                  className="py-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 font-bold text-xs hover:bg-emerald-100 transition-all flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">task_alt</span>
                  Concluir
                </button>

                <button
                  onClick={() => handleUpdateStatus(activeAppointment.id, 'em_andamento')}
                  className="py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-300 font-bold text-xs hover:bg-amber-100 transition-all flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">schedule</span>
                  Em Atendimento
                </button>

                <button
                  onClick={() => handleUpdateStatus(activeAppointment.id, 'cancelado')}
                  className="py-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 font-bold text-xs hover:bg-rose-100 transition-all flex items-center justify-center gap-1"
                >
                  <span className="material-symbols-outlined text-[16px]">cancel</span>
                  Cancelar
                </button>
              </div>
            </div>

            <button
              onClick={() => setActiveAppointment(null)}
              className="w-full py-3 rounded-xl bg-gray-900 dark:bg-slate-800 text-white font-bold text-xs hover:bg-gray-800 transition-all"
            >
              Fechar Detalhes
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
