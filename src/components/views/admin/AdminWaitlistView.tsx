import React, { useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Clock,
  Plus,
  ShieldAlert,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { AdminModule, NavFilterIntent, PaymentMethod } from '../../../types/tennis';
import { formatHour12 } from '../../../utils/tennisLogic';

interface AdminWaitlistViewProps {
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
}

export const AdminWaitlistView: React.FC<AdminWaitlistViewProps> = ({ onNavigate }) => {
  const {
    state,
    currentUser,
    activeSede,
    addWaitlistEntry,
    notifyWaitlistForFreedSlot,
    claimWaitlistSlot,
    expireWaitlistEntry,
  } = useApp();

  const [sedeFilter, setSedeFilter] = useState<string>(
    currentUser.rol === 'superadmin' ? 'ALL' : activeSede.id
  );
  const [estadoFilter, setEstadoFilter] = useState<string>('ALL');
  const [showAddModal, setShowAddModal] = useState(false);

  const [canchaId, setCanchaId] = useState(
    state.canchas.find((c) => c.sedeId === activeSede.id)?.id || state.canchas[0]?.id || ''
  );
  const [fecha, setFecha] = useState('2026-11-27');
  const [horaInicio, setHoraInicio] = useState('18:00');
  const [duracionMin, setDuracionMin] = useState<60 | 90 | 120>(90);
  const [usuarioId, setUsuarioId] = useState(
    state.usuarios.find((u) => u.rol === 'jugador')?.id || ''
  );
  const [preferenciaHorario, setPreferenciaHorario] = useState('');

  const [claimEntryId, setClaimEntryId] = useState<string | null>(null);
  const [claimMetodo, setClaimMetodo] = useState<PaymentMethod>('Efectivo en Recepción');
  const [claimError, setClaimError] = useState('');

  const effectiveSede = currentUser.rol === 'superadmin' ? sedeFilter : activeSede.id;

  const entries = state.listaEspera
    .filter((e) => {
      if (effectiveSede !== 'ALL' && e.sedeId !== effectiveSede) return false;
      if (estadoFilter !== 'ALL' && e.estado !== estadoFilter) return false;
      return true;
    })
    .sort((a, b) => a.prioridadOrden - b.prioridadOrden);

  const players = state.usuarios.filter((u) => u.rol === 'jugador');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cancha = state.canchas.find((c) => c.id === canchaId);
    if (!cancha || !usuarioId) return;
    addWaitlistEntry({
      sedeId: cancha.sedeId,
      canchaId: cancha.id,
      fecha,
      horaInicio,
      duracionMin,
      usuarioId,
      preferenciaHorario: preferenciaHorario.trim() || undefined,
    });
    setShowAddModal(false);
    setPreferenciaHorario('');
  };

  const handleClaimConfirm = () => {
    if (!claimEntryId) return;
    setClaimError('');
    const res = claimWaitlistSlot(claimEntryId, claimMetodo);
    if (res.ok) {
      setClaimEntryId(null);
    } else {
      setClaimError(res.error || 'No fue posible reclamar el horario.');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Lista de Espera de Canchas
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-[#18243E] text-[#ACD638] text-[10px] font-extrabold uppercase">
              Sin cobro automático
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Orden de prioridad, notificaciones por liberación, ventana de reclamación y conversión verificada a reserva.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar en Espera</span>
        </button>
      </div>

      {/* Explicit Policy Banner */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-start gap-2.5">
        <ShieldAlert className="w-4 h-4 text-[#273758] shrink-0 mt-0.5" />
        <span>
          <strong>Regla operativa:</strong> Al liberarse una cancha, se notifica únicamente al siguiente turno elegible con ventana de tiempo definida. No se realiza cobro ni reserva automática, y al reclamar se valida disponibilidad real para evitar doble reserva.
        </span>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {currentUser.rol === 'superadmin' && (
            <select
              value={sedeFilter}
              onChange={(e) => setSedeFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
            >
              <option value="ALL">Todas las sedes</option>
              {state.sedes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          )}

          <select
            value={estadoFilter}
            onChange={(e) => setEstadoFilter(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="En espera">En espera</option>
            <option value="Notificada">Notificada (en ventana)</option>
            <option value="Reclamada">Reclamada</option>
            <option value="Vencida">Vencida</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => onNavigate?.('calendario')}
          className="text-xs font-bold text-[#273758] hover:underline cursor-pointer"
        >
          Ver agenda de canchas →
        </button>
      </div>

      {/* Entries List */}
      <div className="space-y-3">
        {entries.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center text-xs text-slate-500 border border-slate-200">
            No hay solicitudes en lista de espera para los filtros seleccionados.
          </div>
        ) : (
          entries.map((entry) => {
            const player = state.usuarios.find((u) => u.id === entry.usuarioId);
            const cancha = state.canchas.find((c) => c.id === entry.canchaId);
            const sede = state.sedes.find((s) => s.id === entry.sedeId);

            return (
              <div
                key={entry.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-[#18243E] text-[#ACD638] font-mono text-[11px] font-extrabold tabular-nums">
                      Turno #{entry.prioridadOrden}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        entry.estado === 'Notificada'
                          ? 'bg-amber-100 text-amber-900'
                          : entry.estado === 'Reclamada'
                            ? 'bg-emerald-100 text-emerald-800'
                            : entry.estado === 'Vencida'
                              ? 'bg-slate-200 text-slate-600'
                              : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {entry.estado}
                    </span>
                    {entry.plazoReclamacionHasta && entry.estado === 'Notificada' && (
                      <span className="text-[11px] font-bold text-amber-800 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        Ventana hasta {entry.plazoReclamacionHasta}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-[#1E2B45]">
                      {player?.nombre || 'Jugador'}
                    </h3>
                    {player?.esMenor && (
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                        Menor · Tutor: {player.tutorNombre}
                      </span>
                    )}
                  </div>

                  <p className="text-slate-600">
                    <strong>{cancha?.nombre}</strong> · {sede?.nombre} · {entry.fecha}{' '}
                    {formatHour12(entry.horaInicio)} ({entry.duracionMin} min)
                  </p>

                  {entry.preferenciaHorario && (
                    <p className="text-[11px] text-slate-500">
                      Preferencia: {entry.preferenciaHorario}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {entry.estado === 'En espera' && (
                    <button
                      type="button"
                      onClick={() =>
                        notifyWaitlistForFreedSlot(entry.canchaId, entry.fecha, entry.horaInicio)
                      }
                      className="px-3 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <BellRing className="w-3.5 h-3.5" />
                      <span>Notificar si liberada</span>
                    </button>
                  )}

                  {entry.estado === 'Notificada' && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setClaimError('');
                          setClaimEntryId(entry.id);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Reclamar y Reservar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => expireWaitlistEntry(entry.id)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Vencer / Pasar</span>
                      </button>
                    </>
                  )}

                  {entry.estado === 'Reclamada' && entry.reservaGeneradaId && (
                    <button
                      type="button"
                      onClick={() => onNavigate?.('calendario')}
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 font-bold cursor-pointer"
                    >
                      Ver en Agenda →
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Waitlist Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Agregar Solicitud a Lista de Espera
              </h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Jugador</label>
                <select
                  value={usuarioId}
                  onChange={(e) => setUsuarioId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  {players.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nombre} ({p.categoria})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cancha</label>
                <select
                  value={canchaId}
                  onChange={(e) => setCanchaId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  {state.canchas.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha</label>
                  <input
                    type="date"
                    required
                    value={fecha}
                    onChange={(e) => setFecha(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hora</label>
                  <input
                    type="time"
                    required
                    value={horaInicio}
                    onChange={(e) => setHoraInicio(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Duración</label>
                <select
                  value={duracionMin}
                  onChange={(e) => setDuracionMin(Number(e.target.value) as 60 | 90 | 120)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option value={60}>60 min</option>
                  <option value={90}>90 min</option>
                  <option value={120}>120 min</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nota de preferencia</label>
                <input
                  type="text"
                  value={preferenciaHorario}
                  onChange={(e) => setPreferenciaHorario(e.target.value)}
                  placeholder="Ej. Cualquier horario entre 17:30 y 19:30"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  Guardar Turno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Claim Waitlist Slot Confirmation Modal */}
      {claimEntryId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Reclamar Turno y Crear Reserva
              </h3>
              <button
                type="button"
                onClick={() => setClaimEntryId(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {claimError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{claimError}</span>
              </div>
            )}
            <p className="text-slate-600">
              Se verificará disponibilidad real de la cancha en tiempo de ejecución para evitar doble reserva antes de confirmar el turno.
            </p>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Método de pago</label>
              <select
                value={claimMetodo}
                onChange={(e) => setClaimMetodo(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
              >
                <option value="Efectivo en Recepción">Efectivo en Recepción</option>
                <option value="Yappy">Yappy (va a validación manual)</option>
                <option value="Transferencia Bancaria (ACH)">Transferencia ACH (va a validación manual)</option>
                <option value="Tarjeta">Tarjeta</option>
              </select>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setClaimEntryId(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleClaimConfirm}
                className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
              >
                Confirmar Reclamación
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
