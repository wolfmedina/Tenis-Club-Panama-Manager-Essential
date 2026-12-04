import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  Clock,
  DollarSign,
  GraduationCap,
  MapPin,
  Medal,
  Plus,
  Receipt,
  Swords,
  TrendingUp,
  Users,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { AdminModule, NavFilterIntent } from '../../../types/tennis';
import {
  computeEssentialKpis,
  formatHour12,
  formatUSD,
} from '../../../utils/tennisLogic';

interface AdminDashboardViewProps {
  onNavigate: (module: AdminModule, intent?: NavFilterIntent) => void;
  onOpenNewBookingModal: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onNavigate,
  onOpenNewBookingModal,
}) => {
  const {
    state,
    currentUser,
    activeSede,
    hasPermission,
    approvePayment,
  } = useApp();

  const [selectedDay, setSelectedDay] = useState('2026-11-27');
  const [period, setPeriod] = useState<'HOY' | 'SEMANA' | 'MES' | 'TODO'>('TODO');
  const canViewAllSedes = currentUser.rol === 'superadmin' || currentUser.rol === 'finanzas';
  const [sedeScope, setSedeScope] = useState<string>(activeSede.id);

  const effectiveSedeScope = canViewAllSedes ? sedeScope : activeSede.id;
  const kpis = computeEssentialKpis(state, effectiveSedeScope, selectedDay, period);

  const activeCourts = state.canchas.filter((c) =>
    effectiveSedeScope === 'ALL' ? true : c.sedeId === effectiveSedeScope
  );

  const pendingReceipts = state.reservas
    .filter(
      (r) =>
        (effectiveSedeScope === 'ALL' || r.sedeId === effectiveSedeScope) &&
        (r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente')
    )
    .slice(0, 4);

  const pendingResults = state.resultados
    .filter(
      (res) =>
        (effectiveSedeScope === 'ALL' || res.sedeId === effectiveSedeScope) &&
        (res.estado === 'Pendiente' || res.estado === 'Disputado')
    )
    .slice(0, 4);

  const upcomingReservations = state.reservas
    .filter(
      (r) =>
        (effectiveSedeScope === 'ALL' || r.sedeId === effectiveSedeScope) &&
        r.fecha >= selectedDay &&
        r.estado !== 'Cancelada' &&
        r.estado !== 'Rechazada'
    )
    .slice(0, 5);

  const timelineSlots = ['07:30', '09:00', '10:30', '12:00', '15:00', '16:30', '18:00', '19:30'];

  const handleKpiClick = (mod: AdminModule, intent?: NavFilterIntent) => {
    if (hasPermission(mod)) {
      onNavigate(mod, intent);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header + Scope Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Dashboard Operativo
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-[#18243E] text-[#ACD638] text-[10px] font-black uppercase tracking-wider">
              USD · PANAMÁ
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#5E8210] shrink-0" />
            <span>
              {effectiveSedeScope === 'ALL'
                ? 'Consolidado de todas las sedes'
                : `${activeSede.nombre} · ${activeSede.distrito}`}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canViewAllSedes && (
            <select
              value={effectiveSedeScope}
              onChange={(e) => setSedeScope(e.target.value)}
              aria-label="Filtrar sede del dashboard"
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1E2B45] shadow-2xs"
            >
              <option value={activeSede.id}>Sede activa ({activeSede.nombre})</option>
              <option value="ALL">Todas las sedes ({state.sedes.length})</option>
            </select>
          )}

          <div className="flex items-center bg-white border border-slate-200 rounded-xl p-1 text-[11px] font-bold">
            {(['HOY', 'SEMANA', 'MES', 'TODO'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`px-2.5 py-1 rounded-lg transition cursor-pointer ${
                  period === p ? 'bg-[#18243E] text-[#ACD638]' : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p === 'HOY' ? 'Hoy' : p === 'SEMANA' ? '7d' : p === 'MES' ? 'Mes' : 'Todo'}
              </button>
            ))}
          </div>

          {hasPermission('calendario') && (
            <button
              type="button"
              onClick={onOpenNewBookingModal}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Reserva</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Grid (Every Card Clickable & Pre-filtered) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        <button
          type="button"
          onClick={() => handleKpiClick('calendario')}
          className="text-left bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#273758] shadow-xs transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Reservas Hoy
            </span>
            <Calendar className="w-4 h-4 text-[#273758]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {kpis.reservasHoy}
          </div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Confirmadas: {kpis.reservasConfirmadas}</span>
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleKpiClick('validacion_pagos', { estado: 'PENDIENTES' })}
          className="text-left bg-amber-50/40 rounded-2xl p-4 border border-amber-300 hover:border-amber-500 shadow-xs transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-tight">
              Por Aprobar
            </span>
            <Clock className="w-4 h-4 text-amber-700" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-amber-900 tabular-nums">
            {kpis.pendientesAprobacion}
          </div>
          <div className="text-[10px] text-amber-800 font-semibold mt-1 flex items-center justify-between">
            <span>Validación manual</span>
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleKpiClick('reportes')}
          className="text-left bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#273758] shadow-xs transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Ingresos USD
            </span>
            <DollarSign className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-lg sm:text-xl font-extrabold text-[#1E2B45] tabular-nums truncate">
            {formatUSD(kpis.ingresosConfirmados, false)}
          </div>
          <div className="text-[10px] text-emerald-700 font-bold mt-1 flex items-center justify-between">
            <span>Directo en sede</span>
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleKpiClick('canchas')}
          className="text-left bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#273758] shadow-xs transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Ocupación
            </span>
            <TrendingUp className="w-4 h-4 text-[#273758]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {kpis.ocupacionCanchasPct}%
          </div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Lista espera: {kpis.listaEsperaActiva}</span>
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => handleKpiClick('jugadores')}
          className="text-left bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#273758] shadow-xs transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Jugadores
            </span>
            <Users className="w-4 h-4 text-[#273758]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {kpis.jugadoresRegistrados}
          </div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Clases: {kpis.clasesProgramadas}</span>
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
          </div>
        </button>

        <button
          type="button"
          onClick={() =>
            handleKpiClick('resultados_ranking', {
              estado: kpis.resultadosPorValidar > 0 ? 'PENDIENTES' : 'TODOS',
            })
          }
          className="text-left bg-white rounded-2xl p-4 border border-slate-200/80 hover:border-[#273758] shadow-xs transition cursor-pointer flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between w-full">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Partidos / Val.
            </span>
            <Medal className="w-4 h-4 text-[#5E8210]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {kpis.partidosJugados}
            <span className="text-xs font-bold text-amber-700 ml-1.5">
              ({kpis.resultadosPorValidar} rev.)
            </span>
          </div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
            <span>Resultados y disputas</span>
            <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition" />
          </div>
        </button>
      </div>

      {/* Quick Action Strip: Pending Payments + Pending Results/Disputes */}
      {(pendingReceipts.length > 0 || pendingResults.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {pendingReceipts.length > 0 && hasPermission('validacion_pagos') && (
            <div className="bg-amber-50/70 border border-amber-300 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-amber-700" />
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#1E2B45]">
                    Comprobantes por validar ({pendingReceipts.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('validacion_pagos', { estado: 'PENDIENTES' })}
                  className="text-xs font-extrabold text-[#18243E] hover:underline cursor-pointer"
                >
                  Abrir bandeja →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pendingReceipts.slice(0, 2).map((r) => (
                  <div
                    key={r.id}
                    className="p-3 bg-white rounded-xl border border-amber-200 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <span className="font-mono font-bold text-[#18243E] block">{r.codigo}</span>
                      <span className="text-[11px] text-slate-500 truncate block">
                        {r.participantes[0]} · {r.metodoPago}
                      </span>
                      <span className="font-extrabold text-[#5E8210] tabular-nums">
                        {formatUSD(r.totalPagado)}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => approvePayment(r.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-[11px] font-extrabold cursor-pointer shrink-0"
                    >
                      Aprobar
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {pendingResults.length > 0 && hasPermission('resultados_ranking') && (
            <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Swords className="w-4 h-4 text-[#273758]" />
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#1E2B45]">
                    Resultados y disputas pendientes ({pendingResults.length})
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('resultados_ranking', { estado: 'PENDIENTES' })}
                  className="text-xs font-extrabold text-[#5E8210] hover:underline cursor-pointer"
                >
                  Revisar →
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pendingResults.slice(0, 2).map((res) => (
                  <button
                    key={res.id}
                    type="button"
                    onClick={() => onNavigate('resultados_ranking', { estado: res.estado })}
                    className="text-left p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 transition cursor-pointer text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[#18243E]">{res.sets}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          res.estado === 'Disputado'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {res.estado}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 truncate">
                      {res.tipo} · {res.categoria} · {res.fecha}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Grid: Court Visual Timeline + Upcoming Bookings & Attention */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-extrabold text-[#1E2B45]">
                Disponibilidad Visual de Canchas
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Reservas reales separadas de partidos externos privados
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Fecha:</span>
              <input
                type="date"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
              />
            </div>
          </div>

          <div className="overflow-x-auto no-scrollbar">
            <div className="min-w-[600px] space-y-3">
              {activeCourts.slice(0, 5).map((cancha) => (
                <div key={cancha.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-[#18243E]">{cancha.nombre}</span>
                      <span className="text-[10px] text-slate-400">
                        {cancha.superficie} ·{' '}
                        <strong className="text-[#5E8210] tabular-nums">
                          {formatUSD(cancha.precioHora, false)}/h
                        </strong>
                      </span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        cancha.estado === 'Disponible'
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {cancha.estado}
                    </span>
                  </div>

                  <div className="grid grid-cols-8 gap-1.5">
                    {timelineSlots.map((timeSlot) => {
                      const booking = state.reservas.find(
                        (r) =>
                          r.canchaId === cancha.id &&
                          r.fecha === selectedDay &&
                          r.horaInicio === timeSlot &&
                          r.estado !== 'Cancelada' &&
                          r.estado !== 'Rechazada'
                      );
                      const isPending =
                        booking &&
                        (booking.estado === 'Pendiente de validación' ||
                          booking.pagoEstado === 'Pendiente');
                      const isConfirmed = booking && booking.estado === 'Confirmada';

                      return (
                        <button
                          key={timeSlot}
                          type="button"
                          onClick={() => handleKpiClick('calendario')}
                          className={`p-2 rounded-xl text-center transition cursor-pointer border ${
                            isConfirmed
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : isPending
                                ? 'bg-amber-400 text-amber-950 border-amber-500 font-bold'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          <span className="block text-[10px] font-mono leading-none mb-0.5">
                            {timeSlot}
                          </span>
                          <span className="block text-[9px] font-bold truncate">
                            {booking ? booking.participantes[0]?.split(' ')[0] : 'Libre'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-emerald-600" /> Confirmada
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-400" /> Pendiente validación
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-slate-100 border border-slate-300" /> Libre
              </span>
            </div>
            {hasPermission('espera') && (
              <button
                type="button"
                onClick={() => onNavigate('espera')}
                className="text-xs font-bold text-[#273758] hover:underline cursor-pointer"
              >
                Lista de espera activa ({kpis.listaEsperaActiva}) →
              </button>
            )}
          </div>
        </div>

        <div className="space-y-5">
          {/* Upcoming Reservations */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-sm font-extrabold text-[#1E2B45]">Próximas Reservas</h2>
              {hasPermission('calendario') && (
                <button
                  type="button"
                  onClick={() => onNavigate('calendario')}
                  className="text-[11px] font-bold text-[#5E8210] hover:underline cursor-pointer"
                >
                  Ver agenda
                </button>
              )}
            </div>

            <div className="space-y-2">
              {upcomingReservations.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  Sin reservas pendientes desde {selectedDay}
                </p>
              ) : (
                upcomingReservations.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => handleKpiClick('calendario')}
                    className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition cursor-pointer text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#18243E]">{r.codigo}</span>
                      <span
                        className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${
                          r.estado === 'Confirmada'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {r.estado}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-500 text-[11px]">
                      <span className="truncate pr-2">{r.participantes[0]}</span>
                      <span className="font-bold text-[#1E2B45] shrink-0">
                        {r.fecha} · {formatHour12(r.horaInicio)}
                      </span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Attention Queue Summary */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-sm font-extrabold text-[#1E2B45]">Cola de Atención</h2>
              <button
                type="button"
                onClick={() => handleKpiClick('notificaciones')}
                className="text-[11px] font-bold text-[#5E8210] hover:underline cursor-pointer"
              >
                Gestionar
              </button>
            </div>

            <div className="space-y-2">
              {state.notificaciones.slice(0, 3).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() =>
                    n.moduloDestino
                      ? handleKpiClick(n.moduloDestino)
                      : handleKpiClick('notificaciones')
                  }
                  className="w-full text-left p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition text-xs space-y-0.5 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#18243E] truncate">{n.titulo}</span>
                    <span className="text-[10px] text-slate-400 shrink-0">{n.fechaTexto}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed line-clamp-2">
                    {n.mensaje}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Explicit Scope Note */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-[11px] text-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <span>
          <strong>Regla de cálculo:</strong> Las reservas de cancha, clases, partidos confirmados y actividad externa privada se registran de forma independiente para evitar métricas infladas.
        </span>
        <span className="text-slate-500 font-semibold shrink-0">
          Sincronización externa: Pendiente entre proyectos
        </span>
      </div>
    </div>
  );
};
