import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Link2,
  MapPin,
  Medal,
  Plus,
  Search,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type {
  AdminModule,
  Modality,
  NavFilterIntent,
  PartidoOrganizado,
  PartidoTipo,
  RankingCategory,
  SkillLevel,
} from '../../../types/tennis';
import { detectDuplicateMatch, formatHour12 } from '../../../utils/tennisLogic';

interface AdminMatchesViewProps {
  initialIntent?: NavFilterIntent | null;
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
}

export const AdminMatchesView: React.FC<AdminMatchesViewProps> = ({
  initialIntent,
  onNavigate,
}) => {
  const {
    state,
    activeSede,
    createPartido,
    joinPartido,
    submitMatchResult,
  } = useApp();

  const [search, setSearch] = useState(initialIntent?.search || '');
  const [filterSede, setFilterSede] = useState<string>('ALL');
  const [filterTipo, setFilterTipo] = useState<string>('ALL');
  const [filterEstado, setFilterEstado] = useState<string>(initialIntent?.estado || 'ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Result modal
  const [resultTargetMatch, setResultTargetMatch] = useState<PartidoOrganizado | null>(null);
  const [resultSets, setResultSets] = useState('6-4, 6-3');
  const [resultWinner, setResultWinner] = useState<'A' | 'B'>('A');
  const [resultDuracion, setResultDuracion] = useState<string>('');
  const [resultEvidencia, setResultEvidencia] = useState('');
  const [resultAsDraft, setResultAsDraft] = useState(false);

  const [formData, setFormData] = useState({
    titulo: '',
    tipo: 'Amistoso' as PartidoTipo,
    sedeId: activeSede.id,
    canchaId: state.canchas[0]?.id || '',
    fecha: '2026-11-28',
    horaInicio: '16:30',
    duracionMin: 90,
    modalidad: 'Dobles' as Modality,
    categoria: 'Amateur' as RankingCategory,
    nivel: 'Intermedio' as SkillLevel,
    cupoMax: 4,
    organizadorNombre: 'Carlos Morales',
    organizadorTelefono: '+507 6821-4490',
  });

  useEffect(() => {
    if (initialIntent?.estado) setFilterEstado(initialIntent.estado);
    if (initialIntent?.search) setSearch(initialIntent.search);
  }, [initialIntent]);

  const matches = state.partidos.filter((p) => {
    // External private personal logs belong exclusively to the player unless non-private
    if (p.privadoExterno) return false;
    if (filterSede !== 'ALL' && p.sedeId !== filterSede) return false;
    if (filterTipo !== 'ALL' && p.tipo !== filterTipo) return false;
    if (filterEstado !== 'ALL' && p.estado !== filterEstado) return false;
    if (
      search &&
      !p.titulo.toLowerCase().includes(search.toLowerCase()) &&
      !p.jugadores.some((j) => j.nombre.toLowerCase().includes(search.toLowerCase()))
    ) {
      return false;
    }
    return true;
  });

  const duplicateMatch = showCreateModal
    ? detectDuplicateMatch(state.partidos, {
        canchaId: formData.canchaId,
        fecha: formData.fecha,
        horaInicio: formData.horaInicio,
      })
    : undefined;

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.titulo.trim()) return;
    createPartido(formData);
    setShowCreateModal(false);
  };

  const handleSaveResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resultTargetMatch) return;
    const mid = Math.max(1, Math.ceil(resultTargetMatch.jugadores.length / 2));
    const equipoAIds = resultTargetMatch.jugadores.slice(0, mid).map((j) => j.id);
    const equipoBIds = resultTargetMatch.jugadores.slice(mid).map((j) => j.id);
    if (equipoBIds.length === 0) return;

    const parsedDur = resultDuracion.trim() ? Number(resultDuracion) : undefined;
    submitMatchResult({
      partidoId: resultTargetMatch.id,
      sets: resultSets,
      ganadorEquipo: resultWinner,
      equipoAIds,
      equipoBIds,
      categoria: resultTargetMatch.categoria || 'Amateur',
      duracionMin: parsedDur && parsedDur > 0 ? parsedDur : undefined,
      evidenciaTexto: resultEvidencia.trim() || undefined,
      asDraft: resultAsDraft,
    });
    setResultTargetMatch(null);
    setResultDuracion('');
    setResultEvidencia('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Partidos e Historial del Club
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase tabular-nums">
              {matches.length} Partidos
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Partidos amistosos, competitivos, enlace a reservas de cancha, historial de cambios y registro de marcador.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData({
              titulo: '',
              tipo: 'Amistoso',
              sedeId: activeSede.id,
              canchaId:
                state.canchas.find((c) => c.sedeId === activeSede.id)?.id ||
                state.canchas[0]?.id ||
                '',
              fecha: '2026-11-28',
              horaInicio: '16:30',
              duracionMin: 90,
              modalidad: 'Dobles',
              categoria: 'Amateur',
              nivel: 'Intermedio',
              cupoMax: 4,
              organizadorNombre: 'Carlos Morales',
              organizadorTelefono: '+507 6821-4490',
            });
            setShowCreateModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Partido</span>
        </button>
      </div>

      {/* Policy Notice */}
      <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-[11px] text-slate-700">
        <strong>Regla de separación:</strong> Las reservas de cancha finalizadas no crean resultados ni puntúan por sí solas. Los registros externos privados del jugador no se exponen en este panel.
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar partido o jugador..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterSede}
            onChange={(e) => setFilterSede(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todas las sedes</option>
            {state.sedes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>

          <select
            value={filterTipo}
            onChange={(e) => setFilterTipo(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todos los tipos</option>
            <option value="Competitivo">Competitivo (puntúa)</option>
            <option value="Amistoso">Amistoso</option>
            <option value="Externo personal">Externo visible</option>
          </select>

          <select
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="Abierto">Abierto</option>
            <option value="Completo">Completo</option>
            <option value="Jugado">Jugado</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      {/* Matches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {matches.map((p) => {
          const sede = state.sedes.find((s) => s.id === p.sedeId);
          const cancha = state.canchas.find((c) => c.id === p.canchaId);
          const cuposLibres = Math.max(0, p.cupoMax - p.jugadores.length);
          const existingResult = state.resultados.find((r) => r.partidoId === p.id);

          return (
            <div
              key={p.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 text-xs"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        p.tipo === 'Competitivo'
                          ? 'bg-[#18243E] text-[#ACD638]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {p.tipo}
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      {p.estado} · {p.modalidad}
                    </span>
                  </div>
                  {p.origenReservaId && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                      <Link2 className="w-3 h-3" /> Reserva
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#18243E] leading-snug">
                    {p.titulo}
                  </h3>
                  <p className="text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#5E8210] shrink-0" />
                    <span className="truncate">
                      {sede?.nombre || 'Externa'} · {cancha?.nombre || 'Cancha'}
                    </span>
                  </p>
                </div>

                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Fecha y hora:</span>
                    <strong className="text-slate-700">
                      {p.fecha} · {formatHour12(p.horaInicio)} ({p.duracionMin}m)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Categoría / Nivel:</span>
                    <span className="font-semibold text-slate-700">
                      {p.categoria || 'Amateur'} · {p.nivel}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-600">
                      Participantes ({p.jugadores.length}/{p.cupoMax})
                    </span>
                    {existingResult && (
                      <button
                        type="button"
                        onClick={() => onNavigate?.('resultados_ranking')}
                        className="text-[11px] font-extrabold text-[#5E8210] hover:underline cursor-pointer"
                      >
                        {existingResult.sets} ({existingResult.estado})
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {p.jugadores.map((j) => (
                      <div
                        key={j.id}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 text-slate-800 text-[11px] font-semibold"
                      >
                        <PlayerAvatar nombre={j.nombre} seed={j.avatarSeed} size="xs" />
                        <span>{j.nombre}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {p.cambioHistorial && p.cambioHistorial.length > 0 && (
                  <p className="text-[10.5px] text-slate-400 truncate">
                    Último cambio: {p.cambioHistorial[p.cambioHistorial.length - 1].detalle}
                  </p>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                {cuposLibres > 0 && p.estado === 'Abierto' && (
                  <button
                    type="button"
                    onClick={() =>
                      joinPartido(p.id, {
                        id: `u_${Date.now()}`,
                        nombre: 'Andrés Torres',
                        avatarSeed: 'andres',
                      })
                    }
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold cursor-pointer"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Anotar Jugador</span>
                  </button>
                )}

                {!existingResult && p.jugadores.length >= 2 && (
                  <button
                    type="button"
                    onClick={() => {
                      setResultTargetMatch(p);
                      setResultSets('6-4, 6-3');
                      setResultWinner('A');
                      setResultAsDraft(false);
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#18243E] text-white font-bold cursor-pointer ml-auto"
                  >
                    <Medal className="w-3.5 h-3.5 text-[#ACD638]" />
                    <span>Cargar Resultado</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Match Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Registrar Partido</h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {duplicateMatch && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>
                  Posible partido duplicado detectado en ese horario: &quot;{duplicateMatch.titulo}&quot;.
                </span>
              </div>
            )}

            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título del Partido</label>
                <input
                  type="text"
                  required
                  value={formData.titulo}
                  onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                  placeholder="Ej. Singles Competitivo Nocturno"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tipo de Partido</label>
                  <select
                    value={formData.tipo}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as PartidoTipo })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="Amistoso">Amistoso (no puntúa)</option>
                    <option value="Competitivo">Competitivo (puntúa si se confirma)</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Categoría</label>
                  <select
                    value={formData.categoria}
                    onChange={(e) =>
                      setFormData({ ...formData, categoria: e.target.value as RankingCategory })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="Junior">Junior</option>
                    <option value="Amateur">Amateur</option>
                    <option value="Profesional">Profesional</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sede</label>
                  <select
                    value={formData.sedeId}
                    onChange={(e) => setFormData({ ...formData, sedeId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    {state.sedes.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cancha</label>
                  <select
                    value={formData.canchaId}
                    onChange={(e) => setFormData({ ...formData, canchaId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    {state.canchas
                      .filter((c) => c.sedeId === formData.sedeId)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha</label>
                  <input
                    type="date"
                    required
                    value={formData.fecha}
                    onChange={(e) => setFormData({ ...formData, fecha: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hora</label>
                  <input
                    type="time"
                    required
                    value={formData.horaInicio}
                    onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Modalidad</label>
                  <select
                    value={formData.modalidad}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        modalidad: e.target.value as Modality,
                        cupoMax: e.target.value === 'Individual' ? 2 : 4,
                      })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="Individual">Individual (2)</option>
                    <option value="Dobles">Dobles (4)</option>
                    <option value="Dobles mixto">Dobles mixto (4)</option>
                  </select>
                </div>
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  Guardar Partido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Register Match Result Modal */}
      {resultTargetMatch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Cargar Resultado — {resultTargetMatch.titulo}
              </h3>
              <button
                type="button"
                onClick={() => setResultTargetMatch(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveResult} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Marcador por sets *</label>
                <input
                  type="text"
                  required
                  value={resultSets}
                  onChange={(e) => setResultSets(e.target.value)}
                  placeholder="Ej. 6-4, 4-6, 10-7"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-mono font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Equipo Ganador</label>
                <select
                  value={resultWinner}
                  onChange={(e) => setResultWinner(e.target.value as 'A' | 'B')}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                >
                  <option value="A">
                    Equipo A ({resultTargetMatch.jugadores[0]?.nombre})
                  </option>
                  <option value="B">
                    Equipo B ({resultTargetMatch.jugadores[1]?.nombre || 'Rival'})
                  </option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Duración real en minutos (opcional; dejar vacío si no se registró)
                </label>
                <input
                  type="number"
                  min="15"
                  max="300"
                  value={resultDuracion}
                  onChange={(e) => setResultDuracion(e.target.value)}
                  placeholder="Sin registro"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Evidencia o nota</label>
                <input
                  type="text"
                  value={resultEvidencia}
                  onChange={(e) => setResultEvidencia(e.target.value)}
                  placeholder="Ej. Acta firmada en recepción"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={resultAsDraft}
                  onChange={(e) => setResultAsDraft(e.target.checked)}
                  className="accent-[#ACD638]"
                />
                <span>Guardar como borrador (no envía a validación ni puntúa)</span>
              </label>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResultTargetMatch(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  {resultAsDraft ? 'Guardar Borrador' : 'Enviar a Validación'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
