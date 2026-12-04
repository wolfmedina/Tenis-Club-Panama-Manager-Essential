import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  CalendarPlus,
  CheckCircle2,
  Flag,
  Lock,
  Shield,
  ThumbsUp,
  UserPlus,
  Users2,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type {
  AdminModule,
  NavFilterIntent,
  ReporteModeracion,
} from '../../../types/tennis';
import { formatHour12 } from '../../../utils/tennisLogic';

interface AdminCommunityViewProps {
  initialIntent?: NavFilterIntent | null;
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
}

export const AdminCommunityView: React.FC<AdminCommunityViewProps> = ({
  initialIntent,
  onNavigate,
}) => {
  const {
    state,
    activeSede,
    joinConvocatoria,
    closeConvocatoriaWithoutCancellingBooking,
    votePlanificacionOption,
    convertPlanificacionToBooking,
    createModerationReport,
    resolveModerationReport,
  } = useApp();

  const [tab, setTab] = useState<'CONVOCATORIAS' | 'PLANIFICACION' | 'MODERACION'>(
    (initialIntent?.tab as 'CONVOCATORIAS' | 'PLANIFICACION' | 'MODERACION') || 'CONVOCATORIAS'
  );
  const [conversionError, setConversionError] = useState('');

  // Report modal
  const [showReportModal, setShowReportModal] = useState(false);
  const [repOrigen, setRepOrigen] = useState<ReporteModeracion['origen']>('Convocatoria');
  const [repMotivo, setRepMotivo] = useState('');
  const [repDetalle, setRepDetalle] = useState('');

  // Resolve report modal
  const [resolvingRep, setResolvingRep] = useState<ReporteModeracion | null>(null);
  const [resolveAccion, setResolveAccion] = useState('');
  const [resolveEstado, setResolveEstado] = useState<'Resuelto' | 'Desestimado'>('Resuelto');

  useEffect(() => {
    if (
      initialIntent?.tab &&
      ['CONVOCATORIAS', 'PLANIFICACION', 'MODERACION'].includes(initialIntent.tab)
    ) {
      setTab(initialIntent.tab as 'CONVOCATORIAS' | 'PLANIFICACION' | 'MODERACION');
    }
  }, [initialIntent]);

  const players = state.usuarios.filter((u) => u.rol === 'jugador');

  const handleCreateReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repMotivo.trim()) return;
    createModerationReport({
      sedeId: activeSede.id,
      origen: repOrigen,
      referenciaId: `ref_${Date.now()}`,
      motivo: repMotivo.trim(),
      detalleAutorizado: repDetalle.trim() || 'Incidencia reportada para revisión administrativa.',
    });
    setShowReportModal(false);
    setRepMotivo('');
    setRepDetalle('');
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingRep || !resolveAccion.trim()) return;
    resolveModerationReport(resolvingRep.id, resolveEstado, resolveAccion.trim());
    setResolvingRep(null);
    setResolveAccion('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
            Comunidad, Planificación y Moderación
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Separación estricta entre convocatorias con cancha reservada, grupos de planificación sin bloqueo y reportes autorizados.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowReportModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#18243E] text-white text-xs font-extrabold cursor-pointer self-start sm:self-auto"
        >
          <Flag className="w-3.5 h-3.5 text-[#ACD638]" />
          <span>Nuevo Reporte</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 text-xs font-bold">
        <button
          type="button"
          onClick={() => setTab('CONVOCATORIAS')}
          className={`px-3.5 py-2 rounded-xl cursor-pointer ${
            tab === 'CONVOCATORIAS'
              ? 'bg-[#18243E] text-[#ACD638]'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Convocatorias con Reserva ({state.convocatorias.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('PLANIFICACION')}
          className={`px-3.5 py-2 rounded-xl cursor-pointer ${
            tab === 'PLANIFICACION'
              ? 'bg-[#18243E] text-[#ACD638]'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Planificación sin Reserva ({state.planificaciones.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('MODERACION')}
          className={`px-3.5 py-2 rounded-xl cursor-pointer ${
            tab === 'MODERACION'
              ? 'bg-[#18243E] text-[#ACD638]'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          Moderación ({state.reportesModeracion.filter((r) => r.estado === 'Abierto').length} abiertos)
        </button>
      </div>

      {tab === 'CONVOCATORIAS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {state.convocatorias.map((conv) => {
            const reserva = state.reservas.find((r) => r.id === conv.reservaId);
            const cancha = state.canchas.find((c) => c.id === conv.canchaId);
            const candidate = players.find(
              (p) => !conv.participantesIds.includes(p.id) && (conv.permiteMenores || !p.esMenor)
            );

            return (
              <div
                key={conv.id}
                className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold uppercase">
                    Con Reserva {reserva?.codigo || conv.reservaId} · {conv.estado}
                  </span>
                  {!conv.permiteMenores && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800">
                      <Shield className="w-3 h-3" /> Solo +18
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#1E2B45]">{conv.titulo}</h3>
                  <p className="text-slate-500 mt-0.5">
                    {cancha?.nombre} · {conv.fecha} {formatHour12(conv.horaInicio)} ({conv.duracionMin}m)
                  </p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Cupos confirmados:</span>
                    <strong className="tabular-nums">
                      {conv.participantesIds.length} / {conv.cupoMax}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Organizador:</span>
                    <strong>{conv.organizadorNombre}</strong>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                  {conv.estado === 'Abierta' && candidate && (
                    <button
                      type="button"
                      onClick={() => joinConvocatoria(conv.id, candidate.id)}
                      className="px-3 py-1.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>Agregar {candidate.nombre.split(' ')[0]}</span>
                    </button>
                  )}

                  {conv.estado !== 'Cancelada' && (
                    <button
                      type="button"
                      onClick={() => closeConvocatoriaWithoutCancellingBooking(conv.id, false)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] font-bold cursor-pointer"
                    >
                      Cerrar cupo (mantiene reserva)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'PLANIFICACION' && (
        <div className="space-y-4">
          <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
            <strong>Sin reserva ni cobro previo:</strong> Los grupos de planificación votan fechas posibles sin bloquear canchas hasta comprobar disponibilidad y convertir explícitamente a reserva.
          </div>

          {conversionError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{conversionError}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {state.planificaciones.map((plan) => {
              const sede = state.sedes.find((s) => s.id === plan.sedePreferidaId);
              const voterId = players[0]?.id || 'u_carlos';
              return (
                <div
                  key={plan.id}
                  className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2 py-0.5 rounded bg-sky-100 text-sky-900 text-[10px] font-extrabold uppercase">
                      {plan.estado}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      Quórum: {plan.quorumRequerido} votos
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#1E2B45]">{plan.titulo}</h3>
                    <p className="text-slate-500">
                      {sede?.nombre} · {plan.modalidad} · Nivel {plan.nivel}
                    </p>
                  </div>

                  <div className="space-y-2">
                    {plan.opcionesPropuestas.map((op) => {
                      const cancha = state.canchas.find((c) => c.id === op.canchaSugeridaId);
                      return (
                        <div
                          key={op.id}
                          className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <strong className="text-[#18243E] block">
                              {op.fecha} · {formatHour12(op.horaInicio)}
                            </strong>
                            <span className="text-[11px] text-slate-500">
                              {cancha?.nombre || 'Cancha sugerida'} · {op.votosUserIds.length} votos
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {plan.estado !== 'Convertida a reserva' && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => votePlanificacionOption(plan.id, op.id, voterId)}
                                  className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <ThumbsUp className="w-3 h-3" />
                                  <span>Votar</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setConversionError('');
                                    const res = convertPlanificacionToBooking(plan.id, op.id);
                                    if (!res.ok) {
                                      setConversionError(res.error || 'No se pudo convertir.');
                                    }
                                  }}
                                  className="px-2.5 py-1.5 rounded-lg bg-[#ACD638] text-[#16223B] font-extrabold flex items-center gap-1 cursor-pointer"
                                >
                                  <CalendarPlus className="w-3 h-3" />
                                  <span>Convertir a Reserva</span>
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {plan.reservaConvertidaId && (
                    <button
                      type="button"
                      onClick={() => onNavigate?.('calendario')}
                      className="text-xs font-extrabold text-emerald-700 hover:underline cursor-pointer"
                    >
                      Reserva creada · Ver en Agenda →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'MODERACION' && (
        <div className="space-y-4">
          <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#273758] shrink-0" />
            <span>
              Moderación muestra únicamente reportes autorizados. No se exponen conversaciones privadas ni teléfonos personales de jugadores sin autorización.
            </span>
          </div>

          <div className="space-y-3">
            {state.reportesModeracion.map((rep) => (
              <div
                key={rep.id}
                className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        rep.estado === 'Resuelto'
                          ? 'bg-emerald-100 text-emerald-800'
                          : rep.estado === 'Desestimado'
                            ? 'bg-slate-200 text-slate-700'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {rep.estado}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      Origen: {rep.origen} · {rep.creadoEn}
                    </span>
                    {rep.involucraMenor && (
                      <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-extrabold">
                        Protección Menor
                      </span>
                    )}
                  </div>
                  <h3 className="text-sm font-extrabold text-[#1E2B45]">{rep.motivo}</h3>
                  <p className="text-slate-600">{rep.detalleAutorizado}</p>
                  {rep.accionTomada && (
                    <p className="text-emerald-700 font-semibold">Acción: {rep.accionTomada}</p>
                  )}
                </div>

                {(rep.estado === 'Abierto' || rep.estado === 'En revisión') && (
                  <button
                    type="button"
                    onClick={() => {
                      setResolvingRep(rep);
                      setResolveEstado('Resuelto');
                      setResolveAccion('');
                    }}
                    className="px-3.5 py-2 rounded-xl bg-[#18243E] text-white font-extrabold cursor-pointer shrink-0 flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#ACD638]" />
                    <span>Gestionar Reporte</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* New Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Registrar Incidencia</h3>
              <button
                type="button"
                onClick={() => setShowReportModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateReport} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Origen</label>
                <select
                  value={repOrigen}
                  onChange={(e) => setRepOrigen(e.target.value as ReporteModeracion['origen'])}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option value="Convocatoria">Convocatoria con reserva</option>
                  <option value="Planificación">Planificación sin reserva</option>
                  <option value="Partido">Partido</option>
                  <option value="Jugador">Expediente de jugador</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Motivo *</label>
                <input
                  type="text"
                  required
                  value={repMotivo}
                  onChange={(e) => setRepMotivo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Detalle autorizado</label>
                <textarea
                  rows={3}
                  value={repDetalle}
                  onChange={(e) => setRepDetalle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowReportModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  Registrar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Report Modal */}
      {resolvingRep && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Resolver Incidencia</h3>
              <button
                type="button"
                onClick={() => setResolvingRep(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleResolveSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Resolución</label>
                <select
                  value={resolveEstado}
                  onChange={(e) => setResolveEstado(e.target.value as 'Resuelto' | 'Desestimado')}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option value="Resuelto">Resuelto (con acción)</option>
                  <option value="Desestimado">Desestimado</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Acción tomada *</label>
                <textarea
                  required
                  rows={3}
                  value={resolveAccion}
                  onChange={(e) => setResolveAccion(e.target.value)}
                  placeholder="Describe la medida administrativa aplicada"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setResolvingRep(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  Guardar Resolución
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
