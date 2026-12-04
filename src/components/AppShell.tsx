import React, { useEffect, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  Medal,
  Settings,
  Swords,
  Trophy,
  Users,
  Users2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { AdminModule, NavFilterIntent } from '../types/tennis';
import { HeaderBar } from './HeaderBar';
import { BrandLogo } from './VisualAssets';
import { AdminLoginView } from './views/AdminLoginView';
import { AdminDashboardView } from './views/admin/AdminDashboardView';
import { AdminCalendarView } from './views/admin/AdminCalendarView';
import { AdminFacilitiesView } from './views/admin/AdminFacilitiesView';
import { AdminCourtsView } from './views/admin/AdminCourtsView';
import { AdminWaitlistView } from './views/admin/AdminWaitlistView';
import { AdminPlayersView } from './views/admin/AdminPlayersView';
import { AdminMatchesView } from './views/admin/AdminMatchesView';
import { AdminResultsRankingView } from './views/admin/AdminResultsRankingView';
import { AdminCommunityView } from './views/admin/AdminCommunityView';
import { AdminAchievementsView } from './views/admin/AdminAchievementsView';
import { AdminClassesInstructorsView } from './views/admin/AdminClassesInstructorsView';
import { AdminPaymentValidationView } from './views/admin/AdminPaymentValidationView';
import { AdminReportsView } from './views/admin/AdminReportsView';
import { AdminAttentionView } from './views/admin/AdminAttentionView';
import { AdminSettingsView } from './views/admin/AdminSettingsView';
import { NewBookingModal } from './modals/NewBookingModal';

export const AppShell: React.FC = () => {
  const {
    state,
    currentUser,
    activeSede,
    toast,
    pendingReceiptsCount,
    pendingResultsCount,
    pendingWaitlistCount,
    pendingAttentionCount,
    hasPermission,
  } = useApp();

  const [activeModule, setActiveModule] = useState<AdminModule>('dashboard');
  const [navFilterIntent, setNavFilterIntent] = useState<NavFilterIntent | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showNewBookingModal, setShowNewBookingModal] = useState(false);

  // Redirect cleanly to dashboard if role switch revokes current module access
  useEffect(() => {
    if (state.isAuthenticated && !hasPermission(activeModule)) {
      setActiveModule('dashboard');
      setNavFilterIntent(null);
    }
  }, [activeModule, currentUser.rol, hasPermission, state.isAuthenticated]);

  const navigateTo = (mod: AdminModule, intent?: NavFilterIntent) => {
    if (!hasPermission(mod)) return;
    setActiveModule(mod);
    setNavFilterIntent(intent || null);
    setMobileSidebarOpen(false);
  };

  const navSections: {
    title: string;
    items: {
      id: AdminModule;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      badge?: number;
    }[];
  }[] = [
    {
      title: 'INICIO',
      items: [{ id: 'dashboard', label: 'Dashboard Operativo', icon: LayoutDashboard }],
    },
    {
      title: 'OPERACIÓN',
      items: [
        { id: 'calendario', label: 'Agenda y canchas', icon: Calendar },
        { id: 'instalaciones', label: 'Sedes e instalaciones', icon: Building2 },
        { id: 'canchas', label: 'Canchas y mantenimiento', icon: Trophy },
        {
          id: 'espera',
          label: 'Lista de espera',
          icon: Clock,
          badge: pendingWaitlistCount,
        },
      ],
    },
    {
      title: 'DEPORTIVO / JUGADORES',
      items: [
        { id: 'jugadores', label: 'Expediente jugador', icon: Users },
        { id: 'partidos', label: 'Partidos e historial', icon: Swords },
        {
          id: 'resultados_ranking',
          label: 'Resultados y ranking',
          icon: Medal,
          badge: pendingResultsCount,
        },
        { id: 'comunidad', label: 'Comunidad y moderación', icon: Users2 },
        { id: 'logros', label: 'Logros básicos', icon: Award },
      ],
    },
    {
      title: 'CLASES E INSTRUCTORES',
      items: [{ id: 'clases_instructores', label: 'Clases y seguimiento', icon: GraduationCap }],
    },
    {
      title: 'FINANZAS Y REPORTES',
      items: [
        {
          id: 'validacion_pagos',
          label: 'Validación manual',
          icon: CreditCard,
          badge: pendingReceiptsCount,
        },
        { id: 'reportes', label: 'Ingresos y retención', icon: BarChart3 },
      ],
    },
    {
      title: 'ATENCIÓN Y CONFIGURACIÓN',
      items: [
        {
          id: 'notificaciones',
          label: 'Cola de atención',
          icon: Bell,
          badge: pendingAttentionCount,
        },
        { id: 'configuracion', label: 'Configuración y políticas', icon: Settings },
      ],
    },
  ];

  const visibleSections = navSections
    .map((sec) => ({
      ...sec,
      items: sec.items.filter((item) => hasPermission(item.id)),
    }))
    .filter((sec) => sec.items.length > 0);

  if (!state.isAuthenticated) {
    return <AdminLoginView />;
  }

  return (
    <div className="h-screen w-full bg-[#F4F6F9] flex flex-row antialiased text-[#1E2B45] overflow-hidden selection:bg-[#ACD638] selection:text-[#16223B]">
      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 rounded-2xl px-4 py-3 text-xs font-extrabold shadow-2xl flex items-center gap-2 pointer-events-none max-w-[90vw] ${
            toast.tone === 'error'
              ? 'bg-rose-600 text-white'
              : toast.tone === 'info'
                ? 'bg-[#273758] text-white'
                : 'bg-[#ACD638] text-[#16223B]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="truncate sm:whitespace-normal">{toast.text}</span>
        </div>
      )}

      {/* Sidebar Overlay on Mobile */}
      {mobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-xs"
          onClick={() => setMobileSidebarOpen(false)}
        />
      )}

      {/* Left Sidebar */}
      <aside
        className={`fixed md:relative top-0 h-full z-50 md:z-30 bg-[#121C30] text-white flex flex-col justify-between shrink-0 transition-all duration-300 border-r border-white/5 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        } ${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
      >
        <div className="flex flex-col h-full justify-between overflow-hidden">
          {/* Top Brand & Navigation */}
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Sidebar Header Brand Lockup */}
            <div className="p-4 pb-3 flex items-center justify-between border-b border-white/10 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandLogo size="sm" className="h-9 w-auto drop-shadow-md shrink-0" />
                {!sidebarCollapsed && (
                  <div className="leading-tight min-w-0">
                    <span className="block font-extrabold text-xs uppercase tracking-wider text-white truncate">
                      TENIS CLUB MANAGER
                    </span>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="inline-block text-[9px] font-black text-[#121C30] bg-[#ACD638] px-1.5 py-0.2 rounded uppercase tracking-wider">
                        ESSENTIAL V2
                      </span>
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">
                        USD
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                aria-label="Cerrar menú"
                className="p-1.5 rounded-lg text-slate-400 hover:text-white md:hidden cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Navigation Sections */}
            <nav
              aria-label="Navegación principal"
              className="flex-1 overflow-y-auto px-3 py-3.5 space-y-4 no-scrollbar"
            >
              {visibleSections.map((sec) => (
                <div key={sec.title} className="space-y-1">
                  {!sidebarCollapsed ? (
                    <p className="px-3 text-[10px] font-extrabold tracking-wider text-slate-400 uppercase mb-1">
                      {sec.title}
                    </p>
                  ) : (
                    <div className="w-6 h-px bg-white/10 mx-auto my-2" />
                  )}

                  {sec.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeModule === item.id;
                    const hasBadge = Boolean(item.badge && item.badge > 0);

                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTo(item.id)}
                        title={item.label}
                        className={`w-full flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs transition cursor-pointer ${
                          isActive
                            ? 'bg-[#ACD638] text-[#121C30] shadow-sm font-extrabold'
                            : 'text-slate-300 hover:text-white hover:bg-white/10 font-semibold'
                        }`}
                      >
                        <div className="relative shrink-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-[#121C30]' : 'text-slate-300'
                            }`}
                          />
                          {sidebarCollapsed && hasBadge && (
                            <span className="absolute -top-1 -right-1.5 w-2 h-2 rounded-full bg-[#ACD638] ring-2 ring-[#121C30]" />
                          )}
                        </div>

                        {!sidebarCollapsed && (
                          <>
                            <span className="truncate flex-1 text-left">{item.label}</span>
                            {hasBadge && (
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold tabular-nums shrink-0 ${
                                  isActive
                                    ? 'bg-[#121C30] text-[#ACD638]'
                                    : 'bg-[#ACD638] text-[#121C30]'
                                }`}
                              >
                                {item.badge}
                              </span>
                            )}
                          </>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </nav>
          </div>

          {/* Interactive Active Facility Card at Sidebar Bottom */}
          {!sidebarCollapsed ? (
            <div className="p-3 shrink-0 border-t border-white/10">
              <div
                onClick={() => {
                  if (hasPermission('instalaciones')) {
                    navigateTo('instalaciones');
                  } else {
                    navigateTo('dashboard');
                  }
                }}
                className="group relative rounded-2xl overflow-hidden border border-white/15 bg-[#182642] shadow-lg cursor-pointer transition hover:border-[#ACD638]/60 hover:shadow-xl"
              >
                <div className="h-20 w-full relative overflow-hidden">
                  <img
                    src={activeSede.fotografiaUrl || '/assets/photos/privadas/privada_01.webp'}
                    alt={activeSede.nombre}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#10192A] via-[#121C30]/75 to-transparent" />

                  <div className="absolute top-2 right-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs text-[9px] font-bold text-[#ACD638] border border-white/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#ACD638]" />
                      Sede Activa
                    </span>
                  </div>

                  <div className="absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between">
                    <div className="min-w-0 pr-1">
                      <h4 className="text-xs font-extrabold text-white truncate leading-tight">
                        {activeSede.nombre}
                      </h4>
                      <p className="text-[9.5px] text-slate-300 truncate leading-tight mt-0.5">
                        {activeSede.distrito}, {activeSede.provincia}
                      </p>
                    </div>
                    <div className="w-5 h-5 rounded-lg bg-white/10 backdrop-blur-xs border border-white/20 flex items-center justify-center text-white shrink-0 group-hover:bg-[#ACD638] group-hover:text-[#121C30] transition">
                      <ChevronRight className="w-3 h-3" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3 shrink-0 flex justify-center border-t border-white/10">
              <button
                type="button"
                onClick={() => navigateTo(hasPermission('instalaciones') ? 'instalaciones' : 'dashboard')}
                title={`Sede Activa: ${activeSede.nombre}`}
                className="w-9 h-9 rounded-xl bg-white/10 hover:bg-[#ACD638] hover:text-[#121C30] text-slate-300 flex items-center justify-center transition border border-white/10 relative cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                <span className="w-2 h-2 rounded-full bg-[#ACD638] absolute -top-0.5 -right-0.5 ring-2 ring-[#121C30]" />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Main Administrative Canvas */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden">
        <HeaderBar
          onToggleSidebar={() => {
            if (window.innerWidth < 768) {
              setMobileSidebarOpen((v) => !v);
            } else {
              setSidebarCollapsed((v) => !v);
            }
          }}
          onNavigateModule={(mod, intent) => navigateTo(mod as AdminModule, intent)}
        />

        {/* Content Body Viewport */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3.5 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto focus:outline-none">
          {activeModule === 'dashboard' && (
            <AdminDashboardView
              onNavigate={(mod, intent) => navigateTo(mod, intent)}
              onOpenNewBookingModal={() => setShowNewBookingModal(true)}
            />
          )}

          {activeModule === 'calendario' && (
            <AdminCalendarView
              onOpenNewBooking={() => setShowNewBookingModal(true)}
              onNavigate={(mod, intent) => navigateTo(mod, intent)}
            />
          )}

          {activeModule === 'instalaciones' && <AdminFacilitiesView />}

          {activeModule === 'canchas' && (
            <AdminCourtsView onNavigate={(mod, intent) => navigateTo(mod, intent)} />
          )}

          {activeModule === 'espera' && (
            <AdminWaitlistView onNavigate={(mod, intent) => navigateTo(mod, intent)} />
          )}

          {activeModule === 'jugadores' && (
            <AdminPlayersView
              initialIntent={navFilterIntent}
              onNavigate={(mod, intent) => navigateTo(mod, intent)}
            />
          )}

          {activeModule === 'partidos' && (
            <AdminMatchesView
              initialIntent={navFilterIntent}
              onNavigate={(mod, intent) => navigateTo(mod, intent)}
            />
          )}

          {activeModule === 'resultados_ranking' && (
            <AdminResultsRankingView
              initialIntent={navFilterIntent}
              onNavigate={(mod, intent) => navigateTo(mod, intent)}
            />
          )}

          {activeModule === 'comunidad' && (
            <AdminCommunityView
              initialIntent={navFilterIntent}
              onNavigate={(mod, intent) => navigateTo(mod, intent)}
            />
          )}

          {activeModule === 'logros' && (
            <AdminAchievementsView onNavigate={(mod, intent) => navigateTo(mod, intent)} />
          )}

          {activeModule === 'clases_instructores' && <AdminClassesInstructorsView />}

          {activeModule === 'validacion_pagos' && (
            <AdminPaymentValidationView initialIntent={navFilterIntent} />
          )}

          {activeModule === 'reportes' && <AdminReportsView />}

          {activeModule === 'notificaciones' && (
            <AdminAttentionView onNavigate={(mod, intent) => navigateTo(mod, intent)} />
          )}

          {activeModule === 'configuracion' && <AdminSettingsView />}
        </main>
      </div>

      {/* New Booking Modal */}
      <NewBookingModal
        isOpen={showNewBookingModal}
        onClose={() => setShowNewBookingModal(false)}
      />
    </div>
  );
};
