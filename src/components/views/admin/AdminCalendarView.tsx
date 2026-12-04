import React, { useState } from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit2,
  Lock,
  Plus,
  Smartphone,
  Swords,
  Unlock,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { AdminModule, NavFilterIntent, Reserva } from '../../../types/tennis';
import { formatHour12, formatUSD } from '../../../utils/tennisLogic';

interface AdminCalendarViewProps {
  onOpenNewBooking: () => void;
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
}

export const AdminCalendarView: React.FC<AdminCalendarViewProps> = ({
  onOpenNewBooking,
  onNavigate,
}) => {
  const {
    state,
    activeSede,
    hasPermission,
    cancelReservation,
    rescheduleReservation,
    toggleReservationCheckIn,
    approvePayment,
    rejectPayment,
    blockCourtSlot,
    releaseCourtBlock,
    notifyWaitlistForFreedSlot,
  } = useApp();

  const [selectedDate, setSelectedDate] = useState('2026-11-27');
  const [canchaFilter, setCanchaFilter] = useState<string>('ALL');
  const [estadoFilter, setEstadoFilter] = useState<string>('ALL');

  const [selectedReserva, setSelectedReserva] = useState<Reserva | null>(null);
  const [isRescheduling, setIsRescheduling] = useState(false);
  const [newDate, setNewDate] = useState(selectedDate);
  const [newTime, setNewTime] = useState('18:00');
  const [newCanchaId, setNewCanchaId] = useState('');
  const [rescheduleError, setRescheduleError] = useState('');

  const [showBlockModal, setShowBlockModal] = useState(false);
  const [blockCanchaId, setBlockCanchaId] = useState(state.canchas[0]?.id || '');
  const [blockDate, setBlockDate] = useState(selectedDate);
  const [blockTime, setBlockTime] = useState('12:00');
  const [blockDur, setBlockDur] = useState(90);
  const [blockMotivo, setBlockMotivo] = useState<
    'Mantenimiento' | 'Lluvia' | 'Torneo / Institucional' | 'Bloqueo Administrativo'
  >('Bloqueo Administrativo');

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

  // Live reference to selectedReserva inside state so check-in / approvals update immediately
  const liveSelectedReserva = selectedReserva
    ? state.reservas.find((r) => r.id === selectedReserva.id) || selectedReserva
    : null;

  const activeBlocks = state.bloqueos.filter(
    (b) => b.sedeId === activeSede.id && b.fecha === selectedDate
  );

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveSelectedReserva) return;
    setRescheduleError('');

    const res = rescheduleReservation(
      liveSelectedReserva.id,
      newDate,
      newTime,
      newCanchaId || liveSelectedReserva.canchaId
    );

    if (res.ok) {
      setIsRescheduling(false);
      setSelectedReserva({
        ...liveSelectedReserva,
        fecha: newDate,
        horaInicio: newTime,
        canchaId: newCanchaId || liveSelectedReserva.canchaId,
      });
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
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Agenda, Disponibilidad y Bloqueos
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-[#ACD638]/25 text-[#42640F] text-[10px] font-extrabold uppercase">
              {activeSede.nombre}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Canchas, clases programadas, bloqueos operativos, partidos enlazados y check-in administrativo local.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setBlockCanchaId(courts[0]?.id || '');
              setBlockDate(selectedDate);
              setShowBlockModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#1E2B45] text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-amber-600" />
            <span>Bloquear Horario</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewBooking}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nueva Reserva</span>
          </button>
        </div>
      </div>

      {/* Date & Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-extrabold text-[#1E2B45]"
          />
          <button
            type="button"
            onClick={() => setSelectedDate('2026-11-27')}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
          >
            27 Nov
          </button>
          <button
            type="button"
            onClick={() => setSelectedDate('2026-11-28')}
            className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
          >
            28 Nov
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={canchaFilter}
            onChange={(e) => setCanchaFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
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
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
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

      {/* Visual Timeline Grid */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto no-scrollbar">
          <table className="w-full min-w-[900px] border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold">
                <th className="py-3 px-4 text-left w-52 sticky left-0 bg-slate-50 z-10">
                  Cancha / Tarifa USD
                </th>
                {hoursList.map((hour) => (
                  <th key={hour} className="py-3 px-2 text-center font-mono text-[11px]">
                    {hour}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courts.map((cancha) => (
                <tr key={cancha.id} className="hover:bg-slate-50/40 transition">
                  <td className="py-3.5 px-4 sticky left-0 bg-white z-10 border-r border-slate-100">
                    <div className="font-extrabold text-[#18243E] truncate max-w-[190px]">
                      {cancha.nombre}
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-0.5">
                      <span>{cancha.superficie}</span>
                      <span>·</span>
                      <span className="font-bold text-[#5E8210] tabular-nums">
                        {formatUSD(cancha.precioHora, false)}/h
                      </span>
                    </div>
                  </td>

                  {hoursList.map((hour) => {
                    const booking = state.reservas.find(
                      (r) =>
                        r.canchaId === cancha.id &&
                        r.fecha === selectedDate &&
                        r.horaInicio === hour &&
                        (estadoFilter === 'ALL' || r.estado === estadoFilter)
                    );

                    const scheduledClass = state.clases.find(
                      (cl) =>
                        cl.canchaId === cancha.id &&
                        cl.fecha === selectedDate &&
                        cl.horaInicio === hour &&
                        cl.estado !== 'Cancelada'
                    );

                    const block = state.bloqueos.find(
                      (b) =>
                        b.canchaId === cancha.id &&
                        b.fecha === selectedDate &&
                        b.horaInicio === hour
                    );

                    const linkedMatch = booking?.partidoId
                      ? state.partidos.find((p) => p.id === booking.partidoId)
                      : undefined;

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
                            <div className="flex items-center justify-between text-[9px] leading-tight gap-1">
                              <span className="font-mono font-bold truncate">{booking.codigo}</span>
                              {booking.asistenciaValidada && (
                                <UserCheck className="w-3 h-3 shrink-0" />
                              )}
                              {linkedMatch && <Swords className="w-3 h-3 shrink-0" />}
                            </div>
                            <span className="text-[10px] font-extrabold truncate block">
                              {booking.participantes[0]}
                            </span>
                          </button>
                        ) : scheduledClass ? (
                          <button
                            type="button"
                            onClick={() => onNavigate?.('clases_instructores')}
                            className="w-full h-full rounded-xl bg-sky-600 hover:bg-sky-700 text-white p-1.5 flex flex-col justify-between text-left cursor-pointer"
                          >
                            <span className="text-[9px] font-bold block truncate">Clase</span>
                            <span className="text-[10px] font-extrabold truncate block">
                              {scheduledClass.titulo.split('·')[0]}
                            </span>
                          </button>
                        ) : block ? (
                          <div className="w-full h-full rounded-xl bg-slate-200 text-slate-700 p-1 flex flex-col justify-center items-center text-[10px] font-bold">
                            <Lock className="w-3.5 h-3.5 text-slate-500 mb-0.5" />
                            <span className="text-[9px] truncate max-w-[65px]">{block.motivo}</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={onOpenNewBooking}
                            className="w-full h-full rounded-xl border border-dashed border-slate-200 hover:border-[#ACD638] hover:bg-[#FAFDF5] flex items-center justify-center text-slate-300 hover:text-[#5E8210] transition cursor-pointer group"
                            title="Horario disponible · Clic para reservar"
                          >
                            <Plus className="w-4 h-4 opacity-0 group-hover:opacity-100 transition" />
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 bg-slate-50 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-600" /> Confirmada
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-400" /> Pendiente validación
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-sky-600" /> Clase
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-slate-200" /> Bloqueo manual
            </span>
          </div>
          {hasPermission('espera') && (
            <button
              type="button"
              onClick={() => onNavigate?.('espera')}
              className="text-xs font-extrabold text-[#273758] hover:underline cursor-pointer"
            >
              Administrar Lista de Espera →
            </button>
          )}
        </div>
      </div>

      {/* Active Manual Blocks List */}
      {activeBlocks.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 space-y-2">
          <h3 className="text-xs font-extrabold text-[#1E2B45] uppercase tracking-wider">
            Bloqueos manuales activos el {selectedDate}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {activeBlocks.map((b) => {
              const cancha = state.canchas.find((c) => c.id === b.canchaId);
              return (
                <div
                  key={b.id}
                  className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <span className="font-bold text-[#18243E] block truncate">
                      {cancha?.nombre} · {b.horaInicio} ({b.duracionMin}m)
                    </span>
                    <span className="text-[11px] text-slate-500 block">{b.motivo}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => releaseCourtBlock(b.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-emerald-50 border border-slate-200 text-emerald-700 text-[11px] font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Unlock className="w-3 h-3" />
                    <span>Liberar</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Honest Gap Notice (Clima & QR) */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-[11px] text-slate-600 flex items-start gap-2">
        <AlertCircle className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
        <span>
          <strong>Brechas registradas (Essential V2):</strong> La integración de clima en vivo para canchas al aire libre no está conectada en esta versión y la validación de llegada en recepción opera como check-in manual local sin lector QR físico.
        </span>
      </div>

      {/* Reservation Detail Modal */}
      {liveSelectedReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-w-[95vw] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 sm:p-5 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <CalendarIcon className="w-5 h-5 text-[#ACD638]" />
                <div>
                  <h3 className="text-base font-extrabold font-mono tracking-tight">
                    {liveSelectedReserva.codigo}
                  </h3>
                  <span className="text-[10px] text-slate-300">
                    Origen: {liveSelectedReserva.tipoOrigen} · USD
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

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3">
                <PlayerAvatar
                  nombre={liveSelectedReserva.participantes[0]}
                  seed="julio"
                  size="md"
                />
                <div className="flex-1 space-y-0.5 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-sm text-[#1E2B45] truncate">
                      {liveSelectedReserva.participantes[0]}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                        liveSelectedReserva.estado === 'Confirmada'
                          ? 'bg-emerald-100 text-emerald-800'
                          : liveSelectedReserva.estado === 'Pendiente de validación'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {liveSelectedReserva.estado}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs">
                    Participantes: {liveSelectedReserva.participantes.join(', ')}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    Modalidad: {liveSelectedReserva.modalidad}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Cancha
                  </span>
                  <strong className="text-xs font-extrabold text-[#18243E] block mt-0.5">
                    {state.canchas.find((c) => c.id === liveSelectedReserva.canchaId)?.nombre ||
                      'Cancha'}
                  </strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">
                    Turno
                  </span>
                  <strong className="text-xs font-extrabold text-[#18243E] block mt-0.5">
                    {liveSelectedReserva.fecha} · {formatHour12(liveSelectedReserva.horaInicio)} (
                    {liveSelectedReserva.duracionMin}m)
                  </strong>
                </div>
              </div>

              {/* Payment & Check-in */}
              <div className="p-3.5 rounded-2xl bg-[#FAFDF5] border border-[#ACD638]/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">Total Pagado / Liquidar:</span>
                  <strong className="text-base font-extrabold text-[#2E4B0A] tabular-nums">
                    {formatUSD(liveSelectedReserva.totalPagado)}
                  </strong>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-600 border-t border-slate-200/60 pt-2">
                  <span>Método:</span>
                  <span className="font-bold text-[#18243E] flex items-center gap-1">
                    {liveSelectedReserva.metodoPago === 'Yappy' ? (
                      <Smartphone className="w-3.5 h-3.5 text-[#5E8210]" />
                    ) : (
                      <CreditCard className="w-3.5 h-3.5 text-[#273758]" />
                    )}
                    {liveSelectedReserva.metodoPago}
                  </span>
                </div>

                {liveSelectedReserva.estado === 'Confirmada' && (
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between">
                    <span className="text-[11px] text-slate-600">Asistencia en recepción (demo local):</span>
                    <button
                      type="button"
                      onClick={() => toggleReservationCheckIn(liveSelectedReserva.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold cursor-pointer flex items-center gap-1 ${
                        liveSelectedReserva.asistenciaValidada
                          ? 'bg-emerald-600 text-white'
                          : 'bg-white border border-slate-200 text-[#18243E]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {liveSelectedReserva.asistenciaValidada
                          ? 'Asistencia registrada'
                          : 'Registrar check-in'}
                      </span>
                    </button>
                  </div>
                )}
              </div>

              {liveSelectedReserva.estado === 'Pendiente de validación' && (
                <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                    <span className="text-xs text-amber-900 font-bold">
                      Pendiente de revisión manual
                    </span>
                  </div>
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => approvePayment(liveSelectedReserva.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#ACD638] text-[#16223B] text-xs font-extrabold cursor-pointer"
                    >
                      Aprobar
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        rejectPayment(liveSelectedReserva.id, 'Rechazado desde agenda');
                        setSelectedReserva(null);
                      }}
                      className="px-2.5 py-1.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
                    >
                      Rechazar
                    </button>
                  </div>
                </div>
              )}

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
                      className="flex-1 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-2 rounded-xl bg-[#18243E] text-white text-xs font-extrabold cursor-pointer"
                    >
                      Guardar Cambio
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setIsRescheduling(true)}
                    className="flex-1 py-2.5 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    <span>Modificar</span>
                  </button>

                  {liveSelectedReserva.estado !== 'Cancelada' && (
                    <button
                      type="button"
                      onClick={() => {
                        cancelReservation(liveSelectedReserva.id, true);
                        setSelectedReserva(null);
                      }}
                      className="px-3.5 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition cursor-pointer"
                    >
                      Cancelar y Liberar
                    </button>
                  )}

                  {hasPermission('espera') && (
                    <button
                      type="button"
                      onClick={() => {
                        notifyWaitlistForFreedSlot(
                          liveSelectedReserva.canchaId,
                          liveSelectedReserva.fecha,
                          liveSelectedReserva.horaInicio
                        );
                        setSelectedReserva(null);
                        onNavigate?.('espera');
                      }}
                      className="w-full py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-[#273758] text-xs font-bold cursor-pointer"
                    >
                      Revisar / Notificar Lista de Espera para este horario
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Manual Block Modal */}
      {showBlockModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#1E2B45]">
                    Bloquear Horario de Cancha
                  </h3>
                  <p className="text-xs text-slate-500">Impide reservas y clases en este tramo</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowBlockModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmBlock} className="space-y-3">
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
                <label className="font-bold text-slate-700 block mb-1">Motivo</label>
                <select
                  value={blockMotivo}
                  onChange={(e) =>
                    setBlockMotivo(
                      e.target.value as
                        | 'Mantenimiento'
                        | 'Lluvia'
                        | 'Torneo / Institucional'
                        | 'Bloqueo Administrativo'
                    )
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                >
                  <option value="Bloqueo Administrativo">Bloqueo Administrativo</option>
                  <option value="Mantenimiento">Mantenimiento Preventivo</option>
                  <option value="Torneo / Institucional">Torneo / Evento Institucional</option>
                  <option value="Lluvia">Condición de Lluvia</option>
                </select>
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBlockModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#18243E] text-white font-extrabold cursor-pointer"
                >
                  Bloquear
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
