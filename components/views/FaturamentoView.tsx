'use client';

import React, { useState } from 'react';

interface Transaction {
  id: string;
  clientName: string;
  service: string;
  barber: string;
  method: 'PIX' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Dinheiro';
  amount: number;
  time: string;
  date: string;
}

export default function FaturamentoView() {
  const [timeframe, setTimeframe] = useState<'diario' | 'semanal' | 'mensal'>('mensal');
  const [showNewPaymentModal, setShowNewPaymentModal] = useState(false);

  // Dynamic state for custom transactions added live
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'tx-1',
      clientName: 'Lucas Fernandes',
      service: 'Corte + Barba Combo',
      barber: 'Mestre Barbeiro',
      method: 'PIX',
      amount: 110,
      time: '18:15',
      date: 'Hoje',
    },
    {
      id: 'tx-2',
      clientName: 'Gabriel Siqueira',
      service: 'Barba Grooming',
      barber: 'Marcos Andrade',
      method: 'Cartão de Crédito',
      amount: 55,
      time: '17:30',
      date: 'Hoje',
    },
    {
      id: 'tx-3',
      clientName: 'Rafael Costa',
      service: 'Corte Clássico',
      barber: 'Lucas Silva',
      method: 'PIX',
      amount: 70,
      time: '16:00',
      date: 'Hoje',
    },
    {
      id: 'tx-4',
      clientName: 'Marcelo Oliveira',
      service: 'Selagem Capilar',
      barber: 'Mestre Barbeiro',
      method: 'Cartão de Crédito',
      amount: 150,
      time: '15:10',
      date: 'Hoje',
    },
    {
      id: 'tx-5',
      clientName: 'Thiago Silva',
      service: 'Corte + Barba Combo',
      barber: 'Marcos Andrade',
      method: 'Dinheiro',
      amount: 110,
      time: '14:00',
      date: 'Hoje',
    },
  ]);

  // Form states for adding new payment
  const [newClient, setNewClient] = useState('');
  const [newService, setNewService] = useState('Corte + Barba Combo');
  const [newBarber, setNewBarber] = useState('Mestre Barbeiro');
  const [newMethod, setNewMethod] = useState<'PIX' | 'Cartão de Crédito' | 'Cartão de Débito' | 'Dinheiro'>('PIX');
  const [newAmount, setNewAmount] = useState('110');

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClient.trim() || !newAmount) return;

    const newTx: Transaction = {
      id: `tx-${Date.now()}`,
      clientName: newClient.trim(),
      service: newService,
      barber: newBarber,
      method: newMethod,
      amount: parseFloat(newAmount) || 0,
      time: 'Agora',
      date: 'Hoje',
    };

    setTransactions([newTx, ...transactions]);
    setNewClient('');
    setNewAmount('110');
    setShowNewPaymentModal(false);
  };

  // Timeframe-specific calculated metrics
  const timeframeData = {
    diario: {
      title: 'Faturamento do Dia (Hoje)',
      revenue: 1480 + transactions.reduce((acc, t) => (t.date === 'Hoje' ? t.amount : 0), 0) - 495, // baseline calculation adjustment
      appointments: 8 + transactions.length - 5,
      ticketAverage: 185,
      growth: '+18% vs ontem',
      topBarber: 'Mestre Barbeiro (R$ 780)',
      bars: [
        { label: '09:00', value: 140, pct: '35%' },
        { label: '10:30', value: 220, pct: '55%' },
        { label: '12:00', value: 180, pct: '45%' },
        { label: '14:00', value: 110, pct: '28%' },
        { label: '15:30', value: 150, pct: '38%' },
        { label: '17:00', value: 260, pct: '65%' },
        { label: '18:30', value: 290, pct: '72%' },
        { label: '19:30', value: 130, pct: '32%' },
      ],
      paymentDistribution: [
        { method: 'PIX', pct: 60, amount: 888 },
        { method: 'Cartão de Crédito', pct: 25, amount: 370 },
        { method: 'Cartão de Débito', pct: 10, amount: 148 },
        { method: 'Dinheiro', pct: 5, amount: 74 },
      ],
    },
    semanal: {
      title: 'Faturamento da Semana (01 a 07 de Agosto)',
      revenue: 9850,
      appointments: 68,
      ticketAverage: 144.8,
      growth: '+12% vs semana anterior',
      topBarber: 'Mestre Barbeiro (R$ 4.620)',
      bars: [
        { label: 'Segunda', value: 1100, pct: '45%' },
        { label: 'Terça', value: 1350, pct: '55%' },
        { label: 'Quarta', value: 1420, pct: '58%' },
        { label: 'Quinta', value: 1680, pct: '68%' },
        { label: 'Sexta', value: 2150, pct: '88%' },
        { label: 'Sábado', value: 2150, pct: '88%' },
        { label: 'Domingo', value: 0, pct: '0%' },
      ],
      paymentDistribution: [
        { method: 'PIX', pct: 56, amount: 5516 },
        { method: 'Cartão de Crédito', pct: 32, amount: 3152 },
        { method: 'Cartão de Débito', pct: 8, amount: 788 },
        { method: 'Dinheiro', pct: 4, amount: 394 },
      ],
    },
    mensal: {
      title: 'Faturamento do Mês de Agosto',
      revenue: 38450,
      appointments: 265,
      ticketAverage: 145,
      growth: '+15% vs mês anterior',
      topBarber: 'Mestre Barbeiro (R$ 18.200)',
      bars: [
        { label: 'Semana 1', value: 8900, pct: '70%' },
        { label: 'Semana 2', value: 9400, pct: '74%' },
        { label: 'Semana 3', value: 10300, pct: '81%' },
        { label: 'Semana 4 (Proj)', value: 9850, pct: '77%' },
      ],
      paymentDistribution: [
        { method: 'PIX', pct: 55, amount: 21147 },
        { method: 'Cartão de Crédito', pct: 35, amount: 13457 },
        { method: 'Cartão de Débito', pct: 6, amount: 2307 },
        { method: 'Dinheiro', pct: 4, amount: 1539 },
      ],
    },
  };

  const currentData = timeframeData[timeframe];

  const handleExportCSV = () => {
    const dateStr = new Date().toISOString().split('T')[0];
    const rows = [
      ['SPACE CUT ELITE GROOMING - RELATORIO CONTABIL DE FATURAMENTO'],
      ['Periodo Selecionado', currentData.title],
      ['Data de Exportacao', new Date().toLocaleDateString('pt-BR')],
      [''],
      ['METRICAS DO PERIODO'],
      ['Receita Total', `R$ ${currentData.revenue.toLocaleString('pt-BR')}`],
      ['Atendimentos Concluidos', currentData.appointments],
      ['Ticket Medio Por Cliente', `R$ ${currentData.ticketAverage.toFixed(0)}`],
      ['Barbeiro Destaque', currentData.topBarber],
      ['Variacao / Crescimento', currentData.growth],
      [''],
      ['DIVISAO POR FORMA DE PAGAMENTO'],
      ['Metodo', 'Valor (R$)', 'Percentual (%)'],
      ...currentData.paymentDistribution.map((p) => [
        p.method,
        `R$ ${p.amount.toLocaleString('pt-BR')}`,
        `${p.pct}%`,
      ]),
      [''],
      ['DETALHAMENTO DOS LANCAMENTOS DE CAIXA'],
      ['ID', 'Cliente', 'Servico', 'Barbeiro', 'Forma de Pagamento', 'Valor (R$)', 'Horario', 'Data'],
      ...transactions.map((tx) => [
        tx.id,
        `"${tx.clientName.replace(/"/g, '""')}"`,
        `"${tx.service.replace(/"/g, '""')}"`,
        `"${tx.barber.replace(/"/g, '""')}"`,
        tx.method,
        `R$ ${tx.amount.toFixed(2)}`,
        tx.time,
        tx.date,
      ]),
    ];

    const csvContent =
      '\uFEFF' + rows.map((row) => row.join(';')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `faturamento_spacecut_${timeframe}_${dateStr}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col w-full min-h-screen bg-white p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto gap-8">
      {/* Dashboard Top Header & Timeframe Switcher */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-gray-900 text-[24px]">payments</span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Dashboard de Faturamento</h1>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Análise detalhada de receitas diárias, semanais e mensais da SpaceCut.
          </p>
        </div>

        {/* Controls Container */}
        <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
          {/* Timeframe Selector Pills */}
          <div className="flex items-center gap-1.5 bg-gray-100 p-1.5 rounded-full border border-gray-200">
            <button
              onClick={() => setTimeframe('diario')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                timeframe === 'diario'
                  ? 'bg-black text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
              }`}
            >
              Diário
            </button>
            <button
              onClick={() => setTimeframe('semanal')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                timeframe === 'semanal'
                  ? 'bg-black text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
              }`}
            >
              Semanal
            </button>
            <button
              onClick={() => setTimeframe('mensal')}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                timeframe === 'mensal'
                  ? 'bg-black text-white shadow-md'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
              }`}
            >
              Mensal
            </button>
          </div>

          {/* Export CSV Button */}
          <button
            onClick={handleExportCSV}
            title="Exportar dados de faturamento em arquivo CSV para contabilidade"
            className="bg-white hover:bg-gray-50 text-gray-900 font-semibold text-xs px-4 py-2.5 rounded-full border border-gray-200 transition-all shadow-xs flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[18px]">download</span>
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Receita Total ({timeframe})</span>
            <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">attach_money</span>
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-gray-900">
              R$ {currentData.revenue.toLocaleString('pt-BR')}
            </div>
            <span className="text-xs text-emerald-600 font-bold flex items-center gap-1 mt-1">
              <span className="material-symbols-outlined text-[14px]">trending_up</span>
              {currentData.growth}
            </span>
          </div>
        </div>

        {/* Appointments Count */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Atendimentos Concluídos</span>
            <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-900 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">content_cut</span>
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-gray-900">
              {currentData.appointments}
            </div>
            <span className="text-xs text-gray-500 font-medium mt-1 block">
              Média de {(currentData.revenue / (currentData.appointments || 1)).toFixed(0)} R$/corte
            </span>
          </div>
        </div>

        {/* Average Ticket */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Ticket Médio por Cliente</span>
            <div className="w-8 h-8 rounded-full bg-gray-100 text-gray-900 flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">receipt</span>
            </div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-gray-900">
              R$ {currentData.ticketAverage.toFixed(0)}
            </div>
            <span className="text-xs text-gray-500 font-medium mt-1 block">
              Corte + Barba + Produtos
            </span>
          </div>
        </div>

        {/* Top Barber */}
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xs flex flex-col justify-between gap-3">
          <div className="flex items-center justify-between text-gray-400">
            <span className="text-[10px] font-bold uppercase tracking-wider">Barbeiro Destaque</span>
            <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center">
              <span className="material-symbols-outlined text-[18px]">military_tech</span>
            </div>
          </div>
          <div>
            <div className="text-lg font-bold text-gray-900 truncate">
              {currentData.topBarber}
            </div>
            <span className="text-xs text-gray-500 font-medium mt-1 block">
              Maior volume de combos
            </span>
          </div>
        </div>
      </div>

      {/* Main Chart Section: Revenue Breakdown by Period */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-gray-100 pb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{currentData.title}</h2>
            <p className="text-xs text-gray-400">Evolução dos recebimentos no período selecionado</p>
          </div>
          <button
            onClick={() => setShowNewPaymentModal(true)}
            className="bg-black hover:bg-gray-800 text-white text-xs font-semibold px-5 py-2.5 rounded-full transition-all shadow-xs flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Registrar Pagamento
          </button>
        </div>

        {/* Bar Visual Chart */}
        <div className="pt-4 pb-2">
          <div className="grid grid-cols-4 sm:grid-cols-7 lg:grid-cols-8 gap-3 items-end h-48 bg-gray-50 p-4 rounded-2xl border border-gray-100">
            {currentData.bars.map((bar, idx) => (
              <div key={idx} className="flex flex-col items-center gap-2 h-full justify-end group">
                <span className="text-[10px] font-bold text-gray-900 opacity-0 group-hover:opacity-100 transition-opacity">
                  R$ {bar.value}
                </span>
                <div
                  style={{ height: bar.pct }}
                  className="w-full max-w-[36px] bg-black hover:bg-gray-700 rounded-t-xl transition-all shadow-xs min-h-[8px]"
                ></div>
                <span className="text-[10px] font-bold text-gray-500 truncate w-full text-center">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Two Column Layout: Payment Methods & Barber Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Methods */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-gray-900">credit_card</span>
              Formas de Pagamento
            </h2>
            <span className="text-xs font-bold text-gray-400 uppercase">Percentual</span>
          </div>

          <div className="space-y-4">
            {currentData.paymentDistribution.map((item) => (
              <div key={item.method} className="space-y-1.5">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-gray-900">{item.method}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-gray-500 font-medium">
                      R$ {item.amount.toLocaleString('pt-BR')}
                    </span>
                    <span className="font-extrabold text-black bg-gray-100 px-2 py-0.5 rounded-full text-[10px]">
                      {item.pct}%
                    </span>
                  </div>
                </div>
                {/* Progress bar */}
                <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${item.pct}%` }}
                    className="bg-black h-full rounded-full transition-all duration-500"
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Revenue per Barber */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-gray-100 shadow-xs space-y-5">
          <div className="flex items-center justify-between border-b border-gray-100 pb-4">
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-gray-900">groups</span>
              Faturamento por Barbeiro
            </h2>
            <span className="text-xs font-bold text-gray-400 uppercase">Participação</span>
          </div>

          <div className="space-y-4">
            {[
              { name: 'Mestre Barbeiro', role: 'Sênior', pct: 47, revenue: Math.round(currentData.revenue * 0.47) },
              { name: 'Marcos Andrade', role: 'Pleno', pct: 33, revenue: Math.round(currentData.revenue * 0.33) },
              { name: 'Lucas Silva', role: 'Especialista Barba', pct: 20, revenue: Math.round(currentData.revenue * 0.20) },
            ].map((barber) => (
              <div key={barber.name} className="p-3 bg-gray-50 rounded-2xl border border-gray-100 space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <span className="text-xs font-bold text-gray-900 block">{barber.name}</span>
                    <span className="text-[10px] text-gray-400">{barber.role}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-extrabold text-gray-900 block">
                      R$ {barber.revenue.toLocaleString('pt-BR')}
                    </span>
                    <span className="text-[10px] font-bold text-gray-500">{barber.pct}% do total</span>
                  </div>
                </div>
                <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${barber.pct}%` }}
                    className="bg-black h-full rounded-full"
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions List & Live Payment Entry */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
        <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-gray-100 bg-gray-50/50">
          <div>
            <h2 className="text-base font-bold text-gray-900 flex items-center gap-2">
              <span className="material-symbols-outlined text-gray-900">receipt_long</span>
              Últimos Lançamentos de Caixa
            </h2>
            <p className="text-xs text-gray-400">Histórico de vendas e serviços encerrados recentemente</p>
          </div>

          <button
            onClick={() => setShowNewPaymentModal(true)}
            className="bg-black hover:bg-gray-800 text-white font-semibold text-xs px-5 py-2.5 rounded-full transition-all shadow-md flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">add_circle</span>
            Lançar Novo Recebimento
          </button>
        </div>

        {/* Transactions Table Header */}
        <div className="hidden sm:grid grid-cols-12 gap-3 px-6 py-3 bg-gray-50 text-[10px] font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
          <div className="col-span-3">Cliente</div>
          <div className="col-span-3">Serviço</div>
          <div className="col-span-2">Barbeiro</div>
          <div className="col-span-2">Forma Pagto</div>
          <div className="col-span-2 text-right">Valor</div>
        </div>

        {/* Transactions List */}
        <div className="divide-y divide-gray-100">
          {transactions.map((tx) => (
            <div
              key={tx.id}
              className="grid grid-cols-1 sm:grid-cols-12 gap-3 px-6 py-4 items-center hover:bg-gray-50/80 transition-colors"
            >
              <div className="col-span-1 sm:col-span-3 flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-black text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
                  {tx.clientName.substring(0, 1)}
                </div>
                <div>
                  <span className="text-xs font-bold text-gray-900 block">{tx.clientName}</span>
                  <span className="text-[10px] text-gray-400">{tx.time} • {tx.date}</span>
                </div>
              </div>

              <div className="col-span-1 sm:col-span-3 text-xs font-medium text-gray-700">
                {tx.service}
              </div>

              <div className="col-span-1 sm:col-span-2 text-xs text-gray-600">
                {tx.barber}
              </div>

              <div className="col-span-1 sm:col-span-2">
                <span className="text-[10px] font-bold uppercase px-3 py-1 rounded-full bg-gray-100 text-gray-800 inline-block border border-gray-200">
                  {tx.method}
                </span>
              </div>

              <div className="col-span-1 sm:col-span-2 text-left sm:text-right font-extrabold text-xs text-gray-900">
                R$ {tx.amount.toFixed(2)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal for Registering a New Payment */}
      {showNewPaymentModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-100 max-w-md w-full space-y-5 shadow-2xl relative">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-gray-900">payments</span>
                Lançar Recebimento de Caixa
              </h2>
              <button
                onClick={() => setShowNewPaymentModal(false)}
                className="text-gray-400 hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">
                  Nome do Cliente
                </label>
                <input
                  type="text"
                  required
                  value={newClient}
                  onChange={(e) => setNewClient(e.target.value)}
                  placeholder="Ex: Pedro Henrique"
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">
                  Serviço Realizado
                </label>
                <select
                  value={newService}
                  onChange={(e) => setNewService(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none"
                >
                  <option value="Corte + Barba Combo">Corte + Barba Combo (R$ 110)</option>
                  <option value="Corte Clássico Haircut">Corte Clássico Haircut (R$ 70)</option>
                  <option value="Barba Grooming & Toalha Quente">Barba Grooming (R$ 55)</option>
                  <option value="Selagem Capilar & Tratamento">Selagem Capilar (R$ 150)</option>
                  <option value="Acabamento & Pezinho">Acabamento (R$ 35)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">
                    Barbeiro
                  </label>
                  <select
                    value={newBarber}
                    onChange={(e) => setNewBarber(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none"
                  >
                    <option value="Mestre Barbeiro">Mestre Barbeiro</option>
                    <option value="Marcos Andrade">Marcos Andrade</option>
                    <option value="Lucas Silva">Lucas Silva</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">
                    Forma de Pagamento
                  </label>
                  <select
                    value={newMethod}
                    onChange={(e) => setNewMethod(e.target.value as any)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none"
                  >
                    <option value="PIX">PIX</option>
                    <option value="Cartão de Crédito">Cartão de Crédito</option>
                    <option value="Cartão de Débito">Cartão de Débito</option>
                    <option value="Dinheiro">Dinheiro</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">
                  Valor Pago (R$)
                </label>
                <input
                  type="number"
                  required
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-black font-bold"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewPaymentModal(false)}
                  className="flex-1 py-3 rounded-full bg-gray-100 text-xs font-semibold text-gray-700 hover:bg-gray-200 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-full bg-black text-white text-xs font-semibold hover:bg-gray-800 transition-all shadow-md"
                >
                  Confirmar & Lançar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
