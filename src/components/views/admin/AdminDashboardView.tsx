import React, { useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  GraduationCap,
  MapPin,
  Plus,
  Receipt,
  Shield,
  Smartphone,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { AdminModule, Reserva } from '../../../types/tennis';
import { computeEssentialKpis, formatHour12 } from '../../../utils/tennisLogic';

interface AdminDashboardViewProps {
  onNavigate: (module: AdminModule) => void;
  onOpenNewBookingModal: () => void;
}

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  onNavigate,
  onOpenNewBookingModal,
}) => {
  const { state, activeSede, approvePayment } = useApp();

  const [selectedDay, setSelectedDay] = useState('2026-11-27');

  // Compute strictly from demo state (NO hardcoded static additions)
  const kpis = computeEssentialKpis(state, activeSede.id, selectedDay);

  // Courts in active venue
  const activeCourts = state.canchas.filter((c) => c.sedeId === activeSede.id);

  // Pending receipts queue (top 3)
  const pendingReceipts = state.reservas
    .filter(
      (r) =>
        (r.sedeId === activeSede.id || state.activeSedeId === 'ALL') &&
        (r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente')
    )
    .slice(0, 4);

  // Upcoming bookings
  const upcomingReservations = state.reservas
    .filter((r) => r.sedeId === activeSede.id && r.fecha >= selectedDay && r.estado !== 'Cancelada')
    .slice(0, 5);

  // Schedule timeline slots for courts visual view
  const timelineSlots = ['07:30', '09:00', '10:30', '12:00', '15:00', '16:30', '18:00', '19:30'];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner & Title Lockup */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Dashboard Principal
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#18243E] text-[#ACD638] text-[10px] font-extrabold uppercase tracking-wider border border-[#ACD638]/30">
              ESSENTIAL 2K — DEMOSTRACIÓN
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#5E8210]" />
            <span>Operaciones en tiempo real en:</span>
            <strong className="text-[#1E2B45]">{activeSede.nombre}</strong>
            <span className="text-slate-400">({activeSede.distrito}, {activeSede.provincia})</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenNewBookingModal}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Reserva</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('validacion_pagos')}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#18243E] text-xs font-bold transition shadow-xs cursor-pointer relative"
          >
            <Receipt className="w-4 h-4 text-[#5E8210]" />
            <span>Bandeja de Pagos</span>
            {pendingReceipts.length > 0 && (
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
            )}
          </button>
        </div>
      </div>

      {/* 2. DASHBOARD PRINCIPAL: 6 Simplified Indicators (strictly dynamically calculated) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {/* KPI 1: Reservas de hoy */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Reservas Hoy
            </span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-[#273758]">
              <Calendar className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {kpis.reservasHoy}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Turnos agendados hoy
          </div>
        </div>

        {/* KPI 2: Reservas pendientes de aprobación */}
        <div className="bg-white rounded-2xl p-4 border border-amber-300 shadow-xs flex flex-col justify-between bg-amber-50/20">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-800 uppercase tracking-tight">
              Por Aprobar
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-amber-900 tabular-nums">
            {kpis.pendientesAprobacion}
          </div>
          <div className="text-[10px] text-amber-700 font-semibold mt-1">
            Comprobantes en espera
          </div>
        </div>

        {/* KPI 3: Ingresos confirmados */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Ingresos Valid.
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold text-[#1E2B45] tabular-nums truncate">
            B/. {kpis.ingresosConfirmados.toFixed(2)}
          </div>
          <div className="text-[10px] text-emerald-700 font-bold mt-1">
            En cuenta bancaria
          </div>
        </div>

        {/* KPI 4: Ocupación de canchas */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Ocupación
            </span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-[#273758]">
              <TrendingUp className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {kpis.ocupacionCanchasPct}%
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Capacidad diaria
          </div>
        </div>

        {/* KPI 5: Jugadores registrados */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Jugadores
            </span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-[#273758]">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {kpis.jugadoresRegistrados}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Padrón de miembros
          </div>
        </div>

        {/* KPI 6: Clases programadas */}
        <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-tight">
              Clases
            </span>
            <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-[#273758]">
              <GraduationCap className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {kpis.clasesProgramadas}
          </div>
          <div className="text-[10px] text-slate-400 mt-1">
            Clínicas activas
          </div>
        </div>
      </div>

      {/* Featured Alert: Comprobantes Pendientes de Revisión (Quick Action Box) */}
      {pendingReceipts.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-white border-2 border-amber-300 rounded-3xl p-5 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs font-bold">
                <Receipt className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-[#1E2B45] flex items-center gap-2">
                  <span>Comprobantes de pago pendientes de revisión</span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold">
                    {pendingReceipts.length} nuevos
                  </span>
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">
                  Los jugadores han enviado transferencias Yappy y ACH para sus reservas. Revisa y aprueba para garantizar sus canchas.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('validacion_pagos')}
              className="px-4 py-2.5 rounded-xl bg-[#18243E] hover:bg-[#273758] text-white text-xs font-extrabold transition flex items-center justify-center gap-2 cursor-pointer shadow-sm shrink-0"
            >
              <span>Abrir Bandeja de Validación</span>
              <ArrowRight className="w-4 h-4 text-[#ACD638]" />
            </button>
          </div>

          {/* Quick receipt list cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
            {pendingReceipts.map((r) => (
              <div
                key={r.id}
                className="p-3 bg-white rounded-xl border border-amber-200/80 shadow-2xs flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-bold text-[#18243E] block">{r.codigo}</span>
                  <span className="text-[11px] text-slate-500 block truncate max-w-[130px]">
                    {r.participantes[0]} · {r.metodoPago}
                  </span>
                  <span className="font-extrabold text-[#5E8210] block text-xs">
                    B/. {r.totalPagado.toFixed(2)}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => approvePayment(r.id)}
                  className="px-2.5 py-1.5 rounded-lg bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-[11px] font-extrabold transition cursor-pointer"
                >
                  Aprobar
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Grid: Visual Court Calendar + Upcoming Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Calendario Visual de Canchas (Timeline Grid) */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-base font-extrabold text-[#1E2B45] flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#5E8210]" />
                <span>Disponibilidad y Ocupación de Canchas</span>
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Estado visual en tiempo real para hoy en {activeSede.nombre}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">Día:</span>
              <input
                type="date"
                value={selectedDay}
                onChange={(e) => setSelectedDay(e.target.value)}
                className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
              />
            </div>
          </div>

          {/* Court Timeline Grid */}
          <div className="overflow-x-auto no-scrollbar">
            <div className="min-w-[620px] space-y-3">
              {activeCourts.map((cancha) => {
                return (
                  <div key={cancha.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-[#18243E]">{cancha.nombre}</span>
                        <span className="text-[10px] text-slate-400">({cancha.superficie})</span>
                        <span className="text-[10px] font-bold text-[#5E8210]">
                          B/. {cancha.precioHora}/h
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.2 rounded-full ${
                          cancha.estado === 'Disponible'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {cancha.estado}
                      </span>
                    </div>

                    {/* Slots Bar */}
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
                          <div
                            key={timeSlot}
                            onClick={() => onNavigate('calendario')}
                            className={`p-2 rounded-xl text-center transition cursor-pointer border ${
                              isConfirmed
                                ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                                : isPending
                                  ? 'bg-amber-400 text-amber-950 border-amber-500 font-bold'
                                  : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                            }`}
                            title={
                              booking
                                ? `${booking.codigo} · ${booking.participantes[0]} (${booking.estado})`
                                : `Disponible ${timeSlot}`
                            }
                          >
                            <span className="block text-[10px] font-mono leading-none mb-0.5">
                              {timeSlot}
                            </span>
                            <span className="block text-[9px] font-bold truncate">
                              {booking
                                ? booking.participantes[0]?.split(' ')[0]
                                : 'Libre'}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-emerald-600" />
              <span>Confirmada / Pago validado</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-amber-400" />
              <span>Pendiente de validación</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-md bg-slate-100 border border-slate-300" />
              <span>Horario disponible</span>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Próximas Reservas + Notificaciones Internas */}
        <div className="space-y-6">
          {/* Próximas Reservas */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-sm font-extrabold text-[#1E2B45] flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#5E8210]" />
                <span>Próximas Reservas</span>
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('calendario')}
                className="text-[11px] font-bold text-[#5E8210] hover:underline"
              >
                Ver todas
              </button>
            </div>

            <div className="space-y-2">
              {upcomingReservations.length === 0 ? (
                <p className="py-4 text-center text-xs text-slate-400">
                  No hay reservas agendadas para esta fecha
                </p>
              ) : (
                upcomingReservations.map((r) => {
                  const cancha = state.canchas.find((c) => c.id === r.canchaId);
                  return (
                    <div
                      key={r.id}
                      onClick={() => onNavigate('calendario')}
                      className="p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 transition cursor-pointer text-xs space-y-1"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-[#18243E]">{r.codigo}</span>
                        <span
                          className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-md ${
                            r.estado === 'Confirmada'
                              ? 'bg-emerald-100 text-emerald-800'
                              : r.estado === 'Pendiente de validación'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {r.estado}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-500 text-[11px]">
                        <span>{r.participantes[0]}</span>
                        <span className="font-bold text-[#1E2B45]">
                          {r.fecha} · {formatHour12(r.horaInicio)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Notificaciones Internas */}
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-sm font-extrabold text-[#1E2B45] flex items-center gap-2">
                <Clock className="w-4 h-4 text-slate-500" />
                <span>Avisos del Club</span>
              </h2>
              <span className="text-[10px] font-bold text-slate-400 uppercase">En vivo</span>
            </div>

            <div className="space-y-2">
              {state.notificaciones.slice(0, 3).map((n) => (
                <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 text-xs space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#18243E]">{n.titulo}</span>
                    <span className="text-[10px] text-slate-400">{n.fechaTexto}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed">{n.mensaje}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
