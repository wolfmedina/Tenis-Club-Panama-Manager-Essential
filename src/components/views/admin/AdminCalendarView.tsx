import React, { useState } from 'react';
import {
  AlertTriangle,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  DollarSign,
  Edit2,
  ExternalLink,
  Filter,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  Receipt,
  Search,
  Smartphone,
  Trophy,
  User,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { Modality, PaymentMethod, Reserva, ReservaEstado } from '../../../types/tennis';
import { formatHour12, isSlotAvailable } from '../../../utils/tennisLogic';

interface AdminCalendarViewProps {
  onOpenNewBooking: () => void;
}

export const AdminCalendarView: React.FC<AdminCalendarViewProps> = ({ onOpenNewBooking }) => {
  const {
    state,
    activeSede,
    cancelReservation,
    rescheduleReservation,
    approvePayment,
    rejectPayment,
    blockCourtSlot,
    showToast,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState('2026-11-27');
  const [canchaFilter, setCanchaFilter] = useState<string>('ALL');
  const [estadoFilter, setEstadoFilter] = useState<string>('ALL');

  // Drawer / Details modal
  const [selectedReserva, setSelectedReserva] = useState<Reserva | null>(null);

  // Reschedule state
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [newDate, setNewDate] = useState(selectedDate);
  const [newTime, setNewTime] = useState('18:00');
  const [newCanchaId, setNewCanchaId] = useState('');
  const [rescheduleError, setRescheduleError] = useState('');

  // Manual block modal
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockCanchaId, setBlockCanchaId] = useState(state.canchas[0]?.id || '');
  const [blockDate, setBlockDate] = useState(selectedDate);
  const [blockTime, setBlockTime] = useState('12:00');
  const [blockDur, setBlockDur] = useState(90);
  const [blockMotivo, setBlockMotivo] = useState<'Mantenimiento' | 'Lluvia' | 'Torneo / Institucional' | 'Bloqueo Administrativo'>('Bloqueo Administrativo');

  const courts = state.canchas.filter(
    (c) => c.sedeId === activeSede.id && (canchaFilter === 'ALL' || c.id === canchaFilter)
  );

  const hoursList = [
    '06:00',
    '07:30',
    '09:00',
    '10:30',
    '12:00',
    '13:30',
    '15:00',
    '16:30',
    '18:00',
    '19:30',
    '21:00',
  ];

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReserva) return;
    setRescheduleError('');

    const res = rescheduleReservation(
      selectedReserva.id,
      newDate,
      newTime,
      newCanchaId || selectedReserva.canchaId
    );

    if (res.ok) {
      setIsRescheduling(false);
      setSelectedReserva((prev) =>
        prev
          ? {
              ...prev,
              fecha: newDate,
              horaInicio: newTime,
              canchaId: newCanchaId || prev.canchaId,
            }
          : null
      );
    } else {
      setRescheduleError(res.error || 'Horario no disponible');
    }
  };

  const handleConfirmBlock = (e: React.FormEvent) => {
    e.preventDefault();
    blockCourtSlot({
      sedeId: activeSede.id,
      canchaId: blockCanchaId,
      fecha: blockDate,
      horaInicio: blockTime,
      duracionMin: blockDur,
      motivo: blockMotivo,
    });
    setShowBlockModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Calendario y Reservas
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638]/25 text-[#42640F] text-[10px] font-extrabold uppercase">
              {activeSede.nombre}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Agenda visual interactiva, consulta de disponibilidad, bloqueos de cancha y gestión de turnos.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              setBlockCanchaId(courts[0]?.id || '');
              setBlockDate(selectedDate);
              setShowBlockModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1E2B45] text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Bloquear Horario</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewBooking}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Reserva</span>
          </button>
        </div>
      </div>

      {/* Date & Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Date Navigator */}
        <div className="flex items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
          />
          <button
            type="button"
            onClick={() => setSelectedDate('2026-11-27')}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            Hoy (27 Nov)
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate('2026-11-28')}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
          >
            Mañana (28 Nov)
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={canchaFilter}
            onChange={(e) => setCanchaFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
          >
            <option value="ALL">Todas las canchas ({courts.length})</option>
            {courts.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>

          <select
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="Confirmada">Confirmadas</option>
            <option value="Pendiente de validación">Pendientes de validación</option>
            <option value="Pendiente de pago">Pendientes de pago</option>
            <option value="Rechazada">Rechazadas</option>
            <option value="Cancelada">Canceladas</option>
          </select>
        </div>
      </div>

      {/* Visual Timeline Grid of Courts */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full min-w-[900px] border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
                <th className="py-3 px-4 text-left w-52 sticky left-0 bg-slate-50 z-10 shadow-r">
                  Cancha / Superficie
                </th>
                {hoursList.map((hour) => (
                  <th key={hour} className="py-3 px-2 text-center font-mono text-[11px]">
                    {hour}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courts.map((cancha) => {
                return (
                  <tr key={cancha.id} className="hover:bg-slate-50/40 transition">
                    {/* Court Info Fixed Column */}
                    <td className="py-3.5 px-4 sticky left-0 bg-white z-10 border-r border-slate-100 shadow-xs">
                      <div className="font-extrabold text-[#18243E] truncate max-w-[190px]">
                        {cancha.nombre}
                      </div>
                      <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                        <span>{cancha.superficie}</span>
                        <span>·</span>
                        <span className="font-bold text-[#5E8210]">B/. {cancha.precioHora}/h</span>
                      </div>
                    </td>

                    {/* Hourly Slots */}
                    {hoursList.map((hour) => {
                      // Check booking
                      const booking = state.reservas.find(
                        (r) =>
                          r.canchaId === cancha.id &&
                          r.fecha === selectedDate &&
                          r.horaInicio === hour &&
                          (estadoFilter === 'ALL' || r.estado === estadoFilter)
                      );

                      // Check scheduled class
                      const scheduledClass = state.clases.find(
                        (cl) =>
                          cl.canchaId === cancha.id &&
                          cl.fecha === selectedDate &&
                          cl.horaInicio === hour &&
                          cl.estado !== 'Cancelada'
                      );

                      // Check manual block
                      const block = state.bloqueos.find(
                        (b) =>
                          b.canchaId === cancha.id &&
                          b.fecha === selectedDate &&
                          b.horaInicio === hour
                      );

                      return (
                        <td key={hour} className="py-2 px-1 text-center align-middle h-16">
                          {booking ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedReserva(booking);
                                setIsRescheduling(false);
                                setNewDate(booking.fecha);
                                setNewTime(booking.horaInicio);
                                setNewCanchaId(booking.canchaId);
                              }}
                              className={`w-full h-full rounded-xl p-1.5 flex flex-col justify-between transition cursor-pointer text-left shadow-2xs ${
                                booking.estado === 'Confirmada'
                                  ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                                  : booking.estado === 'Pendiente de validación'
                                    ? 'bg-amber-400 text-amber-950 hover:bg-amber-500 font-bold border border-amber-500'
                                    : booking.estado === 'Pendiente de pago'
                                      ? 'bg-violet-100 text-violet-900 border border-violet-300'
                                      : booking.estado === 'Rechazada'
                                        ? 'bg-rose-100 text-rose-800 line-through'
                                        : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[9px] leading-tight">
                                <span className="font-mono font-bold truncate">
                                  {booking.codigo}
                                </span>
                                <span className="text-[8px] opacity-90">{booking.duracionMin}m</span>
                              </div>
                              <span className="text-[10px] font-extrabold truncate block">
                                {booking.participantes[0]}
                              </span>
                            </button>
                          ) : scheduledClass ? (
                            <div className="w-full h-full rounded-xl bg-sky-600 text-white p-1.5 flex flex-col justify-between text-left">
                              <span className="text-[9px] font-bold block truncate">
                                Clínica / Clase
                              </span>
                              <span className="text-[10px] font-extrabold truncate block">
                                {scheduledClass.titulo.split('·')[0]}
                              </span>
                            </div>
                          ) : block ? (
                            <div className="w-full h-full rounded-xl bg-slate-200 text-slate-700 p-1 flex flex-col justify-center items-center text-[10px] font-bold">
                              <Lock className="w-3.5 h-3.5 text-slate-500 mb-0.5" />
                              <span className="text-[9px] truncate max-w-[65px]">{block.motivo}</span>
                            </div>
                          ) : (
                            <div
                              onClick={onOpenNewBooking}
                              className="w-full h-full rounded-xl border border-dashed border-slate-200 hover:border-[#ACD638] hover:bg-[#FAFDF5] flex items-center justify-center text-slate-300 hover:text-[#5E8210] transition cursor-pointer group"
                              title="Horario disponible · Clic para reservar"
                            >
                              <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center gap-6 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-emerald-600" />
            <span className="font-semibold">Confirmada (Pago validado)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-amber-400 border border-amber-500" />
            <span className="font-semibold">Pendiente de validación</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-violet-100 border border-violet-300" />
            <span className="font-semibold">Pendiente de pago</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-sky-600" />
            <span className="font-semibold">Clase Programada</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-slate-200" />
            <span className="font-semibold">Bloqueo manual</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md border border-dashed border-slate-300" />
            <span>Turno Disponible</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* DRAWER / MODAL: DETALLE Y EDICIÓN DE RESERVA (Requirement 6)              */}
      {/* ========================================================================= */}
      {selectedReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-5 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <CalendarIcon className="w-5 h-5 text-[#ACD638]" />
                <div>
                  <h3 className="text-base font-extrabold font-mono tracking-tight">
                    {selectedReserva.codigo}
                  </h3>
                  <span className="text-[10px] text-slate-300">
                    Detalles de la Reserva · Essential 2K
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReserva(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs">
              {/* Player Information Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <PlayerAvatar
                  nombre={selectedReserva.participantes[0]}
                  seed="julio"
                  size="md"
                />
                <div className="flex-1 space-y-0.5">
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-sm text-[#1E2B45]">
                      {selectedReserva.participantes[0]}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        selectedReserva.estado === 'Confirmada'
                          ? 'bg-emerald-100 text-emerald-800'
                          : selectedReserva.estado === 'Pendiente de validación'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {selectedReserva.estado}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs">
                    Participantes: {selectedReserva.participantes.join(', ')}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Modalidad: {selectedReserva.modalidad}
                  </p>
                </div>
              </div>

              {/* Court & Time Information */}
              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Cancha Asignada
                  </span>
                  <strong className="text-xs font-extrabold text-[#18243E] block mt-0.5">
                    {state.canchas.find((c) => c.id === selectedReserva.canchaId)?.nombre ||
                      'Cancha'}
                  </strong>
                </div>

                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Horario del Turno
                  </span>
                  <strong className="text-xs font-extrabold text-[#18243E] block mt-0.5">
                    {selectedReserva.fecha} · {formatHour12(selectedReserva.horaInicio)} (
                    {selectedReserva.duracionMin}m)
                  </strong>
                </div>
              </div>

              {/* Payment Details */}
              <div className="p-3.5 rounded-2xl bg-[#FAFDF5] border border-[#ACD638]/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Importe de Cancha:</span>
                  <strong className="text-base font-extrabold text-[#2E4B0A]">
                    B/. {selectedReserva.totalPagado.toFixed(2)}
                  </strong>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-600 border-t border-slate-200/60 pt-2">
                  <span>Método de Pago:</span>
                  <span className="font-bold text-[#18243E] flex items-center gap-1">
                    {selectedReserva.metodoPago === 'Yappy' ? (
                      <Smartphone className="w-3.5 h-3.5 text-[#5E8210]" />
                    ) : (
                      <CreditCard className="w-3.5 h-3.5 text-[#273758]" />
                    )}
                    {selectedReserva.metodoPago}
                  </span>
                </div>

                {selectedReserva.referenciaPago && (
                  <div className="flex items-center justify-between text-[11px] text-slate-600">
                    <span>No. Referencia:</span>
                    <span className="font-mono font-bold text-[#18243E]">
                      {selectedReserva.referenciaPago}
                    </span>
                  </div>
                )}
              </div>

              {/* Direct Payment Action if Pending */}
              {selectedReserva.estado === 'Pendiente de validación' && (
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                    <span className="text-xs text-amber-900 font-bold">
                      Comprobante pendiente de revisión
                    </span>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        approvePayment(selectedReserva.id);
                        setSelectedReserva((prev) =>
                          prev
                            ? { ...prev, estado: 'Confirmada', pagoEstado: 'Aprobado' }
                            : null
                        );
                      }}
                      className="px-3 py-1.5 rounded-xl bg-[#ACD638] text-[#16223B] text-xs font-extrabold shadow-2xs cursor-pointer"
                    >
                      Aprobar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        rejectPayment(selectedReserva.id, 'Rechazado desde calendario');
                        setSelectedReserva(null);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              )}

              {/* Reprogramming Section */}
              {isRescheduling ? (
                <form
                  onSubmit={handleRescheduleSubmit}
                  className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3"
                >
                  <h4 className="font-extrabold text-[#18243E] text-xs">
                    Reprogramar Fecha, Horario o Cancha
                  </h4>

                  {rescheduleError && (
                    <p className="text-xs text-rose-600 font-bold bg-rose-50 p-2 rounded-lg">
                      {rescheduleError}
                    </p>
                  )}

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Nueva Fecha</label>
                      <input
                        type="date"
                        required
                        value={newDate}
                        onChange={(e) => setNewDate(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1E2B45]"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Nueva Hora</label>
                      <select
                        value={newTime}
                        onChange={(e) => setNewTime(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1E2B45]"
                      >
                        {hoursList.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Cancha</label>
                    <select
                      value={newCanchaId}
                      onChange={(e) => setNewCanchaId(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-[#1E2B45]"
                    >
                      {courts.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre} ({c.superficie})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setIsRescheduling(false)}
                      className="flex-1 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-xl bg-[#18243E] text-white text-xs font-extrabold shadow-sm"
                    >
                      Guardar Cambio
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsRescheduling(true)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-slate-600" />
                    <span>Modificar Horario</span>
                  </button>

                  {selectedReserva.estado !== 'Cancelada' && (
                    <button
                      type="button"
                      onClick={() => {
                        cancelReservation(selectedReserva.id, true);
                        setSelectedReserva(null);
                      }}
                      className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer"
                    >
                      Cancelar Turno
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: BLOQUEO MANUAL DE HORARIO EN CANCHA                                */}
      {/* ========================================================================= */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold">
                <Lock className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Bloquear Horario de Cancha
                </h3>
                <p className="text-xs text-slate-500">
                  Impide nuevas reservas en el turno seleccionado
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmBlock} className="space-y-3 pt-2">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cancha</label>
                <select
                  value={blockCanchaId}
                  onChange={(e) => setBlockCanchaId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                >
                  {courts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hora Inicio</label>
                  <select
                    value={blockTime}
                    onChange={(e) => setBlockTime(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
                  >
                    {hoursList.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Duración (min)</label>
                  <select
                    value={blockDur}
                    onChange={(e) => setBlockDur(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    <option value={60}>60 minutos</option>
                    <option value={90}>90 minutos</option>
                    <option value={120}>120 minutos</option>
                    <option value={180}>180 minutos</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Motivo del Bloqueo</label>
                <select
                  value={blockMotivo}
                  onChange={(e) => setBlockMotivo(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                >
                  <option value="Bloqueo Administrativo">Bloqueo Administrativo</option>
                  <option value="Mantenimiento">Mantenimiento Preventivo</option>
                  <option value="Torneo / Institucional">Torneo Local / Torneo Interno</option>
                  <option value="Lluvia">Condición de Lluvia</option>
                </select>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBlockModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#18243E] hover:bg-[#273758] text-white font-extrabold shadow-sm"
                >
                  Bloquear Horario
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
