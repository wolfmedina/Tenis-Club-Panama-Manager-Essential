import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Medal,
  RotateCcw,
  ShieldCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type {
  AdminModule,
  NavFilterIntent,
  RankingCategory,
  ResultadoPartido,
} from '../../../types/tennis';

interface AdminResultsRankingViewProps {
  initialIntent?: NavFilterIntent | null;
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
}

export const AdminResultsRankingView: React.FC<AdminResultsRankingViewProps> = ({
  initialIntent,
}) => {
  const {
    state,
    currentUser,
    activeSede,
    confirmMatchResult,
    disputeMatchResult,
    resolveDisputeResult,
    recalculateRankingsAudited,
  } = useApp();

  const [tab, setTab] = useState<'RESULTADOS' | 'RANKING'>('RESULTADOS');
  const [estadoFilter, setEstadoFilter] = useState<string>(initialIntent?.estado || 'TODOS');
  const [categoryTab, setCategoryTab] = useState<RankingCategory>('Amateur');

  // Dispute / Resolve modals
  const [disputingRes, setDisputingRes] = useState<ResultadoPartido | null>(null);
  const [disputeMotivo, setDisputeMotivo] = useState('');

  const [resolvingRes, setResolvingRes] = useState<ResultadoPartido | null>(null);
  const [resolveMotivo, setResolveMotivo] = useState('');
  const [resolveSets, setResolveSets] = useState('');
  const [resolveGanador, setResolveGanador] = useState<'A' | 'B'>('A');
  const [resolveAnular, setResolveAnular] = useState(false);

  const [showRecalcModal, setShowRecalcModal] = useState(false);
  const [recalcMotivo, setRecalcMotivo] = useState('Reconciliación periódica de ranking interno');

  useEffect(() => {
    if (initialIntent?.estado) {
      setEstadoFilter(initialIntent.estado);
      setTab('RESULTADOS');
    }
  }, [initialIntent]);

  const effectiveResults = state.resultados.filter((r) => {
    if (currentUser.rol !== 'superadmin' && r.sedeId !== activeSede.id) return false;
    if (estadoFilter === 'PENDIENTES') {
      return r.estado === 'Pendiente' || r.estado === 'Disputado';
    }
    if (estadoFilter !== 'TODOS' && r.estado !== estadoFilter) return false;
    return true;
  });

  const rankedPlayers = state.usuarios
    .filter((u) => u.rol === 'jugador' && u.estadoCuenta !== 'Prueba' && u.categoria === categoryTab)
    .sort((a, b) => b.elo[categoryTab] - a.elo[categoryTab]);

  const getPlayerName = (id: string) =>
    state.usuarios.find((u) => u.id === id)?.nombre || id;

  const handleDisputeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!disputingRes || !disputeMotivo.trim()) return;
    disputeMatchResult(disputingRes.id, disputeMotivo.trim());
    setDisputingRes(null);
    setDisputeMotivo('');
  };

  const handleResolveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvingRes || !resolveMotivo.trim()) return;
    resolveDisputeResult(
      resolvingRes.id,
      resolveMotivo.trim(),
      resolveGanador,
      resolveSets.trim() || resolvingRes.sets,
      resolveAnular
    );
    setResolvingRes(null);
    setResolveMotivo('');
  };

  const handleRecalcSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recalcMotivo.trim()) return;
    recalculateRankingsAudited(recalcMotivo.trim());
    setShowRecalcModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Resultados, Disputas y Ranking Interno
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-[#18243E] text-[#ACD638] text-[10px] font-extrabold uppercase">
              No Federativo
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Solo los partidos Competitivos Confirmados puntúan una sola vez. Amistosos, borradores, disputados y externos no suman puntos.
          </p>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 text-xs font-bold self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setTab('RESULTADOS')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer ${
              tab === 'RESULTADOS'
                ? 'bg-[#18243E] text-[#ACD638]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Resultados ({effectiveResults.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('RANKING')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer ${
              tab === 'RANKING'
                ? 'bg-[#18243E] text-[#ACD638]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Ranking Interno
          </button>
        </div>
      </div>

      {tab === 'RESULTADOS' ? (
        <>
          <div className="bg-white rounded-2xl p-3.5 border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['TODOS', 'PENDIENTES', 'Pendiente', 'Disputado', 'Confirmado', 'Borrador', 'Anulado'] as const).map(
                (st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setEstadoFilter(st)}
                    className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                      estadoFilter === st
                        ? 'bg-[#18243E] text-[#ACD638]'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {st === 'TODOS'
                      ? 'Todos'
                      : st === 'PENDIENTES'
                        ? 'Por validar / disputas'
                        : st}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="space-y-3">
            {effectiveResults.length === 0 ? (
              <div className="bg-white rounded-2xl p-10 text-center text-xs text-slate-500 border border-slate-200">
                No hay resultados en este estado.
              </div>
            ) : (
              effectiveResults.map((res) => {
                const match = state.partidos.find((p) => p.id === res.partidoId);
                return (
                  <div
                    key={res.id}
                    className={`bg-white rounded-2xl p-5 border shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs ${
                      res.estado === 'Disputado' ? 'border-rose-300 bg-rose-50/20' : 'border-slate-200'
                    }`}
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                            res.estado === 'Confirmado'
                              ? 'bg-emerald-100 text-emerald-800'
                              : res.estado === 'Disputado'
                                ? 'bg-rose-100 text-rose-800'
                                : res.estado === 'Pendiente'
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {res.estado}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                          {res.tipo} · {res.categoria}
                        </span>
                        {res.eloProcesado && (
                          <span className="text-[11px] font-bold text-[#5E8210] tabular-nums">
                            Ranking aplicado (+{res.eloDeltaAplicado || 0} pts)
                          </span>
                        )}
                      </div>

                      <h3 className="text-sm sm:text-base font-extrabold text-[#1E2B45]">
                        {match?.titulo || 'Partido'} · <span className="font-mono">{res.sets}</span>
                      </h3>

                      <p className="text-slate-600">
                        <strong>Equipo A:</strong> {res.equipoAIds.map(getPlayerName).join(' & ')}{' '}
                        {res.ganadorEquipo === 'A' && '(Ganador)'} ·{' '}
                        <strong>Equipo B:</strong> {res.equipoBIds.map(getPlayerName).join(' & ')}{' '}
                        {res.ganadorEquipo === 'B' && '(Ganador)'}
                      </p>

                      {res.motivoDisputa && (
                        <p className="text-rose-700 font-semibold">
                          Disputa: {res.motivoDisputa}
                        </p>
                      )}
                      {res.resolucionMotivo && (
                        <p className="text-emerald-700 font-semibold">
                          Resolución: {res.resolucionMotivo}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {res.estado === 'Pendiente' && (
                        <>
                          <button
                            type="button"
                            onClick={() => confirmMatchResult(res.id)}
                            className="px-3.5 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold flex items-center gap-1.5 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Confirmar Resultado</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDisputingRes(res);
                              setDisputeMotivo('');
                            }}
                            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Disputar</span>
                          </button>
                        </>
                      )}

                      {res.estado === 'Disputado' && (
                        <button
                          type="button"
                          onClick={() => {
                            setResolvingRes(res);
                            setResolveSets(res.sets);
                            setResolveGanador(res.ganadorEquipo);
                            setResolveMotivo('');
                            setResolveAnular(false);
                          }}
                          className="px-4 py-2 rounded-xl bg-[#18243E] text-white font-extrabold flex items-center gap-1.5 cursor-pointer"
                        >
                          <ShieldCheck className="w-4 h-4 text-[#ACD638]" />
                          <span>Resolver Disputa</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200">
            <div className="flex flex-wrap items-center gap-2">
              {state.politicas.categoriasHabilitadas.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryTab(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                    categoryTab === cat
                      ? 'bg-[#18243E] text-[#ACD638]'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Categoría {cat}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowRecalcModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Recálculo Auditado</span>
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px]">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">Jugador</th>
                    <th className="py-3 px-4">Nivel</th>
                    <th className="py-3 px-4 text-right">Puntos Internos</th>
                    <th className="py-3 px-4 text-right">G / P</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rankedPlayers.map((u, idx) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="py-3 px-4 font-extrabold tabular-nums">
                        {idx === 0 ? '1°' : `${idx + 1}°`}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <PlayerAvatar nombre={u.nombre} seed={u.avatarSeed} size="xs" />
                          <span className="font-bold text-[#18243E]">{u.nombre}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{u.nivel}</td>
                      <td className="py-3 px-4 text-right font-extrabold text-[#273758] tabular-nums">
                        {u.elo[categoryTab]} pts
                      </td>
                      <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                        {u.ganados}G - {u.perdidos}P
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Dispute Modal */}
      {disputingRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Marcar Resultado en Disputa
              </h3>
              <button
                type="button"
                onClick={() => setDisputingRes(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleDisputeSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Motivo de la disputa *
                </label>
                <textarea
                  required
                  rows={3}
                  value={disputeMotivo}
                  onChange={(e) => setDisputeMotivo(e.target.value)}
                  placeholder="Ej. Discrepancia en el tie-break del tercer set"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setDisputingRes(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-extrabold cursor-pointer"
                >
                  Enviar a Disputa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resolve Dispute Modal */}
      {resolvingRes && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Resolver Disputa</h3>
              <button
                type="button"
                onClick={() => setResolvingRes(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleResolveSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Marcador definitivo</label>
                <input
                  type="text"
                  value={resolveSets}
                  onChange={(e) => setResolveSets(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Equipo Ganador</label>
                <select
                  value={resolveGanador}
                  onChange={(e) => setResolveGanador(e.target.value as 'A' | 'B')}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                >
                  <option value="A">Equipo A</option>
                  <option value="B">Equipo B</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Motivo oficial de resolución (auditoría) *
                </label>
                <textarea
                  required
                  rows={2}
                  value={resolveMotivo}
                  onChange={(e) => setResolveMotivo(e.target.value)}
                  placeholder="Ej. Verificado con juez de línea y planilla de recepción"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer font-semibold text-rose-700">
                <input
                  type="checkbox"
                  checked={resolveAnular}
                  onChange={(e) => setResolveAnular(e.target.checked)}
                  className="accent-rose-600"
                />
                <span>Anular partido (no puntúa en ranking)</span>
              </label>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResolvingRes(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  {resolveAnular ? 'Anular Resultado' : 'Confirmar Resolución'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Audited Recalculation Modal */}
      {showRecalcModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Recálculo Auditado de Ranking
              </h3>
              <button
                type="button"
                onClick={() => setShowRecalcModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-slate-600">
              Recalcula la tabla interna partiendo de 1200 pts base usando únicamente resultados <strong>Competitivos Confirmados</strong> y registra la acción en Auditoría.
            </p>
            <form onSubmit={handleRecalcSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Motivo del recálculo *</label>
                <input
                  type="text"
                  required
                  value={recalcMotivo}
                  onChange={(e) => setRecalcMotivo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowRecalcModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#18243E] text-white font-extrabold cursor-pointer"
                >
                  Ejecutar Recálculo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
