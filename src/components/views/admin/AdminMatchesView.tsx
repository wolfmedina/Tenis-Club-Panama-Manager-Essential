import React, { useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Plus,
  Search,
  Trophy,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { Modality, SkillLevel } from '../../../types/tennis';
import { formatHour12 } from '../../../utils/tennisLogic';

export const AdminMatchesView: React.FC = () => {
  const { state, activeSede, createPartido, joinPartido, showToast } = useApp();

  const [filterSede, setFilterSede] = useState<string>('ALL');
  const [filterEstado, setFilterEstado] = useState<string>('ALL');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Form for new match
  const [formData, setFormData] = useState({
    titulo: '',
    sedeId: activeSede.id,
    canchaId: state.canchas[0]?.id || '',
    fecha: '2026-11-28',
    horaInicio: '16:30',
    duracionMin: 90,
    modalidad: 'Dobles' as Modality,
    nivel: 'Intermedio' as SkillLevel,
    cupoMax: 4,
    organizadorNombre: 'Carlos Morales',
    organizadorTelefono: '+507 6821-4490',
  });

  const matches = state.partidos.filter((p) => {
    if (filterSede !== 'ALL' && p.sedeId !== filterSede) return false;
    if (filterEstado !== 'ALL' && p.estado !== filterEstado) return false;
    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.titulo.trim()) return;
    createPartido(formData);
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Partidos e Invitaciones
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase">
              {matches.length} Convocatorias
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Partidos organizados, jugadores confirmados, cupos disponibles y estado en las canchas del club.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData({
              titulo: '',
              sedeId: activeSede.id,
              canchaId: state.canchas.find((c) => c.sedeId === activeSede.id)?.id || state.canchas[0]?.id || '',
              fecha: '2026-11-28',
              horaInicio: '16:30',
              duracionMin: 90,
              modalidad: 'Dobles',
              nivel: 'Intermedio',
              cupoMax: 4,
              organizadorNombre: 'Carlos Morales',
              organizadorTelefono: '+507 6821-4490',
            });
            setShowCreateModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Organizar Partido</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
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
            value={filterEstado}
            onChange={(e) => setFilterEstado(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todos los estados</option>
            <option value="Abierto">Abiertos (con cupos)</option>
            <option value="Completo">Completos</option>
            <option value="Jugado">Jugados</option>
            <option value="Cancelado">Cancelados</option>
          </select>
        </div>
      </div>

      {/* Matches Grid (Requirement 10: clean display) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {matches.map((p) => {
          const sede = state.sedes.find((s) => s.id === p.sedeId);
          const cancha = state.canchas.find((c) => c.id === p.canchaId);
          const cuposLibres = Math.max(0, p.cupoMax - p.jugadores.length);
          const isFull = p.jugadores.length >= p.cupoMax;

          return (
            <div
              key={p.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Header tags */}
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      isFull
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {p.estado} · {p.modalidad}
                  </span>

                  <span className="text-[11px] font-bold text-slate-500">
                    Nivel: <strong className="text-[#18243E]">{p.nivel}</strong>
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#18243E] leading-snug">
                    {p.titulo}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#5E8210] shrink-0" />
                    <span>
                      {sede?.nombre || 'Sede'} · {cancha?.nombre || 'Cancha'}
                    </span>
                  </p>
                </div>

                {/* Match Logistics */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Fecha y Hora:</span>
                    <strong className="text-slate-700">
                      {p.fecha} a las {formatHour12(p.horaInicio)} ({p.duracionMin}m)
                    </strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-400">Organizador:</span>
                    <span className="font-semibold text-slate-700">{p.organizadorNombre}</span>
                  </div>
                </div>

                {/* Participants & Available Slots */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-600">
                      Jugadores ({p.jugadores.length} / {p.cupoMax}):
                    </span>
                    <span
                      className={`text-[11px] font-extrabold ${
                        cuposLibres > 0 ? 'text-emerald-700' : 'text-slate-400'
                      }`}
                    >
                      {cuposLibres > 0
                        ? `${cuposLibres} ${cuposLibres === 1 ? 'cupo libre' : 'cupos libres'}`
                        : 'Sin cupos disponibles'}
                    </span>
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
              </div>

              {/* Action */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                {cuposLibres > 0 ? (
                  <button
                    type="button"
                    onClick={() => {
                      joinPartido(p.id, {
                        id: `u_${Date.now()}`,
                        nombre: 'Andrés Torres',
                        avatarSeed: 'andres',
                        telefono: '+507 6301-1122',
                      });
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold transition cursor-pointer shadow-2xs"
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>Anotar Jugador</span>
                  </button>
                ) : (
                  <span className="text-xs font-bold text-slate-400">Cupo Completo</span>
                )}

                <span className="text-[11px] font-mono text-slate-400">ID: {p.id.slice(0, 8)}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Organizar Partido */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Organizar Partido / Convocatoria
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título del Partido</label>
                <input
                  type="text"
                  required
                  value={formData.titulo}
                  onChange={(e) => setFormData({ ...formData, titulo: e.target.value })}
                  placeholder="Ej. Dobles Amistoso Fin de Semana"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Sede</label>
                  <select
                    value={formData.sedeId}
                    onChange={(e) => setFormData({ ...formData, sedeId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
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
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    required
                    value={formData.horaInicio}
                    onChange={(e) => setFormData({ ...formData, horaInicio: e.target.value })}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Modalidad</label>
                  <select
                    value={formData.modalidad}
                    onChange={(e) =>
                      setFormData({ ...formData, modalidad: e.target.value as Modality, cupoMax: e.target.value === 'Individual' ? 2 : 4 })
                    }
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    <option value="Individual">Individual (2)</option>
                    <option value="Dobles">Dobles (4)</option>
                    <option value="Dobles mixto">Dobles mixto (4)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Organizador</label>
                  <input
                    type="text"
                    required
                    value={formData.organizadorNombre}
                    onChange={(e) =>
                      setFormData({ ...formData, organizadorNombre: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nivel</label>
                  <select
                    value={formData.nivel}
                    onChange={(e) =>
                      setFormData({ ...formData, nivel: e.target.value as SkillLevel })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    <option value="Principiante">Principiante</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                    <option value="Pro">Pro</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold shadow-sm"
                >
                  Publicar Partido
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
