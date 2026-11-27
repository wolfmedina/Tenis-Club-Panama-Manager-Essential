import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronRight,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Shield,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BrandLogo } from '../VisualAssets';
import type { Role } from '../../types/tennis';

export const AdminLoginView: React.FC = () => {
  const { loginDemo } = useApp();

  const [email, setEmail] = useState('admin.general@tenisclub.pa');
  const [password, setPassword] = useState('Essential2K2026');
  const [showPass, setShowPass] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState('');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !email.includes('@')) {
      setError('Ingresa un correo de demostración válido.');
      return;
    }
    // Default to general admin if general email, otherwise sede admin
    if (email.toLowerCase().includes('sede') || email.toLowerCase().includes('carlos')) {
      loginDemo('admin');
    } else {
      loginDemo('superadmin');
    }
  };

  const handleQuickAccess = (rol: Role) => {
    loginDemo(rol);
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#121C30] text-white">
      {/* Left Column: High-Impact Visual Hero */}
      <div className="lg:w-7/12 relative flex flex-col justify-between p-8 sm:p-12 overflow-hidden bg-gradient-to-br from-[#121C30] via-[#182642] to-[#121B2F]">
        {/* Background Tennis Photography */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 overflow-hidden"
        >
          <img
            src="/assets/photos/fondos/bienvenida.webp"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#121C30]/90 via-[#16233B]/70 to-[#121C30]/90" />
          <div className="absolute inset-0 bg-radial from-transparent via-[#121C30]/30 to-[#121C30]/90" />
        </div>

        {/* Corporate Diagonal Lime Accent */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-16 -right-16 w-32 h-96 bg-gradient-to-b from-[#ACD638]/40 via-[#ACD638]/10 to-transparent rotate-45 blur-2xl"
        />

        {/* Top Brand Wordmark */}
        <div className="relative z-10 flex items-center gap-3">
          <BrandLogo size="md" className="h-12 w-auto drop-shadow-md" />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-base tracking-wider uppercase text-white block">
                TENIS CLUB MANAGER
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#ACD638] text-[#121C30] text-[10px] font-black uppercase tracking-wider">
                ESSENTIAL 2K
              </span>
            </div>
            <span className="text-xs text-[#ACD638] font-bold block tracking-wide mt-0.5">
              DEMOSTRACIÓN COMERCIAL · PAQUETE DE US$ 2.000
            </span>
          </div>
        </div>

        {/* Center Presentation */}
        <div className="relative z-10 my-auto py-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-[#ACD638]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Versión Comercial Optimizada para Clubes de Tenis</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Gestión esencial, ágil y rentable para tus canchas de tenis.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Essential 2K simplifica las operaciones del club: calendario visual de disponibilidad en tiempo real, validación manual de pagos por Yappy y transferencias bancarias, y control directo de sedes sin intermediación financiera.
          </p>

          {/* Highlights 3 Pillars */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <span className="text-xs font-bold text-white block">Operaciones</span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                3 sedes, canchas con tarifas &gt; B/. 0.00 y bloqueo manual
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <span className="text-xs font-bold text-[#ACD638] block">Validación Manual</span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Bandeja de comprobantes Yappy/ACH con aprobación y liberación
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <span className="text-xs font-bold text-white block">Sin Comisiones</span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                El 100% de los pagos de canchas va directo a la cuenta de cada sede
              </span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-4">
          <span>ESSENTIAL 2K — DEMOSTRACIÓN</span>
          <span>Panamá · US$ 2.000</span>
        </div>
      </div>

      {/* Right Column: Direct Demo Access & Credentials */}
      <div className="lg:w-5/12 bg-[#F4F6F9] text-[#1E2B45] p-6 sm:p-12 flex flex-col justify-center">
        <div className="max-w-md w-full mx-auto space-y-6">
          <div>
            <div className="inline-block px-2.5 py-1 rounded-md bg-[#273758] text-[#ACD638] text-[10px] font-black uppercase tracking-wider mb-2">
              DEMOSTRACIÓN COMERCIAL
            </div>
            <h2 className="text-2xl font-extrabold text-[#1E2B45] tracking-tight">
              Acceso a la Demostración
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Explora directamente la plataforma con uno de los dos perfiles administrativos:
            </p>
          </div>

          {/* Quick Demo Access Cards (Requirement 12) */}
          <div className="space-y-3">
            {/* Profile 1: Administrador General */}
            <button
              type="button"
              onClick={() => handleQuickAccess('superadmin')}
              className="w-full text-left p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#ACD638] hover:shadow-lg transition cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#273758] text-[#ACD638] flex items-center justify-center shrink-0 shadow-sm">
                  <Globe className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-[#1E2B45] block group-hover:text-[#273758]">
                      Administrador General
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-100 text-[9.5px] font-bold text-slate-600">
                      Acceso Total
                    </span>
                  </div>
                  <span className="text-[11.5px] text-slate-500 block mt-0.5 leading-snug">
                    Control global de las 3 sedes, 9 canchas, afiliaciones de clubes y reportes consolidados.
                  </span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#4B6B10] shrink-0 ml-2 transition" />
            </button>

            {/* Profile 2: Administrador de Sede */}
            <button
              type="button"
              onClick={() => handleQuickAccess('admin')}
              className="w-full text-left p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#ACD638] hover:shadow-lg transition cursor-pointer flex items-center justify-between group"
            >
              <div className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#ACD638] text-[#16223B] flex items-center justify-center shrink-0 shadow-sm font-black">
                  <Shield className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs sm:text-sm font-extrabold text-[#1E2B45] block group-hover:text-[#273758]">
                      Administrador de Sede
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-[#ACD638]/20 text-[9.5px] font-extrabold text-[#4B6B10]">
                      Tenis Club Panamá
                    </span>
                  </div>
                  <span className="text-[11.5px] text-slate-500 block mt-0.5 leading-snug">
                    Carlos Morales · Gestión de canchas locales, reservas y validación manual de comprobantes.
                  </span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#4B6B10] shrink-0 ml-2 transition" />
            </button>
          </div>

          <div className="relative flex items-center gap-3 text-xs text-slate-400 my-2">
            <span className="flex-1 h-px bg-slate-200" />
            <span className="uppercase text-[10px] font-bold tracking-wider">O ingresa con credenciales demo</span>
            <span className="flex-1 h-px bg-slate-200" />
          </div>

          {/* Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-3.5 text-xs">
            {error && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-bold">
                {error}
              </div>
            )}

            <div>
              <label className="font-bold text-slate-700 block mb-1">Correo de Demostración</label>
              <div className="flex items-center bg-white rounded-xl border border-slate-200 px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#ACD638]">
                <Mail className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin.general@tenisclub.pa"
                  className="w-full bg-transparent text-xs font-semibold text-[#1E2B45] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Contraseña</label>
              <div className="flex items-center bg-white rounded-xl border border-slate-200 px-3 py-2.5 focus-within:ring-2 focus-within:ring-[#ACD638]">
                <Lock className="w-4 h-4 text-slate-400 mr-2.5 shrink-0" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-transparent text-xs font-semibold text-[#1E2B45] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPass ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="accent-[#ACD638]"
                />
                <span>Recordar sesión demo</span>
              </label>

              <span className="text-[#5E8210] font-bold">
                Clave demo: Essential2K2026
              </span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold text-xs sm:text-sm shadow-md transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Ingresar al Panel de Demostración</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
