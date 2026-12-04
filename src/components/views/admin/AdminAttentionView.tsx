import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  CheckCircle2,
  Plus,
  Send,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { AdminModule, NavFilterIntent, Notificacion } from '../../../types/tennis';

interface AdminAttentionViewProps {
  onNavigate?: (mod: AdminModule, intent?: NavFilterIntent) => void;
}

export const AdminAttentionView: React.FC<AdminAttentionViewProps> = ({ onNavigate }) => {
  const {
    state,
    currentUser,
    activeSede,
    hasPermission,
    updateAttentionTicket,
    sendAdminNotification,
    markAllNotificationsRead,
  } = useApp();

  const [filterCat, setFilterCat] = useState<string>('ALL');
  const [filterEstado, setFilterEstado] = useState<string>('ALL');
  const [showNewModal, setShowNewModal] = useState(false);

  const [titulo, setTitulo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [categoria, setCategoria] = useState<Notificacion['categoria']>('Sistema');
  const [prioridad, setPrioridad] = useState<'Alta' | 'Media' | 'Baja'>('Media');

  const staffUsers = state.usuarios.filter((u) => u.rol !== 'jugador');

  const items = state.notificaciones.filter((n) => {
    if (
      currentUser.rol !== 'superadmin' &&
      n.sedeId &&
      n.sedeId !== activeSede.id &&
      n.usuarioId !== currentUser.id
    ) {
      return false;
    }
    if (filterCat !== 'ALL' && n.categoria !== filterCat) return false;
    const est = n.estadoAtencion || 'Pendiente';
    if (filterEstado !== 'ALL' && est !== filterEstado) return false;
    return true;
  });

  const handleEmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !mensaje.trim()) return;
    sendAdminNotification(titulo.trim(), mensaje.trim(), categoria, prioridad, activeSede.id);
    setShowNewModal(false);
    setTitulo('');
    setMensaje('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
            Cola de Atención y Notificaciones
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Seguimiento de pagos, espera, disputas, moderación y avisos internos por sede.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#1E2B45] cursor-pointer"
          >
            Marcar leídas
          </button>
          <button
            type="button"
            onClick={() => setShowNewModal(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] text-[#16223B] text-xs font-extrabold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Emitir Aviso</span>
          </button>
        </div>
      </div>

      {/* Explicit Demo Dispatch Disclaimer */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700">
        <strong>Canal local demostrativo:</strong> Los avisos de esta cola permanecen dentro del panel administrativo. No se envían notificaciones push, correo electrónico ni mensajes de WhatsApp automáticos.
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 flex flex-wrap items-center gap-2 text-xs">
        <select
          value={filterCat}
          onChange={(e) => setFilterCat(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold text-[#1E2B45]"
        >
          <option value="ALL">Todas las categorías</option>
          <option value="Pago">Pago</option>
          <option value="Espera">Espera</option>
          <option value="Disputa">Disputa</option>
          <option value="Moderación">Moderación</option>
          <option value="Reserva">Reserva</option>
          <option value="Clase">Clase</option>
          <option value="Sistema">Sistema</option>
        </select>

        <select
          value={filterEstado}
          onChange={(e) => setFilterEstado(e.target.value)}
          className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold text-[#1E2B45]"
        >
          <option value="ALL">Todos los estados</option>
          <option value="Pendiente">Pendiente</option>
          <option value="En proceso">En proceso</option>
          <option value="Resuelta">Resuelta</option>
        </select>
      </div>

      {/* Attention Queue Items */}
      <div className="space-y-3">
        {items.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center text-xs text-slate-500 border border-slate-200">
            No hay elementos en la cola con este filtro.
          </div>
        ) : (
          items.map((n) => {
            const est = n.estadoAtencion || 'Pendiente';
            return (
              <div
                key={n.id}
                className={`bg-white rounded-2xl p-4 sm:p-5 border shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs ${
                  est === 'Pendiente' && n.prioridad === 'Alta'
                    ? 'border-amber-300 bg-amber-50/20'
                    : 'border-slate-200'
                }`}
              >
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        est === 'Resuelta'
                          ? 'bg-emerald-100 text-emerald-800'
                          : est === 'En proceso'
                            ? 'bg-sky-100 text-sky-800'
                            : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {est}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                      {n.categoria} · Prioridad {n.prioridad || 'Media'}
                    </span>
                    <span className="text-[11px] text-slate-400">{n.fechaTexto}</span>
                  </div>

                  <h3 className="text-sm font-extrabold text-[#1E2B45]">{n.titulo}</h3>
                  <p className="text-slate-600 leading-relaxed">{n.mensaje}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={n.asignadoA || ''}
                    onChange={(e) => updateAttentionTicket(n.id, { asignadoA: e.target.value })}
                    aria-label="Asignar responsable"
                    className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-semibold"
                  >
                    <option value="">Sin asignar</option>
                    {staffUsers.map((st) => (
                      <option key={st.id} value={st.nombre}>
                        {st.nombre}
                      </option>
                    ))}
                  </select>

                  {est !== 'Resuelta' && (
                    <>
                      {est === 'Pendiente' && (
                        <button
                          type="button"
                          onClick={() =>
                            updateAttentionTicket(n.id, { estadoAtencion: 'En proceso', leida: true })
                          }
                          className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold cursor-pointer"
                        >
                          En proceso
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          updateAttentionTicket(n.id, { estadoAtencion: 'Resuelta', leida: true })
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold flex items-center gap-1 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Resolver</span>
                      </button>
                    </>
                  )}

                  {n.moduloDestino && hasPermission(n.moduloDestino) && (
                    <button
                      type="button"
                      onClick={() => onNavigate?.(n.moduloDestino!)}
                      className="px-3 py-1.5 rounded-xl bg-[#18243E] text-white font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <span>Abrir</span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#ACD638]" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Emit Notice Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">Emitir Aviso Interno</h3>
              <button
                type="button"
                onClick={() => setShowNewModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título *</label>
                <input
                  type="text"
                  required
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Categoría</label>
                  <select
                    value={categoria}
                    onChange={(e) => setCategoria(e.target.value as Notificacion['categoria'])}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="Sistema">Sistema</option>
                    <option value="Reserva">Reserva</option>
                    <option value="Pago">Pago</option>
                    <option value="Clase">Clase</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Prioridad</label>
                  <select
                    value={prioridad}
                    onChange={(e) => setPrioridad(e.target.value as 'Alta' | 'Media' | 'Baja')}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Mensaje *</label>
                <textarea
                  rows={3}
                  required
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#18243E] text-white font-extrabold flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#ACD638]" />
                <span>Publicar en Cola Local</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
