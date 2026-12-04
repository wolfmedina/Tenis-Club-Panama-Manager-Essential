import React, { useEffect, useState } from 'react';
import {
  Edit2,
  Eye,
  Flag,
  Lock,
  MessageCircle,
  Search,
  Shield,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type {
  AdminModule,
  JugadorInput,
  NavFilterIntent,
  RankingCategory,
  SkillLevel,
  Usuario,
} from '../../../types/tennis';
import { formatUSD, getPlayerSportStats } from '../../../utils/tennisLogic';

interface AdminPlayersViewProps {
  initialIntent?: NavFilterIntent | null;
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
}

const PAGE_SIZE = 6;

export const AdminPlayersView: React.FC<AdminPlayersViewProps> = ({
  initialIntent,
  onNavigate,
}) => {
  const {
    state,
    activeSede,
    createJugador,
    updateJugador,
    createModerationReport,
  } = useApp();

  const [search, setSearch] = useState(initialIntent?.search || '');
  const [filterNivel, setFilterNivel] = useState<string>('ALL');
  const [filterEstado, setFilterEstado] = useState<string>('ALL');
  const [page, setPage] = useState(1);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Usuario | null>(null);
  const [dossierPlayer, setDossierPlayer] = useState<Usuario | null>(null);

  const [formData, setFormData] = useState<JugadorInput>({
    nombre: '',
    email: '',
    telefono: '+507 6000-0000',
    provincia: 'Panamá',
    distrito: 'Ciudad de Panamá',
    categoria: 'Amateur',
    nivel: 'Intermedio',
    esMenor: false,
    tutorNombre: '',
    tutorTelefono: '',
  });

  useEffect(() => {
    if (initialIntent?.search) {
      setSearch(initialIntent.search);
      setPage(1);
    }
  }, [initialIntent]);

  const players = state.usuarios.filter((u) => {
    if (u.rol !== 'jugador') return false;
    if (filterNivel !== 'ALL' && u.nivel !== filterNivel) return false;
    const estadoCuenta = u.estadoCuenta || 'Activo';
    if (filterEstado !== 'ALL' && estadoCuenta !== filterEstado) return false;
    if (
      search &&
      !u.nombre.toLowerCase().includes(search.toLowerCase()) &&
      !u.email.toLowerCase().includes(search.toLowerCase()) &&
      !u.telefono.includes(search)
    ) {
      return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(players.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedPlayers = players.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim() || !formData.email.trim()) return;
    createJugador(formData);
    setShowCreateModal(false);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlayer || !formData.nombre.trim()) return;
    updateJugador(editingPlayer.id, {
      nombre: formData.nombre,
      email: formData.email,
      telefono: formData.telefono,
      provincia: formData.provincia,
      categoria: formData.categoria,
      nivel: formData.nivel,
      esMenor: formData.esMenor,
      tutorNombre: formData.tutorNombre,
      tutorTelefono: formData.tutorTelefono,
    });
    setEditingPlayer(null);
  };

  const openContact = (u: Usuario) => {
    const targetPhone = u.esMenor ? u.tutorTelefono || '' : u.telefono;
    const phoneClean = targetPhone.replace(/[^\d]/g, '');
    if (!phoneClean) return;
    const greeting = u.esMenor
      ? `Hola ${u.tutorNombre || 'tutor'}, te escribimos de ${activeSede.nombre} respecto a ${u.nombre}.`
      : `Hola ${u.nombre}, te saludamos de ${activeSede.nombre}.`;
    window.open(`https://wa.me/${phoneClean}?text=${encodeURIComponent(greeting)}`, '_blank');
  };

  const liveDossierPlayer = dossierPlayer
    ? state.usuarios.find((u) => u.id === dossierPlayer.id) || dossierPlayer
    : null;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Expediente de Jugadores
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase tabular-nums">
              {players.length} / {state.politicas.maxJugadoresEssential}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Ficha administrativa, reservas, asistencia, resultados autorizados, protección de menores y control de cuenta.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData({
              nombre: '',
              email: '',
              telefono: '+507 6000-0000',
              provincia: 'Panamá',
              distrito: 'Ciudad de Panamá',
              categoria: 'Amateur',
              nivel: 'Intermedio',
              esMenor: false,
              tutorNombre: '',
              tutorTelefono: '',
            });
            setShowCreateModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Registrar Jugador</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Buscar por nombre, correo o teléfono..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterNivel}
            onChange={(e) => {
              setFilterNivel(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todos los niveles</option>
            <option value="Principiante">Principiante</option>
            <option value="Intermedio">Intermedio</option>
            <option value="Avanzado">Avanzado</option>
            <option value="Pro">Pro</option>
          </select>

          <select
            value={filterEstado}
            onChange={(e) => {
              setFilterEstado(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todas las cuentas</option>
            <option value="Activo">Activos</option>
            <option value="Suspendido">Suspendidos</option>
            <option value="Prueba">Cuenta de prueba</option>
          </select>
        </div>
      </div>

      {/* Players Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginatedPlayers.map((u) => {
          const userBookings = state.reservas.filter((r) => r.usuarioId === u.id);
          const stats = getPlayerSportStats(u.id, state.resultados, state.partidos);
          const cuenta = u.estadoCuenta || 'Activo';

          return (
            <div
              key={u.id}
              className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs hover:border-slate-300 transition flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <PlayerAvatar nombre={u.nombre} seed={u.avatarSeed} size="md" />
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-sm text-[#18243E] truncate">{u.nombre}</h3>
                      <p className="text-[11px] text-slate-500 truncate">
                        {u.categoria} · {u.nivel}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-extrabold shrink-0 ${
                      cuenta === 'Suspendido'
                        ? 'bg-rose-100 text-rose-800'
                        : cuenta === 'Prueba'
                          ? 'bg-slate-200 text-slate-700'
                          : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {cuenta}
                  </span>
                </div>

                {u.esMenor && (
                  <div className="px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-[11px] text-amber-900 font-semibold flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">Menor · Tutor: {u.tutorNombre || 'Registrado'}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-2 p-2.5 bg-slate-50 rounded-xl text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Reservas
                    </span>
                    <strong className="text-slate-800 tabular-nums">{userBookings.length}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Partidos
                    </span>
                    <strong className="text-slate-800 tabular-nums">
                      {stats.partidosJugados} ({stats.efectividadPct}%)
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Ranking
                    </span>
                    <strong className="text-[#273758] tabular-nums">{u.elo[u.categoria]}</strong>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs">
                <button
                  type="button"
                  onClick={() => setDossierPlayer(u)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#18243E] hover:bg-[#273758] text-white text-xs font-bold cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-[#ACD638]" />
                  <span>Ver Expediente</span>
                </button>

                <div className="flex items-center gap-1">
                  {(!u.esMenor || !state.politicas.proteccionMenoresEstricta) ? (
                    <button
                      type="button"
                      onClick={() => openContact(u)}
                      className="p-1.5 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 cursor-pointer"
                      title="Contactar por WhatsApp"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => openContact(u)}
                      className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 cursor-pointer"
                      title="Contactar únicamente al tutor autorizado"
                    >
                      <Shield className="w-3.5 h-3.5" />
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setEditingPlayer(u);
                      setFormData({
                        nombre: u.nombre,
                        email: u.email,
                        telefono: u.telefono,
                        provincia: u.provincia,
                        distrito: u.distrito,
                        categoria: u.categoria,
                        nivel: u.nivel,
                        esMenor: u.esMenor,
                        tutorNombre: u.tutorNombre || '',
                        tutorTelefono: u.tutorTelefono || '',
                      });
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-[#18243E] hover:bg-slate-100 cursor-pointer"
                    title="Editar Ficha"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 rounded-2xl border border-slate-200 text-xs">
          <span className="text-slate-500">
            Página {safePage} de {totalPages} ({players.length} jugadores)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 font-bold cursor-pointer"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 font-bold cursor-pointer"
            >
              Siguiente
            </button>
          </div>
        </div>
      )}

      {/* Player Administrative Dossier Modal */}
      {liveDossierPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-w-[95vw] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 sm:p-5 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <PlayerAvatar
                  nombre={liveDossierPlayer.nombre}
                  seed={liveDossierPlayer.avatarSeed}
                  size="md"
                />
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold truncate">{liveDossierPlayer.nombre}</h3>
                  <p className="text-[11px] text-slate-300 truncate">
                    {liveDossierPlayer.categoria} · {liveDossierPlayer.nivel} · Cuenta{' '}
                    {liveDossierPlayer.estadoCuenta || 'Activo'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDossierPlayer(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs">
              {/* Privacy boundary banner */}
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-600 flex items-start gap-2">
                <Lock className="w-4 h-4 text-[#273758] shrink-0 mt-0.5" />
                <span>
                  <strong>Privacidad del jugador:</strong> Las metas personales, equipamiento, notas privadas y disponibilidad no compartida pertenecen exclusivamente a la app del jugador y no se muestran ni editan aquí.
                </span>
              </div>

              {liveDossierPlayer.esMenor && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 space-y-1">
                  <div className="font-extrabold flex items-center gap-1.5">
                    <Shield className="w-4 h-4" />
                    <span>Expediente de Menor de Edad — Visibilidad Restringida</span>
                  </div>
                  <p>
                    Tutor responsable: <strong>{liveDossierPlayer.tutorNombre || 'Sin tutor'}</strong>{' '}
                    · Teléfono autorizado: <strong>{liveDossierPlayer.tutorTelefono || 'N/D'}</strong>
                  </p>
                </div>
              )}

              {/* Sport Stats strictly from confirmed non-private results */}
              {(() => {
                const stats = getPlayerSportStats(
                  liveDossierPlayer.id,
                  state.resultados,
                  state.partidos
                );
                const userBookings = state.reservas.filter(
                  (r) => r.usuarioId === liveDossierPlayer.id
                );
                const userClasses = state.clases.filter((cl) =>
                  cl.alumnosIds.includes(liveDossierPlayer.id)
                );

                return (
                  <>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">
                          Partidos válidos
                        </span>
                        <strong className="text-base font-extrabold text-[#1E2B45] tabular-nums">
                          {stats.partidosJugados} ({stats.ganados}G-{stats.perdidos}P)
                        </strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">
                          Efectividad
                        </span>
                        <strong className="text-base font-extrabold text-[#5E8210] tabular-nums">
                          {stats.efectividadPct}%
                        </strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">
                          Horas registradas
                        </span>
                        <strong className="text-base font-extrabold text-[#1E2B45] tabular-nums">
                          {stats.tieneDuracionRegistrada
                            ? `${stats.horasRegistradas} h`
                            : 'Sin registro'}
                        </strong>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">
                          Asistencia / Clases
                        </span>
                        <strong className="text-base font-extrabold text-[#1E2B45] tabular-nums">
                          {liveDossierPlayer.asistenciaScore}% · {userClasses.length} cl.
                        </strong>
                      </div>
                    </div>

                    {/* Booking History */}
                    <div className="space-y-2">
                      <h4 className="font-extrabold text-[#1E2B45] uppercase tracking-wider text-[11px]">
                        Historial de Reservas ({userBookings.length})
                      </h4>
                      {userBookings.length === 0 ? (
                        <p className="text-slate-400 italic">Sin reservas registradas.</p>
                      ) : (
                        <div className="space-y-1.5 max-h-40 overflow-y-auto">
                          {userBookings.map((r) => (
                            <div
                              key={r.id}
                              className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                            >
                              <div>
                                <span className="font-mono font-bold text-[#18243E]">
                                  {r.codigo}
                                </span>
                                <span className="text-slate-500 ml-2">
                                  {r.fecha} · {r.horaInicio}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-[#18243E] tabular-nums">
                                  {formatUSD(r.totalPagado)}
                                </span>
                                <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-bold">
                                  {r.estado}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                );
              })()}

              {/* Account Status & Moderation Actions */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateJugador(liveDossierPlayer.id, {
                        estadoCuenta:
                          (liveDossierPlayer.estadoCuenta || 'Activo') === 'Suspendido'
                            ? 'Activo'
                            : 'Suspendido',
                      })
                    }
                    className={`px-3 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${
                      (liveDossierPlayer.estadoCuenta || 'Activo') === 'Suspendido'
                        ? 'bg-[#ACD638] text-[#16223B]'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {(liveDossierPlayer.estadoCuenta || 'Activo') === 'Suspendido'
                      ? 'Reactivar Cuenta'
                      : 'Suspender Cuenta'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      createModerationReport({
                        sedeId: activeSede.id,
                        origen: 'Jugador',
                        referenciaId: liveDossierPlayer.id,
                        usuarioReportadoId: liveDossierPlayer.id,
                        motivo: 'Seguimiento administrativo desde expediente',
                        detalleAutorizado: `Revisión solicitada sobre ficha de ${liveDossierPlayer.nombre}.`,
                        involucraMenor: liveDossierPlayer.esMenor,
                      });
                      setDossierPlayer(null);
                      onNavigate?.('comunidad', { tab: 'MODERACION' });
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span>Reportar Incidencia</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDossierPlayer(null)}
                  className="px-4 py-2 rounded-xl bg-[#18243E] text-white text-xs font-bold cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Player Modal */}
      {(showCreateModal || editingPlayer) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                {editingPlayer ? 'Editar Jugador' : 'Registrar Jugador'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingPlayer(null);
                }}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={editingPlayer ? handleUpdateSubmit : handleCreateSubmit}
              className="space-y-3"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Teléfono WhatsApp</label>
                <input
                  type="text"
                  required
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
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
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nivel</label>
                  <select
                    value={formData.nivel}
                    onChange={(e) =>
                      setFormData({ ...formData, nivel: e.target.value as SkillLevel })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="Principiante">Principiante</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                    <option value="Pro">Pro</option>
                  </select>
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700 pt-1">
                <input
                  type="checkbox"
                  checked={Boolean(formData.esMenor)}
                  onChange={(e) => setFormData({ ...formData, esMenor: e.target.checked })}
                  className="accent-[#ACD638]"
                />
                <span>Jugador menor de edad (requiere tutor)</span>
              </label>

              {formData.esMenor && (
                <div className="grid grid-cols-2 gap-2 p-3 rounded-xl bg-amber-50 border border-amber-200">
                  <div>
                    <label className="font-bold text-amber-900 block mb-1">Nombre Tutor</label>
                    <input
                      type="text"
                      value={formData.tutorNombre || ''}
                      onChange={(e) => setFormData({ ...formData, tutorNombre: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-amber-200 text-xs"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-amber-900 block mb-1">Tel. Tutor</label>
                    <input
                      type="text"
                      value={formData.tutorTelefono || ''}
                      onChange={(e) => setFormData({ ...formData, tutorTelefono: e.target.value })}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-amber-200 text-xs"
                    />
                  </div>
                </div>
              )}

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingPlayer(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  {editingPlayer ? 'Guardar Cambios' : 'Registrar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
