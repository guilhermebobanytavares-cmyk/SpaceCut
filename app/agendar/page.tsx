'use client';

import React, { useState, useEffect } from 'react';
import {
  ServiceItem,
  BarberTeamMember,
  Appointment,
  OnlineBookingConfig,
  BlockedPeriod,
  Tenant,
  UserAccount,
} from '@/lib/types';
import { Store, DEFAULT_ONLINE_CONFIG } from '@/lib/store';
import {
  getAvailableSlots,
  validateBookingAvailability,
  AvailableSlot,
} from '@/lib/availability';

export default function PublicBookingPage({
  params,
}: {
  params?: Promise<{ slug?: string }>;
}) {
  const [slug, setSlug] = useState<string>('spacecut-elite');

  // Theme State (Dark Mode default, toggleable to Light Mode)
  const [isDarkMode, setIsDarkMode] = useState<boolean>(true);

  // Load Tenants & Active Barbearia
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);

  // Load config & store items
  const [config, setConfig] = useState<OnlineBookingConfig>(DEFAULT_ONLINE_CONFIG);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [barbers, setBarbers] = useState<BarberTeamMember[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [blockedPeriods, setBlockedPeriods] = useState<BlockedPeriod[]>([]);

  // Step State:
  // 0 = Intro Screen
  // 1 = Select Service
  // 2 = Select Professional
  // 3 = Select Date & Time
  // 4 = Client Details
  // 5 = Confirmation
  const [step, setStep] = useState<number>(0);

  // Selection Form State
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [selectedBarberName, setSelectedBarberName] = useState<string>('Qualquer profissional');
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState<AvailableSlot | null>(null);

  // Client Details Form State
  const [clientName, setClientName] = useState<string>('');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [clientEmail, setClientEmail] = useState<string>('');
  const [agreedTerms, setAgreedTerms] = useState<boolean>(true);

  // Status & Error Messages
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<Appointment | null>(null);

  useEffect(() => {
    // Unwrap params if present
    if (params) {
      params.then((p) => {
        if (p?.slug) setSlug(p.slug);
      });
    }

    // Load data from Store
    const loadStoreData = () => {
      const allTenants = Store.getTenants();
      setTenants(allTenants);

      if (!selectedTenant && allTenants.length > 0) {
        // Find matching slug or default to first active tenant
        const matching = allTenants.find((t) => t.slug === slug) || allTenants[0];
        setSelectedTenant(matching);
      }

      setConfig(Store.getOnlineConfig());
      setServices(Store.getServices().filter((s) => s.active));
      setBarbers(Store.getBarbers().filter((b) => b.active));
      setAppointments(Store.getAppointments());
      setBlockedPeriods(Store.getBlockedPeriods());
    };

    loadStoreData();
    const unsubscribe = Store.subscribe(loadStoreData);
    return () => unsubscribe();
  }, [params, slug, selectedTenant]);

  // Handle Tenant Switch
  const handleSelectTenant = (tenantId: string) => {
    const found = tenants.find((t) => t.id === tenantId);
    if (found) {
      setSelectedTenant(found);
      setSlug(found.slug);
      setStep(0);
      setSelectedService(null);
      setSelectedSlot(null);
    }
  };

  // Available slots for chosen date & service & barber
  const availableSlots: AvailableSlot[] =
    selectedService && selectedDate
      ? getAvailableSlots({
          dateStr: selectedDate,
          serviceDurationMin: selectedService.durationMin,
          selectedBarberName,
          allBarbers: barbers,
          appointments,
          blockedPeriods,
          config,
        })
      : [];

  const handleStart = () => {
    setStep(1);
  };

  const handleSelectService = (service: ServiceItem) => {
    setSelectedService(service);
    setStep(2);
  };

  const handleSelectBarber = (barberName: string) => {
    setSelectedBarberName(barberName);
    setStep(3);
  };

  const handleSelectSlot = (slot: AvailableSlot) => {
    setSelectedSlot(slot);
    setStep(4);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!selectedService || !selectedSlot || !selectedDate) {
      setErrorMessage('Por favor, selecione serviço, data e horário.');
      return;
    }

    if (!clientName.trim() || !clientPhone.trim()) {
      setErrorMessage('Por favor, informe seu Nome Completo e WhatsApp/Telefone.');
      return;
    }

    if (!agreedTerms) {
      setErrorMessage('Você deve concordar com os termos de agendamento.');
      return;
    }

    setIsLoading(true);

    const assignedBarberName =
      selectedBarberName === 'Qualquer profissional'
        ? selectedSlot.availableBarberName
        : selectedBarberName;

    const assignedBarberObj = barbers.find((b) => b.name === assignedBarberName);

    const currentApps = Store.getAppointments();
    const currentBlocks = Store.getBlockedPeriods();

    const validation = validateBookingAvailability({
      dateStr: selectedDate,
      timeStr: selectedSlot.time,
      serviceDurationMin: selectedService.durationMin,
      barberName: assignedBarberName,
      appointments: currentApps,
      blockedPeriods: currentBlocks,
    });

    if (!validation.valid) {
      setIsLoading(false);
      setErrorMessage(
        validation.reason ||
          'Esse horário acabou de ser reservado. Por favor, escolha outro horário.'
      );
      setAppointments(currentApps);
      setStep(3);
      return;
    }

    const clientRecord = Store.addOrUpdateClient({
      name: clientName.trim(),
      phone: clientPhone.trim(),
      email: clientEmail.trim(),
      totalSpend: selectedService.price,
      lastService: selectedService.name,
      preferredBarber: assignedBarberName,
    });

    const newAppointment: Appointment = {
      id: `ap-online-${Date.now()}`,
      clientId: clientRecord.id,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
      serviceName: selectedService.name,
      serviceId: selectedService.id,
      barberName: assignedBarberName,
      barberId: assignedBarberObj?.id,
      tenantId: selectedTenant?.id || 'tenant-spacecut',
      date: selectedDate,
      time: selectedSlot.time,
      durationMin: selectedService.durationMin,
      price: selectedService.price,
      status: 'confirmado',
      origem: 'ONLINE',
      createdAt: new Date().toISOString(),
    };

    Store.addAppointment(newAppointment);

    setTimeout(() => {
      setIsLoading(false);
      setConfirmedBooking(newAppointment);
      setStep(5);
    }, 600);
  };

  const generateWhatsAppUrl = () => {
    if (!confirmedBooking) return '#';

    const cleanPhone = config.salonPhone
      ? config.salonPhone.replace(/\D/g, '')
      : '5511988881111';

    const [year, month, day] = confirmedBooking.date.split('-');
    const formattedDate = `${day}/${month}/${year}`;

    const salaoName = selectedTenant?.name || 'SpaceCut';

    const text = `Olá! Meu agendamento na ${salaoName} foi realizado pelo portal online:\n\n✂️ *Serviço:* ${confirmedBooking.serviceName}\n👤 *Profissional:* ${confirmedBooking.barberName}\n📅 *Data:* ${formattedDate}\n⏰ *Horário:* ${confirmedBooking.time}\n💰 *Valor:* R$ ${confirmedBooking.price},00\n\nNome: ${confirmedBooking.clientName}\nTelefone: ${confirmedBooking.clientPhone}`;

    return `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(
      text
    )}`;
  };

  const handleGoogleCalendar = () => {
    if (!confirmedBooking) return;
    const [year, month, day] = confirmedBooking.date.split('-');
    const [startH, startM] = confirmedBooking.time.split(':');

    const startDate = new Date(
      Number(year),
      Number(month) - 1,
      Number(day),
      Number(startH),
      Number(startM)
    );
    const endDate = new Date(startDate.getTime() + confirmedBooking.durationMin * 60000);

    const formatGDate = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const salaoName = selectedTenant?.name || 'SpaceCut';

    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      `Agendamento ${salaoName}: ${confirmedBooking.serviceName}`
    )}&dates=${formatGDate(startDate)}/${formatGDate(
      endDate
    )}&details=${encodeURIComponent(
      `Atendimento na ${salaoName} com ${confirmedBooking.barberName}`
    )}&location=${encodeURIComponent(salaoName)}`;

    window.open(url, '_blank');
  };

  const salaoNameDisplay = selectedTenant?.name || 'SpaceCut Elite Grooming';

  // Dynamic Class Definitions for Theme Toggle (Dark vs Light)
  const pageBgClass = isDarkMode
    ? 'bg-slate-950 text-slate-100 selection:bg-amber-400 selection:text-slate-950'
    : 'bg-slate-50 text-slate-900 selection:bg-amber-500 selection:text-white';

  const headerBgClass = isDarkMode
    ? 'border-slate-800/80 bg-slate-900/90'
    : 'border-slate-200 bg-white/90 shadow-xs';

  const cardBgClass = isDarkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100 shadow-xl'
    : 'bg-white border-slate-200 text-slate-900 shadow-sm';

  const inputBgClass = isDarkMode
    ? 'bg-slate-950 border-slate-800 text-white placeholder:text-slate-500 focus:border-amber-400'
    : 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-amber-500';

  const textMutedClass = isDarkMode ? 'text-slate-400' : 'text-slate-600';
  const textTitleClass = isDarkMode ? 'text-white' : 'text-slate-900';

  // If online booking is disabled by admin
  if (!config.active) {
    return (
      <div className={`min-h-screen ${pageBgClass} flex flex-col items-center justify-center p-6 text-center font-sans`}>
        <div className={`max-w-md w-full ${cardBgClass} rounded-3xl p-8 space-y-6`}>
          <div className="w-16 h-16 bg-amber-500/20 text-amber-500 rounded-2xl flex items-center justify-center mx-auto border border-amber-500/30">
            <span className="material-symbols-outlined text-[36px]">event_busy</span>
          </div>
          <div className="space-y-2">
            <h1 className={`text-2xl font-bold ${textTitleClass}`}>Agendamento Online Indisponível</h1>
            <p className={`text-xs ${textMutedClass} leading-relaxed`}>
              O agendamento online para a unidade <strong className={textTitleClass}>{salaoNameDisplay}</strong> está temporariamente desativado.
            </p>
          </div>
          {config.salonPhone && (
            <a
              href={`https://wa.me/${config.salonPhone.replace(/\D/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs px-6 py-3.5 rounded-full w-full transition-all shadow-lg"
            >
              <span className="material-symbols-outlined text-[18px]">chat</span>
              Falar pelo WhatsApp
            </a>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${pageBgClass} font-sans antialiased flex flex-col transition-colors duration-200`}>
      {/* Top Header Branding & Control Bar */}
      <header className={`border-b ${headerBgClass} backdrop-blur-md sticky top-0 z-40`}>
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Logo & Barbearia Selector */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-extrabold shadow-lg shadow-amber-500/20 flex-shrink-0">
                <span className="material-symbols-outlined text-[24px]">content_cut</span>
              </div>
              <div>
                <h1 className={`text-base font-extrabold tracking-tight ${textTitleClass} flex items-center gap-1.5`}>
                  {salaoNameDisplay}
                  <span className="text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-400/30">
                    Online
                  </span>
                </h1>
                <p className={`text-[11px] ${textMutedClass} font-medium`}>Portal Público de Agendamentos</p>
              </div>
            </div>

            {/* Mobile Barbearia Select / Theme Switch */}
            <div className="flex sm:hidden items-center gap-2">
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                title="Alternar Modo Claro / Escuro"
                className={`p-2 rounded-full border transition-all ${
                  isDarkMode
                    ? 'bg-slate-800 text-amber-300 border-slate-700'
                    : 'bg-slate-100 text-slate-800 border-slate-300'
                }`}
              >
                <span className="material-symbols-outlined text-[18px]">
                  {isDarkMode ? 'light_mode' : 'dark_mode'}
                </span>
              </button>
            </div>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
            {/* Barbearia Selector Dropdown */}
            {tenants.length > 0 && (
              <div className="flex items-center gap-1.5 bg-amber-500/10 border border-amber-400/30 rounded-full px-3 py-1">
                <span className="material-symbols-outlined text-[16px] text-amber-500">storefront</span>
                <select
                  value={selectedTenant?.id || ''}
                  onChange={(e) => handleSelectTenant(e.target.value)}
                  className={`bg-transparent text-xs font-bold ${
                    isDarkMode ? 'text-amber-300' : 'text-amber-900'
                  } focus:outline-none cursor-pointer pr-1`}
                >
                  {tenants.map((t) => (
                    <option key={t.id} value={t.id} className="text-slate-900 bg-white">
                      {t.name} ({t.slug})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Theme Toggle (Desktop) */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              title={isDarkMode ? 'Mudar para Modo Claro' : 'Mudar para Modo Escuro'}
              className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border transition-all ${
                isDarkMode
                  ? 'bg-slate-800 text-amber-300 border-slate-700 hover:bg-slate-700'
                  : 'bg-slate-100 text-slate-800 border-slate-300 hover:bg-slate-200'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]">
                {isDarkMode ? 'light_mode' : 'dark_mode'}
              </span>
              <span>{isDarkMode ? 'Modo Claro' : 'Modo Escuro'}</span>
            </button>

            {step > 0 && step < 5 && (
              <button
                onClick={() => setStep(step - 1)}
                className={`text-xs ${
                  isDarkMode
                    ? 'text-slate-400 hover:text-white bg-slate-800 border-slate-700'
                    : 'text-slate-600 hover:text-black bg-slate-100 border-slate-300'
                } flex items-center gap-1 font-semibold px-3 py-1.5 rounded-full border transition-all`}
              >
                <span className="material-symbols-outlined text-[16px]">undo</span>
                <span>Voltar</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 sm:py-8 space-y-8">
        {/* Progress Tracker (Steps 1 to 4) */}
        {step > 0 && step < 5 && (
          <div className={`${cardBgClass} rounded-2xl p-3 sm:p-4`}>
            <div className={`flex items-center justify-between text-xs font-bold ${textMutedClass}`}>
              {[
                { id: 1, label: 'Serviço', icon: 'content_cut' },
                { id: 2, label: 'Profissional', icon: 'badge' },
                { id: 3, label: 'Data/Hora', icon: 'calendar_month' },
                { id: 4, label: 'Seus Dados', icon: 'person' },
              ].map((s) => (
                <div
                  key={s.id}
                  className={`flex items-center gap-1.5 ${
                    step === s.id
                      ? 'text-amber-500 dark:text-amber-400 font-extrabold'
                      : step > s.id
                      ? 'text-emerald-600 dark:text-emerald-400 font-bold'
                      : isDarkMode
                      ? 'text-slate-600'
                      : 'text-slate-400'
                  }`}
                >
                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono ${
                      step === s.id
                        ? 'bg-amber-400 text-slate-950 font-bold shadow-md shadow-amber-400/30'
                        : step > s.id
                        ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/40'
                        : isDarkMode
                        ? 'bg-slate-800 text-slate-500'
                        : 'bg-slate-100 text-slate-400'
                    }`}
                  >
                    {step > s.id ? '✓' : s.id}
                  </div>
                  <span className="hidden sm:inline">{s.label}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 0: INTRO SCREEN */}
        {step === 0 && (
          <div className={`${cardBgClass} rounded-3xl p-6 sm:p-10 text-center space-y-8 relative overflow-hidden`}>
            <div className="relative space-y-4 max-w-lg mx-auto">
              <div className={`w-20 h-20 ${isDarkMode ? 'bg-slate-800 border-amber-400/50' : 'bg-amber-50 border-amber-300'} border-2 text-amber-500 rounded-3xl flex items-center justify-center mx-auto shadow-xl`}>
                <span className="material-symbols-outlined text-[44px]">event_available</span>
              </div>

              <div className="space-y-2">
                <span className="px-3 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-400/30 text-[10px] font-extrabold uppercase rounded-full tracking-widest">
                  {salaoNameDisplay}
                </span>
                <h2 className={`text-3xl sm:text-4xl font-extrabold ${textTitleClass} tracking-tight`}>
                  Agende seu Horário Online
                </h2>
                <p className={`text-sm ${textMutedClass} leading-relaxed font-normal`}>
                  Escolha seu serviço, seu profissional preferido e selecione o melhor dia e horário disponível em tempo real.
                </p>
              </div>
            </div>

            {/* Visual Step List */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
              {[
                { title: '1. Serviço', desc: 'Corte, barba ou combos', icon: 'content_cut' },
                { title: '2. Profissional', desc: 'Especialista de sua preferência', icon: 'badge' },
                { title: '3. Data & Hora', desc: 'Disponibilidade ao vivo', icon: 'schedule' },
                { title: '4. Confirmação', desc: 'Sem necessidade de senha', icon: 'check_circle' },
              ].map((item, idx) => (
                <div
                  key={idx}
                  className={`${isDarkMode ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50 border-slate-200'} border p-3.5 rounded-2xl space-y-1.5`}
                >
                  <span className="material-symbols-outlined text-amber-500 text-[20px]">
                    {item.icon}
                  </span>
                  <div className={`font-bold text-xs ${textTitleClass}`}>{item.title}</div>
                  <div className={`text-[11px] ${textMutedClass} leading-tight`}>{item.desc}</div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-center">
              <button
                onClick={handleStart}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-sm rounded-2xl transition-all shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2"
              >
                <span>Agendar Horário na {selectedTenant?.name || 'SpaceCut'}</span>
                <span className="material-symbols-outlined text-[20px]">arrow_forward</span>
              </button>
            </div>
          </div>
        )}

        {/* STEP 1: SELECT SERVICE */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className={`text-xl sm:text-2xl font-bold ${textTitleClass} flex items-center gap-2`}>
                <span className="material-symbols-outlined text-amber-500">content_cut</span>
                Escolha o Serviço
              </h2>
              <p className={`text-xs ${textMutedClass} mt-1`}>
                Selecione o procedimento que deseja realizar na <strong className={textTitleClass}>{salaoNameDisplay}</strong>.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map((s) => (
                <div
                  key={s.id}
                  onClick={() => handleSelectService(s)}
                  className={`p-5 rounded-3xl border transition-all cursor-pointer flex flex-col justify-between gap-4 group ${
                    selectedService?.id === s.id
                      ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/10'
                      : isDarkMode
                      ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono font-bold text-amber-500 uppercase tracking-wider">
                        {s.category}
                      </span>
                      <span className={`text-xs ${textMutedClass} flex items-center gap-1 font-mono`}>
                        <span className="material-symbols-outlined text-[14px]">schedule</span>
                        {s.durationMin} min
                      </span>
                    </div>

                    <h3 className={`text-base font-bold ${textTitleClass} group-hover:text-amber-500 transition-colors`}>
                      {s.name}
                    </h3>

                    <p className={`text-xs ${textMutedClass} leading-relaxed line-clamp-2`}>
                      {s.description}
                    </p>
                  </div>

                  <div className={`flex items-center justify-between pt-2 border-t ${isDarkMode ? 'border-slate-800' : 'border-slate-100'}`}>
                    <span className={`text-lg font-extrabold ${textTitleClass}`}>
                      R$ {s.price},00
                    </span>

                    <button className="px-4 py-2 rounded-xl bg-amber-400 text-slate-950 font-extrabold text-xs group-hover:bg-amber-300 transition-all flex items-center gap-1">
                      Selecionar
                      <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2: SELECT PROFESSIONAL */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className={`text-xl sm:text-2xl font-bold ${textTitleClass} flex items-center gap-2`}>
                <span className="material-symbols-outlined text-amber-500">badge</span>
                Escolha o Profissional
              </h2>
              <p className={`text-xs ${textMutedClass} mt-1`}>
                Serviço selecionado: <strong className={textTitleClass}>{selectedService?.name}</strong> ({selectedService?.durationMin} min - R$ {selectedService?.price},00)
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Option: Qualquer Profissional */}
              {config.allowAnyBarber && (
                <div
                  onClick={() => handleSelectBarber('Qualquer profissional')}
                  className={`p-5 rounded-3xl border transition-all cursor-pointer flex items-center gap-4 ${
                    selectedBarberName === 'Qualquer profissional'
                      ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/10'
                      : isDarkMode
                      ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <div className="w-14 h-14 rounded-2xl bg-amber-500/20 text-amber-500 border border-amber-500/30 flex items-center justify-center shrink-0">
                    <span className="material-symbols-outlined text-[28px]">groups</span>
                  </div>

                  <div>
                    <h3 className={`font-bold text-sm ${textTitleClass}`}>Qualquer Profissional</h3>
                    <p className={`text-xs ${textMutedClass} mt-0.5`}>
                      Mostra os horários livres de toda a equipe para agilizar seu atendimento.
                    </p>
                  </div>
                </div>
              )}

              {/* Barbers list */}
              {barbers.map((b) => (
                <div
                  key={b.id}
                  onClick={() => handleSelectBarber(b.name)}
                  className={`p-5 rounded-3xl border transition-all cursor-pointer flex items-center gap-4 ${
                    selectedBarberName === b.name
                      ? 'bg-amber-500/10 border-amber-500 shadow-lg shadow-amber-500/10'
                      : isDarkMode
                      ? 'bg-slate-900 border-slate-800 hover:border-slate-700'
                      : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm'
                  }`}
                >
                  <img
                    src={
                      b.avatar ||
                      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&auto=format&fit=crop&q=80'
                    }
                    alt={b.name}
                    className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-slate-300 dark:border-slate-700"
                  />

                  <div>
                    <h3 className={`font-bold text-sm ${textTitleClass}`}>{b.name}</h3>
                    <p className={`text-xs ${textMutedClass} mt-0.5`}>{b.specialty}</p>
                    <span className="inline-flex items-center gap-1 text-[10px] text-emerald-600 dark:text-emerald-400 font-bold mt-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                      Disponível
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: SELECT DATE & TIME */}
        {step === 3 && (
          <div className="space-y-6">
            <div>
              <h2 className={`text-xl sm:text-2xl font-bold ${textTitleClass} flex items-center gap-2`}>
                <span className="material-symbols-outlined text-amber-500">calendar_month</span>
                Escolha a Data e Horário
              </h2>
              <p className={`text-xs ${textMutedClass} mt-1`}>
                Serviço: <strong className={textTitleClass}>{selectedService?.name}</strong> • Profissional:{' '}
                <strong className={textTitleClass}>{selectedBarberName}</strong>
              </p>
            </div>

            {/* Error banner if redirected from Step 4 due to double booking */}
            {errorMessage && (
              <div className="p-4 bg-rose-500/20 border border-rose-500/40 rounded-2xl text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px]">warning</span>
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Date Picker Input */}
            <div className={`${cardBgClass} p-5 rounded-3xl space-y-3`}>
              <label className={`text-xs font-bold ${textMutedClass} uppercase tracking-wider block`}>
                Selecione o Dia de Atendimento
              </label>
              <input
                type="date"
                value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedSlot(null);
                }}
                className={`w-full ${inputBgClass} rounded-2xl px-4 py-3 text-sm font-mono focus:outline-none cursor-pointer`}
              />
            </div>

            {/* Slots Grid */}
            <div className="space-y-3">
              <div className={`flex items-center justify-between text-xs font-bold ${textMutedClass}`}>
                <span>Horários Disponíveis em {selectedDate}</span>
                <span>{availableSlots.length} vagas encontradas</span>
              </div>

              {availableSlots.length > 0 ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
                  {availableSlots.map((slot) => (
                    <button
                      key={slot.time}
                      onClick={() => handleSelectSlot(slot)}
                      className={`p-3.5 rounded-2xl border ${
                        isDarkMode
                          ? 'bg-slate-900 border-slate-800 text-white hover:border-amber-400 hover:bg-amber-500/10'
                          : 'bg-white border-slate-200 text-slate-900 hover:border-amber-500 hover:bg-amber-50'
                      } font-mono font-bold text-sm transition-all flex flex-col items-center gap-0.5 group shadow-xs`}
                    >
                      <span>{slot.time}</span>
                      {selectedBarberName === 'Qualquer profissional' && (
                        <span className={`text-[9px] ${textMutedClass} group-hover:text-amber-600 dark:group-hover:text-amber-300 truncate max-w-full`}>
                          {slot.availableBarberName.split(' ')[0]}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className={`${cardBgClass} rounded-3xl p-8 text-center space-y-3`}>
                  <span className="material-symbols-outlined text-amber-500 text-[36px]">
                    event_busy
                  </span>
                  <div className={`text-sm font-bold ${textTitleClass}`}>Nenhum Horário Livre Nesta Data</div>
                  <p className={`text-xs ${textMutedClass} max-w-sm mx-auto`}>
                    A agenda para esta data está bloqueada ou sem horários vagos. Por favor, selecione outro dia no calendário acima.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 4: CLIENT DETAILS */}
        {step === 4 && (
          <div className="space-y-6">
            <div>
              <h2 className={`text-xl sm:text-2xl font-bold ${textTitleClass} flex items-center gap-2`}>
                <span className="material-symbols-outlined text-amber-500">person</span>
                Seus Dados para Confirmação
              </h2>
              <p className={`text-xs ${textMutedClass} mt-1`}>
                Preencha seu nome e WhatsApp para confirmar o agendamento.
              </p>
            </div>

            {/* Summary Box */}
            <div className={`${cardBgClass} rounded-3xl p-5 space-y-3 shadow-lg border-amber-400/30`}>
              <span className="text-[10px] font-mono font-extrabold text-amber-500 uppercase tracking-widest block">
                RESUMO DO SEU HORÁRIO ({salaoNameDisplay})
              </span>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div>
                  <span className={`${textMutedClass} block`}>Serviço:</span>
                  <span className={`font-bold ${textTitleClass}`}>{selectedService?.name}</span>
                </div>
                <div>
                  <span className={`${textMutedClass} block`}>Profissional:</span>
                  <span className={`font-bold ${textTitleClass}`}>
                    {selectedBarberName === 'Qualquer profissional'
                      ? selectedSlot?.availableBarberName
                      : selectedBarberName}
                  </span>
                </div>
                <div>
                  <span className={`${textMutedClass} block`}>Data & Hora:</span>
                  <span className="font-mono font-bold text-amber-600 dark:text-amber-300">
                    {selectedDate} às {selectedSlot?.time}
                  </span>
                </div>
                <div>
                  <span className={`${textMutedClass} block`}>Valor Final:</span>
                  <span className={`font-extrabold ${textTitleClass} text-sm`}>
                    R$ {selectedService?.price},00
                  </span>
                </div>
              </div>
            </div>

            {/* Client Form */}
            <form onSubmit={handleConfirmBooking} className={`${cardBgClass} p-6 rounded-3xl space-y-4`}>
              {errorMessage && (
                <div className="p-3 bg-rose-500/20 border border-rose-500/40 rounded-2xl text-rose-600 dark:text-rose-300 text-xs font-semibold flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px]">warning</span>
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className={`text-xs font-bold ${textTitleClass} uppercase tracking-wider block`}>
                  Nome Completo <span className="text-amber-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Carlos Mendes"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  className={`w-full ${inputBgClass} rounded-2xl px-4 py-3 text-sm focus:outline-none`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={`text-xs font-bold ${textTitleClass} uppercase tracking-wider block`}>
                  Telefone / WhatsApp <span className="text-amber-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Ex: (11) 99999-8888"
                  value={clientPhone}
                  onChange={(e) => setClientPhone(e.target.value)}
                  className={`w-full ${inputBgClass} rounded-2xl px-4 py-3 text-sm focus:outline-none`}
                />
              </div>

              <div className="space-y-1.5">
                <label className={`text-xs font-bold ${textTitleClass} uppercase tracking-wider block`}>
                  E-mail <span className={`${textMutedClass} font-normal`}>(Opcional)</span>
                </label>
                <input
                  type="email"
                  placeholder="Ex: carlos@email.com"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  className={`w-full ${inputBgClass} rounded-2xl px-4 py-3 text-sm focus:outline-none`}
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="agreedTerms"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 focus:ring-amber-400 cursor-pointer"
                />
                <label htmlFor="agreedTerms" className={`text-xs ${textMutedClass} cursor-pointer`}>
                  Concordo em realizar este agendamento na {salaoNameDisplay}.
                </label>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-extrabold text-sm rounded-2xl transition-all shadow-xl shadow-amber-500/20 flex items-center justify-center gap-2 mt-4"
              >
                {isLoading ? (
                  <>
                    <span className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></span>
                    <span>Confirmando Vaga...</span>
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[20px]">check_circle</span>
                    <span>Finalizar e Reservar Horário</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* STEP 5: CONFIRMATION SCREEN */}
        {step === 5 && confirmedBooking && (
          <div className={`${cardBgClass} rounded-3xl p-6 sm:p-10 text-center space-y-6 relative overflow-hidden border-emerald-500/30`}>
            <div className="w-20 h-20 bg-emerald-500/20 text-emerald-500 border border-emerald-500/40 rounded-3xl flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20 animate-bounce">
              <span className="material-symbols-outlined text-[44px]">check_circle</span>
            </div>

            <div className="space-y-2 max-w-md mx-auto">
              <span className="px-3 py-1 bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-[10px] font-extrabold uppercase rounded-full border border-emerald-500/30">
                AGENDAMENTO CONFIRMADO!
              </span>
              <h2 className={`text-2xl sm:text-3xl font-extrabold ${textTitleClass}`}>
                Tudo Pronto, {confirmedBooking.clientName}!
              </h2>
              <p className={`text-xs ${textMutedClass}`}>
                Seu horário foi reservado e sincronizado diretamente com a agenda do seu profissional na {salaoNameDisplay}.
              </p>
            </div>

            {/* Receipt Summary Card */}
            <div className={`${isDarkMode ? 'bg-slate-950' : 'bg-slate-50'} p-6 rounded-3xl border ${isDarkMode ? 'border-slate-800' : 'border-slate-200'} text-left space-y-3 font-sans max-w-md mx-auto text-xs shadow-inner`}>
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className={textMutedClass}>Cliente:</span>
                <span className={`font-bold ${textTitleClass}`}>{confirmedBooking.clientName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className={textMutedClass}>Serviço:</span>
                <span className="font-bold text-amber-600 dark:text-amber-300">{confirmedBooking.serviceName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className={textMutedClass}>Profissional:</span>
                <span className={`font-bold ${textTitleClass}`}>{confirmedBooking.barberName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <span className={textMutedClass}>Data & Horário:</span>
                <span className={`font-mono font-bold ${textTitleClass}`}>
                  {confirmedBooking.date} às {confirmedBooking.time}
                </span>
              </div>
              <div className="flex justify-between pt-1">
                <span className={textMutedClass}>Valor Total:</span>
                <span className={`font-extrabold text-base ${textTitleClass}`}>
                  R$ {confirmedBooking.price},00
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 max-w-md mx-auto pt-2">
              <a
                href={generateWhatsAppUrl()}
                target="_blank"
                rel="noreferrer"
                className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs rounded-2xl transition-all shadow-xl shadow-emerald-600/20 flex items-center justify-center gap-2"
              >
                <span className="material-symbols-outlined text-[20px]">chat</span>
                <span>Enviar Confirmação pelo WhatsApp</span>
              </a>

              <button
                onClick={handleGoogleCalendar}
                className={`w-full py-3.5 ${
                  isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700' : 'bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300'
                } font-bold text-xs rounded-2xl transition-all border flex items-center justify-center gap-2`}
              >
                <span className="material-symbols-outlined text-[18px]">calendar_add_on</span>
                <span>Adicionar ao Google Calendar</span>
              </button>

              <button
                onClick={() => {
                  setStep(0);
                  setSelectedService(null);
                  setSelectedSlot(null);
                  setConfirmedBooking(null);
                }}
                className={`text-xs ${textMutedClass} hover:underline font-semibold pt-2 block mx-auto`}
              >
                + Realizar Novo Agendamento
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
