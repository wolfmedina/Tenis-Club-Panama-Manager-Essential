import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit2,
  Lightbulb,
  Lock,
  MapPin,
  Plus,
  Shield,
  Trash2,
  Trophy,
  Umbrella,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { AdminModule, Cancha, CanchaInput, SurfaceType } from '../../../types/tennis';

interface AdminCourtsViewProps {
  onNavigate?: (mod: AdminModule) => void;
}

const COURT_PHOTOS = [
  { label: 'Hard Court Azul Profesional', url: '/assets/photos/privadas/privada_01.webp' },
  { label: 'Hard Court Costero Palmeras', url: '/assets/photos/privadas/privada_02.webp' },
  { label: 'Cancha Arcilla Roja', url: '/assets/photos/privadas/privada_03.webp' },
  { label: 'Cancha Techada Iluminada', url: '/assets/photos/privadas/privada_04.webp' },
  { label: 'Césped Sintético Verde', url: '/assets/photos/privadas/privada_06.webp' },
  { label: 'Cancha Cinta Costera', url: '/assets/photos/publicas/publica_01.webp' },
];

export const AdminCourtsView: React.FC<AdminCourtsViewProps> = ({ onNavigate }) => {
  const {
    state,
    activeSede,
    createCancha,
    updateCancha,
    deleteCancha,
    toggleCourtStatus,
    updateCourtRates,
    blockCourtSlot,
    showToast,
  } = useApp();

  const [selectedSedeId, setSelectedSedeId] = useState<string>(activeSede.id);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Cancha | null>(null);
  const [blockingCourt, setBlockingCourt] = useState<Cancha | null>(null);

  // Form for court
  const [formData, setFormData] = useState<CanchaInput>({
    sedeId: activeSede.id,
    nombre: '',
    superficie: 'Dura (Hard Court)',
    iluminacion: true,
    techada: false,
    precioHora: 20,
    precioNocturno: 25,
    capacidadMax: 4,
    fotografiaUrl: '/assets/photos/privadas/privada_01.webp',
  });

  // Manual block form
  const [blockFecha, setBlockFecha] = useState('2026-11-28');
  const [blockHora, setBlockHora] = useState('12:00');
  const [blockDuracion, setBlockDuracion] = useState(90);
  const [blockMotivo, setBlockMotivo] = useState<
    'Mantenimiento' | 'Lluvia' | 'Torneo / Institucional' | 'Bloqueo Administrativo'
  >('Bloqueo Administrativo');

  const courts = state.canchas.filter(
    (c) => selectedSedeId === 'ALL' || c.sedeId === selectedSedeId
  );

  const openEditModal = (cancha: Cancha) => {
    setEditingCourt(cancha);
    setFormData({
      sedeId: cancha.sedeId,
      nombre: cancha.nombre,
      superficie: cancha.superficie,
      iluminacion: cancha.iluminacion,
      techada: cancha.techada,
      precioHora: cancha.precioHora,
      precioNocturno: cancha.precioNocturno,
      capacidadMax: cancha.capacidadMax,
      fotografiaUrl: cancha.fotografiaUrl || '/assets/photos/privadas/privada_01.webp',
    });
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) return;
    if (formData.precioHora <= 0) {
      showToast('La tarifa por hora debe ser mayor a B/. 0.00', 'error');
      return;
    }

    createCancha({
      ...formData,
      sedeId: selectedSedeId === 'ALL' ? activeSede.id : selectedSedeId,
    });
    setShowCreateModal(false);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourt || !formData.nombre.trim()) return;
    if (formData.precioHora <= 0) {
      showToast('La tarifa por hora debe ser mayor a B/. 0.00', 'error');
      return;
    }

    updateCancha(editingCourt.id, {
      sedeId: formData.sedeId,
      nombre: formData.nombre,
      superficie: formData.superficie,
      iluminacion: formData.iluminacion,
      techada: formData.techada,
      precioHora: formData.precioHora,
      precioNocturno: formData.precioNocturno,
      capacidadMax: formData.capacidadMax,
      fotografiaUrl: formData.fotografiaUrl,
    });
    setEditingCourt(null);
  };

  const handleBlockSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockingCourt) return;
    blockCourtSlot({
      sedeId: blockingCourt.sedeId,
      canchaId: blockingCourt.id,
      fecha: blockFecha,
      horaInicio: blockHora,
      duracionMin: blockDuracion,
      motivo: blockMotivo,
    });
    setBlockingCourt(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Administración de Canchas
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase">
              {courts.length} / 20 Canchas
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Superficies, iluminación, tarifas por hora obligatorias (&gt; B/. 0.00), estado y bloqueos manuales.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {/* Sede selector */}
          <select
            value={selectedSedeId}
            onChange={(e) => setSelectedSedeId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1E2B45] shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
          >
            <option value="ALL">Todas las Sedes ({state.canchas.length} canchas)</option>
            {state.sedes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              setFormData({
                sedeId: selectedSedeId === 'ALL' ? activeSede.id : selectedSedeId,
                nombre: '',
                superficie: 'Dura (Hard Court)',
                iluminacion: true,
                techada: false,
                precioHora: 20,
                precioNocturno: 25,
                capacidadMax: 4,
                fotografiaUrl: '/assets/photos/privadas/privada_01.webp',
              });
              setShowCreateModal(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Cancha</span>
          </button>
        </div>
      </div>

      {/* Courts Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courts.map((cancha) => {
          const sede = state.sedes.find((s) => s.id === cancha.sedeId);
          const isBlocked = cancha.estado === 'Bloqueada' || cancha.estado === 'Mantenimiento';
          const blocksForCourt = state.bloqueos.filter((b) => b.canchaId === cancha.id);

          return (
            <div
              key={cancha.id}
              className={`bg-white rounded-3xl border overflow-hidden shadow-xs transition-all flex flex-col justify-between ${
                isBlocked ? 'border-amber-300 ring-1 ring-amber-200/50' : 'border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                {/* Court Photo Header */}
                <div className="h-40 w-full relative overflow-hidden bg-slate-900">
                  <img
                    src={cancha.fotografiaUrl || '/assets/photos/privadas/privada_01.webp'}
                    alt={cancha.nombre}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                  {/* Surface Badge */}
                  <div className="absolute top-3 left-3">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#18243E]/85 backdrop-blur-xs text-[#ACD638] text-[10px] font-extrabold uppercase border border-white/20">
                      {cancha.superficie}
                    </span>
                  </div>

                  {/* Status Indicator */}
                  <div className="absolute top-3 right-3">
                    <button
                      type="button"
                      onClick={() => toggleCourtStatus(cancha.id)}
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold shadow-sm cursor-pointer transition ${
                        cancha.estado === 'Disponible'
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-amber-500 text-white hover:bg-amber-600'
                      }`}
                      title="Alternar estado Disponible / Bloqueada"
                    >
                      {cancha.estado}
                    </button>
                  </div>

                  {/* Court Name and Sede */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-base font-extrabold leading-tight drop-shadow-sm truncate">
                      {cancha.nombre}
                    </h3>
                    <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-[#ACD638] shrink-0" />
                      {sede?.nombre || 'Sede'}
                    </p>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-5 space-y-3 text-xs">
                  {/* Tarifa Obligatoria > 0 (Requirement 5) */}
                  <div className="p-3 bg-[#FAFDF5] rounded-2xl border border-[#ACD638]/40 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Tarifa por Hora (Obligatoria)
                      </span>
                      <strong className="text-base font-extrabold text-[#2E4B0A]">
                        B/. {cancha.precioHora.toFixed(2)} / h
                      </strong>
                    </div>

                    {cancha.precioNocturno && (
                      <div className="text-right">
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Nocturna (18:00+)
                        </span>
                        <strong className="text-xs font-bold text-slate-700">
                          B/. {cancha.precioNocturno.toFixed(2)} / h
                        </strong>
                      </div>
                    )}
                  </div>

                  {/* Features */}
                  <div className="grid grid-cols-2 gap-2 text-slate-600 text-[11px]">
                    <div className="flex items-center gap-1.5">
                      <Lightbulb
                        className={`w-3.5 h-3.5 ${
                          cancha.iluminacion ? 'text-[#5E8210]' : 'text-slate-300'
                        }`}
                      />
                      <span>{cancha.iluminacion ? 'Iluminación LED' : 'Sin iluminación'}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Umbrella
                        className={`w-3.5 h-3.5 ${
                          cancha.techada ? 'text-sky-600' : 'text-slate-300'
                        }`}
                      />
                      <span>{cancha.techada ? 'Techada' : 'Al aire libre'}</span>
                    </div>
                  </div>

                  {/* Active blocks list if any */}
                  {blocksForCourt.length > 0 && (
                    <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] space-y-1">
                      <strong className="block font-bold">Bloqueos de agenda programados:</strong>
                      {blocksForCourt.map((b) => (
                        <div key={b.id} className="flex justify-between items-center text-[10.5px]">
                          <span>
                            {b.fecha} {b.horaInicio} ({b.duracionMin}m)
                          </span>
                          <span className="font-semibold text-amber-800">{b.motivo}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {cancha.motivoBloqueo && (
                    <p className="text-[11px] text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200">
                      <strong>Motivo:</strong> {cancha.motivoBloqueo}
                    </p>
                  )}
                </div>
              </div>

              {/* Card Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setBlockingCourt(cancha)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                  title="Bloquear horario específico de esta cancha"
                >
                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                  <span>Bloquear Horario</span>
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(cancha)}
                    className="p-2 rounded-xl bg-white hover:bg-slate-200 text-slate-600 transition border border-slate-200 cursor-pointer"
                    title="Editar Cancha"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {state.canchas.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteCancha(cancha.id)}
                      className="p-2 rounded-xl bg-white hover:bg-rose-50 text-rose-500 transition border border-slate-200 cursor-pointer"
                      title="Eliminar Cancha"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* MODAL: CREAR / EDITAR CANCHA                                              */}
      {/* ========================================================================= */}
      {(showCreateModal || editingCourt) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-4 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <h3 className="text-sm font-extrabold uppercase tracking-wide">
                {editingCourt ? 'Editar Cancha' : 'Agregar Cancha a la Sede'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingCourt(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={editingCourt ? handleUpdateSubmit : handleCreateSubmit}
              className="p-6 overflow-y-auto space-y-4 text-xs"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Sede de Tenis</label>
                <select
                  value={formData.sedeId}
                  onChange={(e) => setFormData({ ...formData, sedeId: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                >
                  {state.sedes.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.nombre} ({s.distrito})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre de la Cancha</label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  placeholder="Ej. Cancha 1 — Hard Court Principal"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Superficie</label>
                  <select
                    value={formData.superficie}
                    onChange={(e) =>
                      setFormData({ ...formData, superficie: e.target.value as SurfaceType })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    <option value="Dura (Hard Court)">Dura (Hard Court)</option>
                    <option value="Arcilla">Arcilla</option>
                    <option value="Césped Sintético">Césped Sintético</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Fotografía de la Cancha
                  </label>
                  <select
                    value={formData.fotografiaUrl}
                    onChange={(e) => setFormData({ ...formData, fotografiaUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    {COURT_PHOTOS.map((p) => (
                      <option key={p.url} value={p.url}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Tarifas Obligatorias > 0 */}
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <label className="font-bold text-[#18243E] block mb-1">
                    Tarifa Base por Hora (B/.) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={formData.precioHora}
                    onChange={(e) =>
                      setFormData({ ...formData, precioHora: Math.max(1, Number(e.target.value)) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1E2B45]"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Obligatorio &gt; B/. 0.00
                  </span>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Tarifa Nocturna (18:00+) (B/.)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    value={formData.precioNocturno || ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        precioNocturno: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                    placeholder="Opcional"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1E2B45]"
                  />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.iluminacion}
                    onChange={(e) => setFormData({ ...formData, iluminacion: e.target.checked })}
                    className="accent-[#ACD638]"
                  />
                  <span>Iluminación LED</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-medium text-slate-700">
                  <input
                    type="checkbox"
                    checked={formData.techada}
                    onChange={(e) => setFormData({ ...formData, techada: e.target.checked })}
                    className="accent-[#ACD638]"
                  />
                  <span>Cancha Techada</span>
                </label>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingCourt(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold text-xs shadow-sm"
                >
                  {editingCourt ? 'Guardar Cambios' : 'Registrar Cancha'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: BLOQUEAR HORARIO ESPECÍFICO                                        */}
      {/* ========================================================================= */}
      {blockingCourt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0 font-bold">
                <Lock className="w-5 h-5 text-amber-700" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Bloqueo de Disponibilidad
                </h3>
                <p className="text-xs text-slate-500">{blockingCourt.nombre}</p>
              </div>
            </div>

            <form onSubmit={handleBlockSubmit} className="space-y-3 pt-2">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={blockFecha}
                  onChange={(e) => setBlockFecha(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    required
                    value={blockHora}
                    onChange={(e) => setBlockHora(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Duración (min)</label>
                  <select
                    value={blockDuracion}
                    onChange={(e) => setBlockDuracion(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    <option value={60}>60 minutos (1h)</option>
                    <option value={90}>90 minutos (1.5h)</option>
                    <option value={120}>120 minutos (2h)</option>
                    <option value={180}>180 minutos (3h)</option>
                    <option value={240}>240 minutos (4h)</option>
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
                  <option value="Mantenimiento">Mantenimiento de Red / Superficie</option>
                  <option value="Torneo / Institucional">Torneo Local / Evento Especial</option>
                  <option value="Lluvia">Condición Climática / Lluvia</option>
                </select>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setBlockingCourt(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#18243E] hover:bg-[#273758] text-white font-extrabold shadow-sm"
                >
                  Confirmar Bloqueo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
