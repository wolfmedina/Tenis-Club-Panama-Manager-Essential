import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Mail,
  Shield,
  Sparkles,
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
    const lower = email.toLowerCase();
    if (lower.includes('recepcion')) loginDemo('recepcion');
    else if (lower.includes('finanzas')) loginDemo('finanzas');
    else if (lower.includes('mantenimiento')) loginDemo('mantenimiento');
    else if (lower.includes('instructor') || lower.includes('vega')) loginDemo('instructor');
    else if (lower.includes('sede') || lower.includes('carlos')) loginDemo('admin');
    else loginDemo('superadmin');
  };

  const handleQuickAccess = (rol: Role) => {
    loginDemo(rol);
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#121C30] text-white">
      {/* Left Column: Visual Hero */}
      <div className="lg:w-7/12 relative flex flex-col justify-between p-6 sm:p-12 overflow-hidden bg-gradient-to-br from-[#121C30] via-[#182642] to-[#121B2F]">
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 overflow-hidden"
        >
          <img
            src="/assets/photos/fondos/bienvenida.webp"
            alt=""
            aria-hidden="true"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center opacity-30 scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#121C30]/90 via-[#16233B]/70 to-[#121C30]/90" />
          <div className="absolute inset-0 bg-radial from-transparent via-[#121C30]/30 to-[#121C30]/90" />
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute -top-16 -right-16 w-32 h-96 bg-gradient-to-b from-[#ACD638]/40 via-[#ACD638]/10 to-transparent rotate-45 blur-2xl"
        />

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <BrandLogo size="md" className="h-11 sm:h-12 w-auto drop-shadow-md" />
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-extrabold text-sm sm:text-base tracking-wider uppercase text-white block">
                TENIS CLUB MANAGER
              </span>
              <span className="px-2 py-0.5 rounded bg-[#ACD638] text-[#121C30] text-[10px] font-black uppercase tracking-wider">
                ESSENTIAL V2
              </span>
            </div>
            <span className="text-xs text-[#ACD638] font-bold block tracking-wide mt-0.5">
              DEMOSTRACIÓN COMERCIAL · USD · PANAMÁ
            </span>
          </div>
        </div>

        {/* Center Copy */}
        <div className="relative z-10 my-auto py-8 sm:py-10 max-w-xl space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/10 backdrop-blur-md border border-white/15 text-xs font-semibold text-[#ACD638]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Gestión Operativa, Deportiva y Financiera en USD</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold text-white tracking-tight leading-tight">
            Control integral para tus sedes, canchas, ligas internas y pagos.
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
            Tenis Club Manager Essential V2 centraliza agenda de canchas, lista de espera sin cobro automático, validación manual de Yappy/ACH, expediente deportivo de jugadores y ranking interno sin intermediación financiera.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <span className="text-xs font-bold text-white block">Operación y Espera</span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                3 sedes, 9 canchas en USD (&gt; $0.00) y liberación ordenada por turno
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <span className="text-xs font-bold text-[#ACD638] block">Deportivo y Ranking</span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Partidos, resultados con disputa, comunidad y logros básicos
              </span>
            </div>
            <div className="p-3.5 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
              <span className="text-xs font-bold text-white block">Pagos en USD</span>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Validación manual Yappy/ACH directo a la cuenta de cada sede
              </span>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-4">
          <span>ESSENTIAL 2K V2 — DEMOSTRACIÓN</span>
          <span>America/Panama · USD</span>
        </div>
      </div>

      {/* Right Column: Role Access & Demo Form */}
      <div className="lg:w-5/12 bg-[#F4F6F9] text-[#1E2B45] p-5 sm:p-10 flex flex-col justify-center">
        <div className="max-w-md w-full mx-auto space-y-5">
          <div>
            <div className="inline-block px-2.5 py-1 rounded-md bg-[#273758] text-[#ACD638] text-[10px] font-black uppercase tracking-wider mb-2">
              ACCESO RBAC DEMOSTRATIVO
            </div>
            <h2 className="text-2xl font-extrabold text-[#1E2B45] tracking-tight">
              Acceso a la Plataforma
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Elige un perfil administrativo para evaluar permisos reales por rol:
            </p>
          </div>

          <div className="space-y-2.5">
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
                    <span className="text-xs sm:text-sm font-extrabold text-[#1E2B45] block">
                      Administrador General
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-[9.5px] font-bold text-slate-600">
                      Acceso Total
                    </span>
                  </div>
                  <span className="text-[11.5px] text-slate-500 block mt-0.5 leading-snug">
                    Control global de 3 sedes, políticas, afiliaciones y reportes en USD.
                  </span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#4B6B10] shrink-0 ml-2 transition" />
            </button>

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
                    <span className="text-xs sm:text-sm font-extrabold text-[#1E2B45] block">
                      Administrador de Sede
                    </span>
                    <span className="px-2 py-0.5 rounded bg-[#ACD638]/20 text-[9.5px] font-extrabold text-[#4B6B10]">
                      Tenis Club Panamá
                    </span>
                  </div>
                  <span className="text-[11.5px] text-slate-500 block mt-0.5 leading-snug">
                    Carlos Morales · Operación local, lista de espera y validación de comprobantes.
                  </span>
                </div>
              </div>
              <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-[#4B6B10] shrink-0 ml-2 transition" />
            </button>

            {/* Compact Operational Role Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
              {(
                [
                  { rol: 'recepcion', label: 'Recepción' },
                  { rol: 'finanzas', label: 'Finanzas' },
                  { rol: 'mantenimiento', label: 'Mantenimiento' },
                  { rol: 'instructor', label: 'Instructor' },
                ] as { rol: Role; label: string }[]
              ).map((r) => (
                <button
                  key={r.rol}
                  type="button"
                  onClick={() => handleQuickAccess(r.rol)}
                  className="py-2 px-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#273758] text-[11px] font-bold text-[#273758] hover:bg-slate-50 transition cursor-pointer text-center"
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex items-center gap-3 text-xs text-slate-400 my-1">
            <span className="flex-1 h-px bg-slate-200" />
            <span className="uppercase text-[10px] font-bold tracking-wider">O credenciales demo</span>
            <span className="flex-1 h-px bg-slate-200" />
          </div>

          <form onSubmit={handleLoginSubmit} className="space-y-3 text-xs">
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

              <span className="text-[#5E8210] font-bold">Clave: Essential2K2026</span>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-[#273758] hover:bg-[#1f2d47] text-white font-extrabold text-xs sm:text-sm shadow-md transition cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Ingresar al Panel Administrativo</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
