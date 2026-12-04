import React, { useState, useRef, useEffect } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Lock,
  LogOut,
  MapPin,
  Menu,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandLogo, PlayerAvatar } from './VisualAssets';
import type { NavFilterIntent, Role } from '../types/tennis';
import { formatUSD } from '../utils/tennisLogic';

interface HeaderBarProps {
  onToggleSidebar?: () => void;
  onNavigateModule?: (module: string, intent?: NavFilterIntent) => void;
}

const ROLE_OPTIONS: { rol: Role; label: string; desc: string }[] = [
  { rol: 'superadmin', label: 'Administrador General', desc: 'Acceso total a 3 sedes, políticas y afiliaciones' },
  { rol: 'admin', label: 'Administrador de Sede', desc: 'Carlos Morales · Tenis Club Panamá' },
  { rol: 'recepcion', label: 'Recepción / Operación', desc: 'Agenda, lista de espera, pagos y check-in' },
  { rol: 'finanzas', label: 'Finanzas y Reportes', desc: 'Validación manual e ingresos (sin notas deportivas)' },
  { rol: 'mantenimiento', label: 'Mantenimiento', desc: 'Canchas, bloqueos e incidencias técnicas' },
  { rol: 'instructor', label: 'Instructor Autorizado', desc: 'Solo sus clases y seguimiento autorizado' },
];

export const HeaderBar: React.FC<HeaderBarProps> = ({
  onToggleSidebar,
  onNavigateModule,
}) => {
  const {
    state,
    currentUser,
    activeSede,
    pendingReceiptsCount,
    pendingAttentionCount,
    hasPermission,
    switchSede,
    switchRole,
    resetDemoData,
    markAllNotificationsRead,
    logout,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [showSedeMenu, setShowSedeMenu] = useState(false);
  const [showNotifsMenu, setShowNotifsMenu] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const sedeRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (sedeRef.current && !sedeRef.current.contains(e.target as Node)) {
        setShowSedeMenu(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setShowNotifsMenu(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = state.notificaciones.filter(
    (n) => !n.leida && (n.usuarioId === currentUser.id || n.usuarioId === 'ALL')
  ).length;

  const userNotifications = state.notificaciones.filter(
    (n) => n.usuarioId === currentUser.id || n.usuarioId === 'ALL'
  );

  const searchResults = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return null;

    const matchedUsers = hasPermission('jugadores')
      ? state.usuarios
          .filter(
            (u) =>
              u.rol === 'jugador' &&
              (u.nombre.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))
          )
          .slice(0, 4)
      : [];

    const matchedReservas = hasPermission('calendario')
      ? state.reservas
          .filter(
            (r) =>
              r.codigo.toLowerCase().includes(q) ||
              r.participantes.some((p) => p.toLowerCase().includes(q))
          )
          .slice(0, 4)
      : [];

    const matchedCanchas = hasPermission('canchas')
      ? state.canchas
          .filter((c) => c.nombre.toLowerCase().includes(q) || c.superficie.toLowerCase().includes(q))
          .slice(0, 3)
      : [];

    const matchedPartidos = hasPermission('partidos')
      ? state.partidos
          .filter((p) => !p.privadoExterno && p.titulo.toLowerCase().includes(q))
          .slice(0, 3)
      : [];

    const matchedClases = hasPermission('clases_instructores')
      ? state.clases.filter((cl) => cl.titulo.toLowerCase().includes(q)).slice(0, 3)
      : [];

    return {
      users: matchedUsers,
      reservas: matchedReservas,
      canchas: matchedCanchas,
      partidos: matchedPartidos,
      clases: matchedClases,
    };
  }, [searchQuery, state, hasPermission]);

  const initials = currentUser.nombre
    .split(' ')
    .map((w) => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const roleInfo = ROLE_OPTIONS.find((r) => r.rol === currentUser.rol);
  const roleLabel = roleInfo?.label || 'Usuario';
  const canSwitchAnySede = currentUser.rol === 'superadmin' || currentUser.rol === 'finanzas';

  return (
    <header className="sticky top-0 z-30 w-full bg-[#18243E] text-white border-b border-white/10 shadow-md shrink-0">
      <div className="w-full px-3 sm:px-6 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Menu Trigger + Brand */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Alternar menú lateral"
            className="p-2 -ml-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2">
            <BrandLogo size="sm" className="h-8 sm:h-9 w-auto drop-shadow-sm" />
            <div className="hidden lg:flex items-center gap-2">
              <span className="font-extrabold text-sm tracking-wider uppercase text-white whitespace-nowrap">
                TENIS CLUB MANAGER
              </span>
              <span className="text-[10px] font-bold text-[#ACD638] uppercase tracking-wider">
                Essential V2 · USD
              </span>
            </div>
          </div>
        </div>

        {/* Center: Global Search Input */}
        <div className="flex-1 max-w-md mx-1 sm:mx-2 relative">
          <div className="relative">
            <Search className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchModal(true);
              }}
              onFocus={() => setShowSearchModal(true)}
              placeholder="Buscar reserva, jugador, partido..."
              className="w-full pl-8 sm:pl-9 pr-8 py-1.5 sm:py-2 rounded-xl bg-white/10 hover:bg-white/15 focus:bg-white focus:text-[#18243E] text-white text-xs placeholder:text-slate-300 border border-white/10 focus:outline-none focus:ring-2 focus:ring-[#ACD638] transition"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchModal(false);
                }}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Search Flyout */}
          {showSearchModal && searchResults && (
            <div className="fixed sm:absolute left-3 right-3 sm:left-0 sm:right-0 top-15 sm:top-full sm:mt-2 bg-white rounded-2xl shadow-2xl border border-slate-200 text-[#1E2B45] p-3 max-h-[70vh] overflow-y-auto z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Coincidencias para &quot;{searchQuery}&quot;
                </span>
                <button
                  type="button"
                  onClick={() => setShowSearchModal(false)}
                  className="text-xs text-slate-500 hover:text-slate-700 font-semibold cursor-pointer"
                >
                  Cerrar
                </button>
              </div>

              {searchResults.users.length === 0 &&
              searchResults.reservas.length === 0 &&
              searchResults.canchas.length === 0 &&
              searchResults.partidos.length === 0 &&
              searchResults.clases.length === 0 ? (
                <p className="py-5 text-center text-xs text-slate-500">
                  Sin resultados visibles para tu rol actual.
                </p>
              ) : (
                <div className="space-y-3">
                  {searchResults.users.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#273758] mb-1">Jugadores</p>
                      <div className="space-y-1">
                        {searchResults.users.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => {
                              onNavigateModule?.('jugadores', { search: u.nombre });
                              setShowSearchModal(false);
                            }}
                            className="w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <PlayerAvatar nombre={u.nombre} seed={u.avatarSeed} size="xs" />
                              <div className="min-w-0">
                                <span className="font-bold text-[#1E2B45] block truncate">
                                  {u.nombre}
                                </span>
                                <span className="text-[10px] text-slate-400 truncate block">
                                  {u.categoria} · {u.nivel}
                                </span>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.reservas.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#273758] mb-1">Reservas</p>
                      <div className="space-y-1">
                        {searchResults.reservas.map((r) => (
                          <button
                            key={r.id}
                            type="button"
                            onClick={() => {
                              onNavigateModule?.('calendario');
                              setShowSearchModal(false);
                            }}
                            className="w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs gap-2"
                          >
                            <div className="truncate">
                              <span className="font-mono font-bold text-[#273758]">{r.codigo}</span>
                              <span className="text-[11px] text-slate-500 ml-2">
                                {r.participantes[0]} · {r.fecha}
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-[#ACD638]/20 text-[10px] font-bold text-[#4B6B10] shrink-0">
                              {r.estado}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.partidos.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#273758] mb-1">Partidos</p>
                      <div className="space-y-1">
                        {searchResults.partidos.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => {
                              onNavigateModule?.('partidos', { search: p.titulo });
                              setShowSearchModal(false);
                            }}
                            className="w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs"
                          >
                            <span className="font-semibold text-[#1E2B45] truncate">{p.titulo}</span>
                            <span className="text-[10px] text-slate-500 shrink-0 ml-2">
                              {p.tipo} · {p.fecha}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.canchas.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#273758] mb-1">Canchas</p>
                      <div className="space-y-1">
                        {searchResults.canchas.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              onNavigateModule?.('canchas');
                              setShowSearchModal(false);
                            }}
                            className="w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs"
                          >
                            <span className="font-semibold text-[#1E2B45]">{c.nombre}</span>
                            <span className="text-[10px] font-bold text-[#273758] tabular-nums">
                              {formatUSD(c.precioHora, false)}/h
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {searchResults.clases.length > 0 && (
                    <div>
                      <p className="text-[11px] font-bold text-[#273758] mb-1">Clases</p>
                      <div className="space-y-1">
                        {searchResults.clases.map((cl) => (
                          <button
                            key={cl.id}
                            type="button"
                            onClick={() => {
                              onNavigateModule?.('clases_instructores');
                              setShowSearchModal(false);
                            }}
                            className="w-full text-left flex items-center justify-between p-2 rounded-xl hover:bg-slate-50 cursor-pointer text-xs"
                          >
                            <span className="font-semibold text-[#1E2B45] truncate">{cl.titulo}</span>
                            <span className="text-[10px] text-slate-400 shrink-0 ml-2">
                              {cl.fecha} {cl.horaInicio}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Quick Action, Sede Switcher, Attention Bell, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {pendingReceiptsCount > 0 && hasPermission('validacion_pagos') && (
            <button
              type="button"
              onClick={() => onNavigateModule?.('validacion_pagos', { estado: 'PENDIENTES' })}
              title="Comprobantes pendientes de validación manual"
              className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ACD638] text-[#121C30] hover:bg-[#b8e242] transition cursor-pointer text-xs font-black shadow-sm"
            >
              <CreditCard className="w-3.5 h-3.5" />
              <span className="tabular-nums">{pendingReceiptsCount} por validar</span>
            </button>
          )}

          {/* Sede Switcher */}
          <div className="relative" ref={sedeRef}>
            <button
              type="button"
              onClick={() => setShowSedeMenu((v) => !v)}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold transition cursor-pointer border border-white/5"
            >
              <MapPin className="w-3.5 h-3.5 text-[#ACD638] shrink-0" />
              <span className="hidden md:inline max-w-[130px] truncate">{activeSede.nombre}</span>
              <span className="md:hidden text-[11px]">Sede</span>
              <ChevronDown className="w-3 h-3 text-slate-300" />
            </button>

            {showSedeMenu && (
              <div className="fixed sm:absolute right-3 sm:right-0 top-15 sm:top-full sm:mt-2 w-72 max-w-[92vw] bg-white rounded-2xl shadow-xl border border-slate-200 text-[#1E2B45] p-2 z-50">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2.5 py-1">
                  Sedes Participantes
                </p>
                <div className="space-y-1 mt-1">
                  {state.sedes.map((s) => {
                    const allowed =
                      canSwitchAnySede ||
                      !currentUser.autorizadoSedes ||
                      currentUser.autorizadoSedes.includes(s.id);
                    return (
                      <button
                        key={s.id}
                        type="button"
                        disabled={!allowed}
                        onClick={() => {
                          if (!allowed) return;
                          switchSede(s.id);
                          setShowSedeMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition ${
                          !allowed
                            ? 'opacity-45 cursor-not-allowed text-slate-400'
                            : s.id === activeSede.id
                              ? 'bg-[#ACD638]/20 text-[#273758] font-bold cursor-pointer'
                              : 'hover:bg-slate-50 text-slate-700 cursor-pointer'
                        }`}
                      >
                        <div className="truncate">
                          <span className="block truncate">{s.nombre}</span>
                          <span className="text-[10px] text-slate-400 block font-normal">
                            {s.distrito}, {s.provincia} · {s.tipo}
                          </span>
                        </div>
                        {!allowed ? (
                          <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
                        ) : (
                          s.id === activeSede.id && (
                            <CheckCircle2 className="w-4 h-4 text-[#4B6B10] shrink-0 ml-1" />
                          )
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Dropdown */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              onClick={() => {
                setShowNotifsMenu((v) => !v);
                if (!showNotifsMenu) markAllNotificationsRead();
              }}
              aria-label="Notificaciones y cola de atención"
              className="relative p-2 rounded-xl text-slate-200 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {(unreadCount > 0 || pendingAttentionCount > 0) && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#ACD638] ring-2 ring-[#18243E]" />
              )}
            </button>

            {showNotifsMenu && (
              <div className="fixed sm:absolute right-3 sm:right-0 top-15 sm:top-full sm:mt-2 w-80 sm:w-96 max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-slate-200 text-[#1E2B45] p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-[#273758]" />
                    <span className="text-xs font-bold text-[#1E2B45]">
                      Cola de Atención ({pendingAttentionCount} pendientes)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      markAllNotificationsRead();
                      onNavigateModule?.('notificaciones');
                      setShowNotifsMenu(false);
                    }}
                    className="text-[11px] font-bold text-[#4B6B10] hover:underline cursor-pointer"
                  >
                    Ver cola completa
                  </button>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {userNotifications.slice(0, 6).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        if (n.moduloDestino && hasPermission(n.moduloDestino)) {
                          onNavigateModule?.(n.moduloDestino);
                        } else {
                          onNavigateModule?.('notificaciones');
                        }
                        setShowNotifsMenu(false);
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition text-xs space-y-0.5 cursor-pointer"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-[#1E2B45] truncate">{n.titulo}</span>
                        <span className="text-[10px] text-slate-400 shrink-0">{n.fechaTexto}</span>
                      </div>
                      <p className="text-slate-600 text-[11px] leading-relaxed">{n.mensaje}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Profile & 6-Role Switcher */}
          <div className="relative" ref={userRef}>
            <button
              type="button"
              onClick={() => setShowUserMenu((v) => !v)}
              className="flex items-center gap-2 pl-1 pr-1.5 py-1 rounded-xl hover:bg-white/10 transition cursor-pointer"
            >
              <div className="w-8 h-8 rounded-full bg-[#ACD638] text-[#16223B] font-extrabold text-xs flex items-center justify-center shadow-sm shrink-0">
                {initials}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <span className="block text-xs font-bold text-white truncate max-w-[125px]">
                  {currentUser.nombre}
                </span>
                <span className="block text-[10px] text-slate-300 font-medium">{roleLabel}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </button>

            {showUserMenu && (
              <div className="fixed sm:absolute right-3 sm:right-0 top-15 sm:top-full sm:mt-2 w-80 max-w-[92vw] bg-white rounded-2xl shadow-2xl border border-slate-200 text-[#1E2B45] p-3 z-50 space-y-3 max-h-[82vh] overflow-y-auto">
                <div className="pb-2 border-b border-slate-100 flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-[#ACD638] text-[#16223B] font-extrabold text-sm flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="truncate">
                    <p className="text-xs font-bold text-[#1E2B45] truncate">{currentUser.nombre}</p>
                    <p className="text-[11px] text-slate-400 truncate">{currentUser.email}</p>
                    <span className="inline-block mt-0.5 px-2 py-0.5 rounded bg-slate-100 text-[9.5px] font-extrabold text-[#273758]">
                      {roleLabel}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                    Cambiar Rol Operativo (RBAC Demo)
                  </p>
                  <div className="space-y-1">
                    {ROLE_OPTIONS.map((opt) => {
                      const active = currentUser.rol === opt.rol;
                      return (
                        <button
                          key={opt.rol}
                          type="button"
                          onClick={() => {
                            switchRole(opt.rol);
                            setShowUserMenu(false);
                          }}
                          className={`w-full text-left px-2.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between transition cursor-pointer ${
                            active
                              ? 'bg-[#ACD638] text-[#16223B] font-black'
                              : 'hover:bg-slate-100 text-slate-700'
                          }`}
                        >
                          <div className="min-w-0 pr-2">
                            <span className="block truncate">{opt.label}</span>
                            <span
                              className={`block text-[10px] font-normal truncate ${
                                active ? 'text-[#16223B]/80' : 'text-slate-500'
                              }`}
                            >
                              {opt.desc}
                            </span>
                          </div>
                          {active && <CheckCircle2 className="w-4 h-4 text-[#16223B] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      resetDemoData();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
                    <span>Reiniciar datos de demostración</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5 text-rose-500" />
                    <span>Salir a pantalla de acceso</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
