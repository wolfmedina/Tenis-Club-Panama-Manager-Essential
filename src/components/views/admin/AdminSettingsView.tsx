import React, { useState } from 'react';
import {
  Bell,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  DollarSign,
  Globe,
  HelpCircle,
  Layers,
  Lock,
  RotateCcw,
  Send,
  Settings,
  Shield,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { AfiliacionClub } from '../../../types/tennis';

export const AdminSettingsView: React.FC = () => {
  const { state, resetDemoData, sendAdminNotification, showToast, updateAfiliacion } = useApp();

  const [activeTab, setActiveTab] = useState<
    'afiliaciones' | 'capacidad' | 'usuarios' | 'sistema'
  >('afiliaciones');

  // Broadcast Notification Form
  const [notifTitulo, setNotifTitulo] = useState('');
  const [notifMensaje, setNotifMensaje] = useState('');

  const adminUsers = state.usuarios.filter((u) => u.rol === 'admin' || u.rol === 'superadmin');

  const handleSendBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifTitulo.trim() || !notifMensaje.trim()) return;
    sendAdminNotification(notifTitulo.trim(), notifMensaje.trim(), 'Sistema');
    setNotifTitulo('');
    setNotifMensaje('');
    showToast('Aviso interno publicado');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
            Configuración y Modelo Comercial
          </h1>
          <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638]/25 text-[#42640F] text-[10px] font-extrabold uppercase">
            Essential 2K
          </span>
        </div>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Control de afiliaciones de clubes, alcance de la licencia Essential 2K y gestión de perfiles administrativos.
        </p>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs flex flex-wrap gap-1">
        {[
          { id: 'afiliaciones', label: 'Afiliaciones de Clubes', icon: Building2 },
          { id: 'capacidad', label: 'Capacidad Comercial Essential 2K', icon: Shield },
          { id: 'usuarios', label: 'Perfiles Administrativos', icon: Users },
          { id: 'sistema', label: 'Avisos y Demostración', icon: Bell },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                isActive
                  ? 'bg-[#18243E] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: AFILIACIONES DE CLUBES (Requirement 8)                             */}
      {/* ========================================================================= */}
      {activeTab === 'afiliaciones' && (
        <div className="space-y-6">
          {/* Commercial Model Note */}
          <div className="p-4 rounded-2xl bg-[#18243E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#ACD638] text-[#18243E] flex items-center justify-center font-extrabold shrink-0">
                <DollarSign className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">
                  Modelo Comercial de la Plataforma Essential 2K
                </h4>
                <p className="text-[11px] text-slate-300">
                  La plataforma opera como un software SaaS con tarifa fija por sede (mensual o anual). La plataforma <strong>no recibe, intermedia ni comisiona</strong> sobre los pagos de las reservas de los jugadores; cada club recibe el 100% de sus ingresos directamente.
                </p>
              </div>
            </div>
          </div>

          {/* Affiliations Table */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Registro Administrativo de Afiliaciones de Clubes
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Control demostrativo de planes y renovaciones de sedes participantes
                </p>
              </div>
              <span className="text-xs font-extrabold text-[#5E8210] bg-[#ACD638]/20 px-3 py-1 rounded-full">
                {state.afiliaciones.length} Clubes Afiliados
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase">
                    <th className="py-2.5">Club Afiliado</th>
                    <th className="py-2.5 text-center">Canchas Habilitadas</th>
                    <th className="py-2.5">Modalidad de Suscripción</th>
                    <th className="py-2.5">Importe de Afiliación</th>
                    <th className="py-2.5">Próxima Renovación</th>
                    <th className="py-2.5 text-right">Estado de la Afiliación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {state.afiliaciones.map((af) => (
                    <tr key={af.id} className="hover:bg-slate-50 transition">
                      <td className="py-3.5 font-extrabold text-[#18243E]">{af.clubNombre}</td>
                      <td className="py-3.5 text-center font-bold">{af.cantidadCanchas} canchas</td>
                      <td className="py-3.5">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 font-bold text-[11px]">
                          {af.modalidad}
                        </span>
                      </td>
                      <td className="py-3.5 font-extrabold text-[#273758] tabular-nums">
                        B/. {af.importeAfiliacion.toFixed(2)}{' '}
                        <span className="text-[10px] text-slate-400 font-normal">
                          /{af.modalidad === 'Anual' ? 'año' : 'mes'}
                        </span>
                      </td>
                      <td className="py-3.5 text-slate-600">{af.fechaRenovacion}</td>
                      <td className="py-3.5 text-right">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                            af.estado === 'Activo'
                              ? 'bg-emerald-100 text-emerald-800'
                              : af.estado === 'Pendiente'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {af.estado}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[11px] text-slate-400 italic pt-2">
              * Módulo demostrativo sin cobros automáticos recurrentes.
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: CAPACIDAD COMERCIAL ESSENTIAL 2K (Requirement 3)                   */}
      {/* ========================================================================= */}
      {activeTab === 'capacidad' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div>
            <h3 className="text-base font-extrabold text-[#1E2B45] flex items-center gap-2">
              <Shield className="w-5 h-5 text-[#5E8210]" />
              <span>Alcance Comercial de la Licencia Essential 2K (US$ 2.000)</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Capacidad incluida en el paquete de demostración comercial comercializado por US$ 2.000.
            </p>
          </div>

          {/* 4 Scope Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10.5px] font-bold text-slate-400 uppercase block">
                Sedes Participantes
              </span>
              <strong className="text-2xl font-extrabold text-[#18243E] block">
                {state.sedes.length} / 3 sedes
              </strong>
              <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                <div
                  className="bg-[#ACD638] h-1.5 rounded-full"
                  style={{ width: `${(state.sedes.length / 3) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                Hasta 3 sedes simultáneas
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10.5px] font-bold text-slate-400 uppercase block">
                Canchas en Total
              </span>
              <strong className="text-2xl font-extrabold text-[#18243E] block">
                {state.canchas.length} / 20 canchas
              </strong>
              <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                <div
                  className="bg-[#5E8210] h-1.5 rounded-full"
                  style={{ width: `${(state.canchas.length / 20) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                Hasta 20 canchas en total
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10.5px] font-bold text-slate-400 uppercase block">
                Jugadores Registrados
              </span>
              <strong className="text-2xl font-extrabold text-[#18243E] block">
                {state.usuarios.filter((u) => u.rol === 'jugador').length} / 1.000 miembros
              </strong>
              <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                <div
                  className="bg-[#273758] h-1.5 rounded-full"
                  style={{
                    width: `${Math.min(
                      100,
                      (state.usuarios.filter((u) => u.rol === 'jugador').length / 1000) * 100
                    )}%`,
                  }}
                />
              </div>
              <span className="text-[10px] text-slate-500 block mt-1">
                Hasta 1.000 usuarios en padrón
              </span>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1">
              <span className="text-[10.5px] font-bold text-slate-400 uppercase block">
                Estructura Administrativa
              </span>
              <strong className="text-base font-extrabold text-[#18243E] block mt-1">
                1 Admin General
              </strong>
              <span className="text-xs text-slate-600 block">
                + Admins independientes por sede
              </span>
              <span className="text-[10px] text-emerald-700 font-bold block mt-2">
                ● Separación de permisos activa
              </span>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-1">
            <span className="font-extrabold text-[#18243E] block">
              Nota sobre la capacidad demostrativa:
            </span>
            <p>
              Estos parámetros representan el alcance comercial ofrecido en la propuesta Essential 2K por US$ 2.000 para clubes de tenis en Panamá. No constituyen un límite técnico forzado, sino la delimitación contractual del producto.
            </p>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: USUARIOS Y PERFILES ADMINISTRATIVOS (Requirement 12)               */}
      {/* ========================================================================= */}
      {activeTab === 'usuarios' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h3 className="text-base font-extrabold text-[#1E2B45]">
              Perfiles Administrativos Demostrativos
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Simulación de permisos entre el Administrador General y Administradores independientes de Sede.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Perfil 1: Admin General */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#18243E] text-[#ACD638] flex items-center justify-center font-bold">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-[#18243E]">
                    Administrador General (Nacional)
                  </h4>
                  <span className="text-[11px] text-[#5E8210] font-bold">
                    Supervisión multi-sede global
                  </span>
                </div>
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                <li>Consulta y gestiona las 3 sedes participantes.</li>
                <li>Administra afiliaciones comerciales de clubes.</li>
                <li>Acceso a reportes agregados nacionales.</li>
                <li>Crea y configura nuevas sedes e instalaciones.</li>
              </ul>
            </div>

            {/* Perfil 2: Admin de Sede */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#ACD638] text-[#16223B] flex items-center justify-center font-bold">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-[#18243E]">
                    Administrador de Sede
                  </h4>
                  <span className="text-[11px] text-slate-500 font-bold">
                    Carlos Morales · Tenis Club Panamá
                  </span>
                </div>
              </div>
              <ul className="text-xs text-slate-600 space-y-1.5 list-disc list-inside">
                <li>Gestiona únicamente canchas y reservas de su sede.</li>
                <li>Valida y aprueba los pagos de sus clientes.</li>
                <li>Asigna horarios a sus instructores y clases.</li>
                <li>Consulta disponibilidad y bloquea turnos locales.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: AVISOS Y DEMOSTRACIÓN                                              */}
      {/* ========================================================================= */}
      {activeTab === 'sistema' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Emitir aviso */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45] flex items-center gap-2">
                <Bell className="w-4 h-4 text-[#5E8210]" />
                <span>Emitir Aviso Interno</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Publica una notificación demostrativa en el sistema
              </p>
            </div>

            <form onSubmit={handleSendBroadcast} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título del Aviso</label>
                <input
                  type="text"
                  required
                  value={notifTitulo}
                  onChange={(e) => setNotifTitulo(e.target.value)}
                  placeholder="Ej. Torneo Interno de Dobles este Sábado"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Mensaje</label>
                <textarea
                  rows={3}
                  required
                  value={notifMensaje}
                  onChange={(e) => setNotifMensaje(e.target.value)}
                  placeholder="Detalles del aviso para los administradores y usuarios..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#18243E] hover:bg-[#273758] text-white font-extrabold transition cursor-pointer flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5 text-[#ACD638]" />
                <span>Publicar Notificación</span>
              </button>
            </form>
          </div>

          {/* Reinicio demo */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="pb-2 border-b border-slate-100">
                <h3 className="text-base font-extrabold text-[#1E2B45] flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-slate-600" />
                  <span>Control de Datos de Demostración</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Restaura los 3 clubes, las 9 canchas y los casos demostrativos de validación de pagos.
                </p>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed">
                Si modificaste o aprobaste pagos durante una demostración comercial y deseas volver a mostrar el estado inicial con comprobantes pendientes de validación, puedes reiniciar los datos en cualquier momento.
              </p>
            </div>

            <button
              type="button"
              onClick={resetDemoData}
              className="w-full py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] font-extrabold text-xs transition cursor-pointer flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4 text-slate-500" />
              <span>Restablecer Datos Iniciales Essential 2K</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
