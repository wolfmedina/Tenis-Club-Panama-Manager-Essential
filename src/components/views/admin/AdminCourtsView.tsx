import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit2,
  Lightbulb,
  Lock,
  MapPin,
  Plus,
  Trash2,
  Umbrella,
  Unlock,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type {
  AdminModule,
  Cancha,
  CanchaInput,
  IncidenciaMantenimiento,
  NavFilterIntent,
  SurfaceType,
} from '../../../types/tennis';
import { formatUSD } from '../../../utils/tennisLogic';

interface AdminCourtsViewProps {
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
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
    currentUser,
    activeSede,
    createCancha,
    updateCancha,
    deleteCancha,
    toggleCourtStatus,
    blockCourtSlot,
    releaseCourtBlock,
    createMaintenanceIncident,
    resolveMaintenanceIncident,
    showToast,
  } = useApp();

  const canEditCatalog = currentUser.rol === 'superadmin' || currentUser.rol === 'admin';
  const [selectedSedeId, setSelectedSedeId] = useState<string>(activeSede.id);
  const [tab, setTab] = useState<'CANCHAS' | 'MANTENIMIENTO'>('CANCHAS');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingCourt, setEditingCourt] = useState<Cancha | null>(null);
  const [blockingCourt, setBlockingCourt] = useState<Cancha | null>(null);

  // Maintenance incident modal
  const [showIncidentModal, setShowIncidentModal] = useState(false);
  const [incCanchaId, setIncCanchaId] = useState(state.canchas[0]?.id || '');
  const [incTitulo, setIncTitulo] = useState('');
  const [incDetalle, setIncDetalle] = useState('');
  const [incPrioridad, setIncPrioridad] = useState<IncidenciaMantenimiento['prioridad']>('Media');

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

  const [blockFecha, setBlockFecha] = useState('2026-11-28');
  const [blockHora, setBlockHora] = useState('12:00');
  const [blockDuracion, setBlockDuracion] = useState(90);
  const [blockMotivo, setBlockMotivo] = useState<
    'Mantenimiento' | 'Lluvia' | 'Torneo / Institucional' | 'Bloqueo Administrativo'
  >('Bloqueo Administrativo');

  const effectiveSedeFilter =
    currentUser.rol === 'superadmin' ? selectedSedeId : activeSede.id;

  const courts = state.canchas.filter(
    (c) => effectiveSedeFilter === 'ALL' || c.sedeId === effectiveSedeFilter
  );

  const incidents = state.incidencias.filter(
    (inc) => effectiveSedeFilter === 'ALL' || inc.sedeId === effectiveSedeFilter
  );

  const openIncidentsCount = incidents.filter((i) => i.estado === 'Abierta').length;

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
      showToast('La tarifa por hora debe ser mayor a $0.00 USD', 'error');
      return;
    }
    createCancha({
      ...formData,
      sedeId: effectiveSedeFilter === 'ALL' ? activeSede.id : effectiveSedeFilter,
    });
    setShowCreateModal(false);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCourt || !formData.nombre.trim()) return;
    if (formData.precioHora <= 0) {
      showToast('La tarifa por hora debe ser mayor a $0.00 USD', 'error');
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

  const handleCreateIncident = (e: React.FormEvent) => {
    e.preventDefault();
    if (!incTitulo.trim()) return;
    const cancha = state.canchas.find((c) => c.id === incCanchaId) || courts[0];
    if (!cancha) return;
    createMaintenanceIncident({
      sedeId: cancha.sedeId,
      canchaId: cancha.id,
      titulo: incTitulo.trim(),
      detalle: incDetalle.trim() || 'Revisión operativa registrada en módulo de canchas.',
      prioridad: incPrioridad,
    });
    setIncTitulo('');
    setIncDetalle('');
    setShowIncidentModal(false);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Canchas y Mantenimiento
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase tabular-nums">
              {state.canchas.length} / {state.politicas.maxCanchasEssential} Canchas
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Superficies, iluminación, tarifas obligatorias en USD (&gt; $0.00), bloqueos e incidencias técnicas.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser.rol === 'superadmin' && (
            <select
              value={selectedSedeId}
              onChange={(e) => setSelectedSedeId(e.target.value)}
              className="px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1E2B45]"
            >
              <option value="ALL">Todas las Sedes ({state.canchas.length})</option>
              {state.sedes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>
          )}

          {canEditCatalog && (
            <button
              type="button"
              onClick={() => {
                setFormData({
                  sedeId: effectiveSedeFilter === 'ALL' ? activeSede.id : effectiveSedeFilter,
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
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Agregar Cancha</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 text-xs font-bold">
          <button
            type="button"
            onClick={() => setTab('CANCHAS')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer ${
              tab === 'CANCHAS' ? 'bg-[#18243E] text-[#ACD638]' : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Catálogo de Canchas ({courts.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('MANTENIMIENTO')}
            className={`px-3.5 py-2 rounded-lg transition cursor-pointer flex items-center gap-1.5 ${
              tab === 'MANTENIMIENTO'
                ? 'bg-[#18243E] text-[#ACD638]'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Incidencias ({openIncidentsCount} abiertas)</span>
          </button>
        </div>

        {tab === 'MANTENIMIENTO' && (
          <button
            type="button"
            onClick={() => {
              setIncCanchaId(courts[0]?.id || '');
              setShowIncidentModal(true);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#18243E] text-white text-xs font-extrabold cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#ACD638]" />
            <span>Reportar Incidencia</span>
          </button>
        )}
      </div>

      {tab === 'CANCHAS' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courts.map((cancha) => {
            const sede = state.sedes.find((s) => s.id === cancha.sedeId);
            const isBlocked = cancha.estado === 'Bloqueada' || cancha.estado === 'Mantenimiento';
            const blocksForCourt = state.bloqueos.filter((b) => b.canchaId === cancha.id);

            return (
              <div
                key={cancha.id}
                className={`bg-white rounded-3xl border overflow-hidden shadow-xs flex flex-col justify-between ${
                  isBlocked ? 'border-amber-300 ring-1 ring-amber-200/50' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="h-40 w-full relative overflow-hidden bg-slate-900">
                    <img
                      src={cancha.fotografiaUrl || '/assets/photos/privadas/privada_01.webp'}
                      alt={cancha.nombre}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-0.5 rounded bg-[#18243E]/85 text-[#ACD638] text-[10px] font-extrabold uppercase">
                        {cancha.superficie}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <button
                        type="button"
                        onClick={() => toggleCourtStatus(cancha.id)}
                        className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold cursor-pointer ${
                          cancha.estado === 'Disponible'
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                            : 'bg-amber-500 text-white hover:bg-amber-600'
                        }`}
                      >
                        {cancha.estado}
                      </button>
                    </div>

                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <h3 className="text-base font-extrabold leading-tight truncate">
                        {cancha.nombre}
                      </h3>
                      <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5 truncate">
                        <MapPin className="w-3 h-3 text-[#ACD638] shrink-0" />
                        {sede?.nombre || 'Sede'}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 space-y-3 text-xs">
                    <div className="p-3 bg-[#FAFDF5] rounded-2xl border border-[#ACD638]/40 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-slate-400 block">
                          Tarifa por Hora
                        </span>
                        <strong className="text-base font-extrabold text-[#2E4B0A] tabular-nums">
                          {formatUSD(cancha.precioHora, false)} / h
                        </strong>
                      </div>
                      {cancha.precioNocturno && (
                        <div className="text-right">
                          <span className="text-[10px] uppercase font-bold text-slate-400 block">
                            Nocturna (18:00+)
                          </span>
                          <strong className="text-xs font-bold text-slate-700 tabular-nums">
                            {formatUSD(cancha.precioNocturno, false)} / h
                          </strong>
                        </div>
                      )}
                    </div>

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

                    {blocksForCourt.length > 0 && (
                      <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] space-y-1.5">
                        <strong className="block font-bold">Bloqueos programados:</strong>
                        {blocksForCourt.map((b) => (
                          <div key={b.id} className="flex justify-between items-center gap-2 text-[10.5px]">
                            <span>
                              {b.fecha} {b.horaInicio} ({b.duracionMin}m) · {b.motivo}
                            </span>
                            <button
                              type="button"
                              onClick={() => releaseCourtBlock(b.id)}
                              className="text-emerald-700 font-bold hover:underline cursor-pointer shrink-0"
                            >
                              Liberar
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setBlockingCourt(cancha)}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                    <span>Bloquear</span>
                  </button>

                  {canEditCatalog && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEditModal(cancha)}
                        className="p-2 rounded-xl bg-white hover:bg-slate-200 text-slate-600 border border-slate-200 cursor-pointer"
                        title="Editar Cancha"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {state.canchas.length > 1 && (
                        <button
                          type="button"
                          onClick={() => deleteCancha(cancha.id)}
                          className="p-2 rounded-xl bg-white hover:bg-rose-50 text-rose-500 border border-slate-200 cursor-pointer"
                          title="Eliminar Cancha"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {incidents.length === 0 ? (
            <div className="md:col-span-2 bg-white rounded-2xl p-8 text-center text-xs text-slate-500 border border-slate-200">
              No hay incidencias de mantenimiento registradas en esta vista.
            </div>
          ) : (
            incidents.map((inc) => {
              const cancha = state.canchas.find((c) => c.id === inc.canchaId);
              const sede = state.sedes.find((s) => s.id === inc.sedeId);
              return (
                <div
                  key={inc.id}
                  className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-col justify-between gap-3 text-xs"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
                          inc.estado === 'Abierta'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {inc.estado} · Prioridad {inc.prioridad}
                      </span>
                      <span className="text-[11px] text-slate-400">{inc.creadaEn}</span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#18243E]">{inc.titulo}</h3>
                    <p className="text-slate-600 leading-relaxed">{inc.detalle}</p>
                    <p className="text-[11px] text-slate-500">
                      {sede?.nombre} · {cancha?.nombre}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onNavigate?.('calendario')}
                      className="text-xs font-bold text-[#273758] hover:underline cursor-pointer"
                    >
                      Ver agenda de cancha →
                    </button>
                    {inc.estado === 'Abierta' && (
                      <button
                        type="button"
                        onClick={() => resolveMaintenanceIncident(inc.id)}
                        className="px-3 py-1.5 rounded-xl bg-[#ACD638] text-[#16223B] text-xs font-extrabold cursor-pointer flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Marcar Resuelta</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Create / Edit Court Modal */}
      {(showCreateModal || editingCourt) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-w-[95vw] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <h3 className="text-sm font-extrabold uppercase tracking-wide">
                {editingCourt ? 'Editar Cancha' : 'Agregar Cancha'}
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
              className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Sede</label>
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
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  <label className="font-bold text-slate-700 block mb-1">Fotografía</label>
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
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <div>
                  <label className="font-bold text-[#18243E] block mb-1">
                    Tarifa por Hora (USD) *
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
                    Obligatoria &gt; $0.00 USD
                  </span>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Nocturna 18:00+ (USD)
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
              <div className="flex items-center gap-6">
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
                  <span>Techada</span>
                </label>
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingCourt(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  {editingCourt ? 'Guardar Cambios' : 'Registrar Cancha'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Block Modal */}
      {blockingCourt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Bloquear {blockingCourt.nombre}
              </h3>
              <button
                type="button"
                onClick={() => setBlockingCourt(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleBlockSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Fecha</label>
                <input
                  type="date"
                  required
                  value={blockFecha}
                  onChange={(e) => setBlockFecha(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Duración (min)</label>
                  <select
                    value={blockDuracion}
                    onChange={(e) => setBlockDuracion(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value={60}>60 min</option>
                    <option value={90}>90 min</option>
                    <option value={120}>120 min</option>
                    <option value={180}>180 min</option>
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
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option value="Bloqueo Administrativo">Bloqueo Administrativo</option>
                  <option value="Mantenimiento">Mantenimiento</option>
                  <option value="Torneo / Institucional">Torneo / Institucional</option>
                  <option value="Lluvia">Lluvia</option>
                </select>
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBlockingCourt(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#18243E] text-white font-extrabold cursor-pointer"
                >
                  Confirmar Bloqueo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Incident Modal */}
      {showIncidentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Registrar Incidencia de Mantenimiento
              </h3>
              <button
                type="button"
                onClick={() => setShowIncidentModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateIncident} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Cancha</label>
                <select
                  value={incCanchaId}
                  onChange={(e) => setIncCanchaId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  {courts.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título</label>
                <input
                  type="text"
                  required
                  value={incTitulo}
                  onChange={(e) => setIncTitulo(e.target.value)}
                  placeholder="Ej. Ajuste de tensión de red central"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Prioridad</label>
                <select
                  value={incPrioridad}
                  onChange={(e) =>
                    setIncPrioridad(e.target.value as IncidenciaMantenimiento['prioridad'])
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <option value="Alta">Alta</option>
                  <option value="Media">Media</option>
                  <option value="Baja">Baja</option>
                </select>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Detalle técnico</label>
                <textarea
                  rows={3}
                  value={incDetalle}
                  onChange={(e) => setIncDetalle(e.target.value)}
                  placeholder="Descripción del hallazgo o trabajo requerido"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowIncidentModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  Registrar Incidencia
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
