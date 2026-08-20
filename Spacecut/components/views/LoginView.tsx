'use client';

import React, { useState } from 'react';
import { UserAccount, Tenant } from '@/lib/types';

interface LoginViewProps {
  users: UserAccount[];
  tenants?: Tenant[];
  onLoginSuccess: (user: UserAccount) => void;
}

export default function LoginView({ users, tenants = [], onLoginSuccess }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [resetEmailInput, setResetEmailInput] = useState('');
  const [resetFeedback, setResetFeedback] = useState('');

  const validateTenantStatus = (user: UserAccount): boolean => {
    if (user.role === 'SUPER_ADMIN' || !user.tenantId) {
      return true;
    }

    const tenant = tenants.find((t) => t.id === user.tenantId);
    if (!tenant) return true;

    if (tenant.status === 'CANCELADO') {
      setErrorMessage(
        `Acesso Bloqueado: A assinatura do salão "${tenant.name}" está CANCELADA. Entre em contato com o suporte para reativar o plano.`
      );
      return false;
    }

    if (tenant.status === 'PAUSADO') {
      setErrorMessage(
        `Acesso Suspenso: A assinatura do salão "${tenant.name}" está PAUSADA. Entre em contato com o suporte para reativar a conta.`
      );
      return false;
    }

    return true;
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    setTimeout(() => {
      const cleanEmail = email.trim().toLowerCase();
      const foundUser = users.find(
        (u) => u.email.toLowerCase() === cleanEmail
      );

      if (!foundUser) {
        setErrorMessage('E-mail não cadastrado no sistema.');
        setIsLoading(false);
        return;
      }

      if (!foundUser.active) {
        setErrorMessage('Esta conta está desativada. Entre em contato com o suporte.');
        setIsLoading(false);
        return;
      }

      const expectedPass = foundUser.initialPassword || 'Pass123!Master';
      if (password !== expectedPass) {
        setErrorMessage('Senha incorreta. Verifique os dados e tente novamente.');
        setIsLoading(false);
        return;
      }

      // Check Tenant Subscription Status
      if (!validateTenantStatus(foundUser)) {
        setIsLoading(false);
        return;
      }

      setIsLoading(false);
      onLoginSuccess(foundUser);
    }, 400);
  };

  const handleQuickLogin = (demoUserEmail: string) => {
    const user = users.find((u) => u.email.toLowerCase() === demoUserEmail.toLowerCase());
    if (user) {
      setEmail(user.email);
      setPassword(user.initialPassword || 'Pass123!Master');
      setErrorMessage('');
      setIsLoading(true);
      setTimeout(() => {
        setIsLoading(false);
        onLoginSuccess(user);
      }, 300);
    }
  };

  const handleForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = resetEmailInput.trim().toLowerCase();
    const match = users.find((u) => u.email.toLowerCase() === clean);

    if (match) {
      setResetFeedback(
        `Sua senha cadastrada no sistema é: "${match.initialPassword || 'SpaceCut2026!Master'}".`
      );
    } else {
      setResetFeedback(
        'E-mail não localizado no banco de dados. Verifique a digitação.'
      );
    }
  };

  return (
    <div className="min-h-screen w-full relative flex flex-col justify-center items-center p-4 sm:p-6 overflow-hidden font-sans">
      {/* Realistic Barbershop Background Image with Dark Vignette & Gradient Overlay */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=1920&q=80"
          alt="Barbershop Realistic Interior"
          className="w-full h-full object-cover object-center scale-105 filter brightness-75 contrast-110"
        />
        {/* Dark Ambient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-900/60 backdrop-blur-[2px]"></div>
      </div>

      {/* Main Login Card with Glassmorphism */}
      <div className="w-full max-w-md bg-white/95 backdrop-blur-md border border-white/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative z-10 space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-black text-white shadow-md mb-2">
            <span className="material-symbols-outlined text-[24px]">content_cut</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-gray-900">
            spacecut<span className="text-gray-400 font-light">.</span>
          </h1>
          <p className="text-xs text-gray-500 font-medium">
            Acesso Restrito ao Sistema de Gestão SaaS & RBAC
          </p>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl p-3.5 text-xs flex items-center gap-2">
            <span className="material-symbols-outlined text-rose-600 text-[18px]">error</span>
            <span className="font-semibold">{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-gray-700 block mb-1.5">
              E-mail de Acesso
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                mail
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu.email@salao.com"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3 pl-10 pr-4 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-black font-mono transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="text-xs font-semibold text-gray-700">
                Senha de Acesso
              </label>
              <button
                type="button"
                onClick={() => {
                  setResetFeedback('');
                  setShowForgotPasswordModal(true);
                }}
                className="text-[11px] text-gray-600 hover:text-black font-semibold underline"
              >
                Esqueceu a senha?
              </button>
            </div>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 text-[18px]">
                lock
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3 pl-10 pr-10 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:bg-white focus:ring-1 focus:ring-black font-mono transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-black"
              >
                <span className="material-symbols-outlined text-[18px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-2xl bg-black hover:bg-gray-800 text-white font-extrabold text-xs transition-all shadow-md flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
          >
            {isLoading ? (
              <span className="inline-block animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></span>
            ) : (
              <>
                <span className="material-symbols-outlined text-[18px]">login</span>
                Entrar no Sistema
              </>
            )}
          </button>
        </form>

        {/* Helper Footer for Demo Credentials */}
        <div className="pt-4 border-t border-gray-100 text-center space-y-1">
          <p className="text-[11px] font-medium text-gray-500">
            Contas de teste registradas no sistema:
          </p>
          <div className="bg-gray-50 p-2.5 rounded-2xl border border-gray-100 text-[10px] font-mono text-gray-600 text-left space-y-1">
            <div><strong className="text-gray-900">Super Admin:</strong> admin@saasplatform.com | Admin123!SaaS</div>
            <div><strong className="text-gray-900">Dono Ativo:</strong> mestre@spacecut.com.br | SpaceCut2026!Master</div>
            <div><strong className="text-gray-900">Barbeiro Ativo:</strong> marcos@spacecut.com.br | Marcos123!Cut</div>
            <div><strong className="text-rose-600">Dono Cancelado:</strong> bruno@retrocut.com.br | Retro123!Cancel</div>
          </div>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-sm w-full space-y-4 border border-gray-100 shadow-2xl">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <span className="material-symbols-outlined text-black">key</span>
                Recuperação de Senha
              </h3>
              <button
                onClick={() => setShowForgotPasswordModal(false)}
                className="text-gray-400 hover:text-black"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <p className="text-xs text-gray-500 leading-relaxed">
              Digite o seu e-mail cadastrado para consultar a senha de acesso da sua conta no sistema.
            </p>

            <form onSubmit={handleForgotPassword} className="space-y-3">
              <input
                type="email"
                required
                value={resetEmailInput}
                onChange={(e) => setResetEmailInput(e.target.value)}
                placeholder="seu.email@salao.com"
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl p-3 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-black font-mono"
              />

              {resetFeedback && (
                <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-mono font-medium">
                  {resetFeedback}
                </div>
              )}

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForgotPasswordModal(false)}
                  className="flex-1 py-2.5 rounded-full bg-gray-100 text-xs text-gray-700 font-semibold hover:bg-gray-200"
                >
                  Fechar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-full bg-black text-white text-xs font-bold hover:bg-gray-800 transition-all shadow-md"
                >
                  Consultar Senha
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
