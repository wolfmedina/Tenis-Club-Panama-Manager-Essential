import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit2,
  ExternalLink,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Search,
  Shield,
  Star,
  Trophy,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { JugadorInput, RankingCategory, SkillLevel, Usuario } from '../../../types/tennis';

export const AdminPlayersView: React.FC = () => {
  const { state, createJugador, updateJugador, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [filterNivel, setFilterNivel] = useState<string>('ALL');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<Usuario | null>(null);

  // Form state
  const [formData, setFormData] = useState<JugadorInput>({
    nombre: '',
    email: '',
    telefono: '+507 6000-0000',
    provincia: 'Panamá',
    distrito: 'Ciudad de Panamá',
    categoria: 'Amateur',
    nivel: 'Intermedio',
  });

  const players = state.usuarios.filter((u) => {
    if (u.rol !== 'jugador') return false;
    if (filterNivel !== 'ALL' && u.nivel !== filterNivel) return false;
    if (
      search &&
      !u.nombre.toLowerCase().includes(search.toLowerCase()) &&
      !u.email.toLowerCase().includes(search.toLowerCase()) &&
      !u.telefono.includes(search)
    )
      return false;
    return true;
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim() || !formData.email.trim()) return;
    createJugador(formData);
    setShowCreateModal(false);
    setFormData({
      nombre: '',
      email: '',
      telefono: '+507 6000-0000',
      provincia: 'Panamá',
      distrito: 'Ciudad de Panamá',
      categoria: 'Amateur',
      nivel: 'Intermedio',
    });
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
    });
    setEditingPlayer(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Directorio de Jugadores
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase">
              {players.length} / 1.000 Registrados
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Registro y control de miembros del club, historial de reservas y contacto directo por WhatsApp.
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
            });
            setShowCreateModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Registrar Jugador</span>
        </button>
      </div>

      {/* Toolbar Filter */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nombre, email o teléfono..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterNivel}
            onChange={(e) => setFilterNivel(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todos los niveles</option>
            <option value="Principiante">Principiante</option>
            <option value="Intermedio">Intermedio</option>
            <option value="Avanzado">Avanzado</option>
            <option value="Pro">Pro</option>
          </select>
        </div>
      </div>

      {/* Players Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {players.map((u) => {
          const userBookings = state.reservas.filter((r) => r.usuarioId === u.id);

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
                      <p className="text-[11px] text-slate-400 truncate">{u.email}</p>
                    </div>
                  </div>

                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-extrabold shrink-0">
                    {u.nivel}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Teléfono
                    </span>
                    <strong className="text-slate-700 font-mono text-[11px] block mt-0.5">
                      {u.telefono}
                    </strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">
                      Reservas
                    </span>
                    <strong className="text-slate-700 font-bold block mt-0.5">
                      {userBookings.length} en historial
                    </strong>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const phoneClean = u.telefono.replace(/[^\d]/g, '');
                    window.open(`https://wa.me/${phoneClean}?text=Hola%20${encodeURIComponent(u.nombre)}%2C%20te%20saludamos%20de%20Tenis%20Club%20Panam%C3%A1.`, '_blank');
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-bold transition cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Contactar</span>
                </button>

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
                    });
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-[#18243E] hover:bg-slate-100 transition"
                  title="Editar Jugador"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Crear / Editar Jugador */}
      {(showCreateModal || editingPlayer) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                {editingPlayer ? 'Editar Jugador' : 'Registrar Nuevo Jugador'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingPlayer(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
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
                  placeholder="Ej. Roberto Gómez"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Correo Electrónico</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="ejemplo@correo.com"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Teléfono Móvil (WhatsApp)</label>
                <input
                  type="text"
                  required
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                  placeholder="+507 6000-0000"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nivel de Juego</label>
                  <select
                    value={formData.nivel}
                    onChange={(e) => setFormData({ ...formData, nivel: e.target.value as SkillLevel })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    <option value="Principiante">Principiante</option>
                    <option value="Intermedio">Intermedio</option>
                    <option value="Avanzado">Avanzado</option>
                    <option value="Pro">Pro</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Provincia</label>
                  <select
                    value={formData.provincia}
                    onChange={(e) => setFormData({ ...formData, provincia: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    <option value="Panamá">Panamá</option>
                    <option value="Panamá Oeste">Panamá Oeste</option>
                    <option value="Chiriquí">Chiriquí</option>
                    <option value="Colón">Colón</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingPlayer(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold shadow-sm"
                >
                  {editingPlayer ? 'Guardar Cambios' : 'Registrar Jugador'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
