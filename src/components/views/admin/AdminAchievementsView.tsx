import React, { useState } from 'react';
import { Award, CheckCircle2, Lock, XCircle } from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { AdminModule, NavFilterIntent } from '../../../types/tennis';
import { computeLogroCounts } from '../../../utils/tennisLogic';

interface AdminAchievementsViewProps {
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
}

export const AdminAchievementsView: React.FC<AdminAchievementsViewProps> = () => {
  const { state, updateLogroConfig, resolveLogroIncidencia } = useApp();
  const [notaMap, setNotaMap] = useState<Record<string, string>>({});


  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
            Logros Básicos y Uso Recurrente
          </h1>
          <span className="px-2.5 py-0.5 rounded-md bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase">
            No monetarios
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Hitos básicos (primera victoria, partidos jugados, actividad mensual) calculados solo con resultados confirmados.
        </p>
      </div>

      {/* Scope Guard Banner */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-start gap-2">
        <Lock className="w-4 h-4 text-[#273758] shrink-0 mt-0.5" />
        <span>
          <strong>Límites de alcance:</strong> No se permiten premios económicos, manipulación del ranking interno desde logros ni acceso a metas privadas del jugador.
        </span>
      </div>

      {/* Achievements Config Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {state.logros.map((logro) => {
          const stats = computeLogroCounts(logro, state.usuarios, state.resultados);
          const unlocked = stats.jugadoresCumplen;
          return (
            <div
              key={logro.id}
              className="bg-white rounded-3xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between space-y-4 text-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-xl bg-[#18243E] text-[#ACD638] flex items-center justify-center">
                    <Award className="w-5 h-5" />
                  </div>
                  <button
                    type="button"
                    onClick={() => updateLogroConfig(logro.id, { activo: !logro.activo })}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase cursor-pointer ${
                      logro.activo
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {logro.activo ? 'Activo' : 'Pausado'}
                  </button>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">
                    {logro.tipoHito}
                  </span>
                  <h3 className="text-base font-extrabold text-[#1E2B45]">{logro.nombre}</h3>
                  <p className="text-slate-600 mt-1">{logro.descripcion}</p>
                </div>

                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Umbral requerido:</span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={logro.umbral}
                      onChange={(e) =>
                        updateLogroConfig(logro.id, {
                          umbral: Math.max(1, Number(e.target.value) || 1),
                        })
                      }
                      className="w-16 px-2 py-1 rounded-lg bg-white border border-slate-200 text-right font-extrabold tabular-nums"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Jugadores que cumplen:</span>
                    <strong className="text-sm text-[#273758] tabular-nums">{unlocked}</strong>
                  </div>
                </div>
              </div>

              <label className="flex items-center justify-between pt-2 border-t border-slate-100 cursor-pointer">
                <span className="font-semibold text-slate-700">Notificar al alcanzar</span>
                <input
                  type="checkbox"
                  checked={logro.notificarAlAlcanzar}
                  onChange={(e) =>
                    updateLogroConfig(logro.id, { notificarAlAlcanzar: e.target.checked })
                  }
                  className="accent-[#ACD638]"
                />
              </label>
            </div>
          );
        })}
      </div>

      {/* Incidents */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3 text-xs">
        <h2 className="text-sm font-extrabold text-[#1E2B45]">
          Incidencias de Logros ({state.logrosIncidencias.length})
        </h2>

        {state.logrosIncidencias.map((inc) => {
          const user = state.usuarios.find((u) => u.id === inc.usuarioId);
          const logro = state.logros.find((l) => l.id === inc.logroId);
          return (
            <div
              key={inc.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                      inc.estado === 'Resuelta'
                        ? 'bg-emerald-100 text-emerald-800'
                        : inc.estado === 'Rechazada'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {inc.estado}
                  </span>
                  <strong>{user?.nombre || inc.usuarioId}</strong>
                  <span className="text-slate-400">· {logro?.nombre}</span>
                </div>
                <p className="text-slate-600">{inc.detalle}</p>
                {inc.resolucionNota && (
                  <p className="text-emerald-700 font-semibold">Nota: {inc.resolucionNota}</p>
                )}
              </div>

              {inc.estado === 'Pendiente' && (
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <input
                    type="text"
                    value={notaMap[inc.id] || ''}
                    onChange={(e) => setNotaMap({ ...notaMap, [inc.id]: e.target.value })}
                    placeholder="Nota de revisión..."
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      resolveLogroIncidencia(
                        inc.id,
                        'Resuelta',
                        notaMap[inc.id] || 'Validado contra partidos confirmados.'
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-[#ACD638] text-[#16223B] font-extrabold flex items-center gap-1 cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Validar</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      resolveLogroIncidencia(
                        inc.id,
                        'Rechazada',
                        notaMap[inc.id] || 'No cumple resultados competitivos confirmados.'
                      )
                    }
                    className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-700 border border-rose-200 font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Rechazar</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
