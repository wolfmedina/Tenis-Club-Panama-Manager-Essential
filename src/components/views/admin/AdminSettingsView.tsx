import React, { useState } from 'react';
import {
  Building2,
  ClipboardList,
  DollarSign,
  FileCheck2,
  RotateCcw,
  Shield,
  Sliders,
  Users,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { RankingCategory, Role } from '../../../types/tennis';
import { formatUSD } from '../../../utils/tennisLogic';

const MI_CLUB_V2_CONTRACT: {
  id: string;
  jugadorModule: string;
  managerModule: string;
  contrato: string;
  estadoSync: string;
}[] = [
  {
    id: 'E01',
    jugadorModule: 'Mi Club Home / Resumen',
    managerModule: 'Dashboard Operativo',
    contrato: 'Resumen operativo por sede y período en USD.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E02',
    jugadorModule: 'Perfil Deportivo & Expediente',
    managerModule: 'Expediente de Jugador',
    contrato: 'Metas, equipamiento y notas privadas son exclusivas del jugador; Manager gestiona ficha y estado.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E03',
    jugadorModule: 'Reservas & Disponibilidad',
    managerModule: 'Agenda, Canchas y Bloqueos',
    contrato: 'Slot bloqueado en Confirmada / Pendiente de validación; externas privadas no bloquean.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E04',
    jugadorModule: 'Lista de Espera',
    managerModule: 'Lista de Espera de Canchas',
    contrato: 'Notifica al siguiente turno al cancelar/rechazar; ventana sin cobro ni reserva automática.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E05',
    jugadorModule: 'Partidos & Historial',
    managerModule: 'Partidos e Historial del Club',
    contrato: 'Reserva finalizada no genera resultado automático; externo privado excluido.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E06',
    jugadorModule: 'Resultados & Ranking',
    managerModule: 'Resultados, Disputas y Ranking',
    contrato: 'Solo Competitivos Confirmados puntúan una única vez; ranking interno no federativo.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E07',
    jugadorModule: 'Comunidad & Grupos',
    managerModule: 'Comunidad, Planificación y Moderación',
    contrato: 'Convocatorias con reserva vs. planificación sin bloqueo; moderación autorizada.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E08',
    jugadorModule: 'Clases & Coach',
    managerModule: 'Clases e Instructores',
    contrato: 'Cruce cancha + instructor; solo metas compartidas expresamente visibles.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E09',
    jugadorModule: 'Logros Básicos',
    managerModule: 'Logros Básicos',
    contrato: 'Hitos no monetarios derivados únicamente de resultados válidos confirmados.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E10',
    jugadorModule: 'Notificaciones',
    managerModule: 'Cola de Atención',
    contrato: 'Eventos de pago, espera, disputas y avisos (local demo sin push/WhatsApp automático).',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E11',
    jugadorModule: 'Comprobantes Yappy/ACH',
    managerModule: 'Validación Manual y Reportes USD',
    contrato: 'Cobro directo por sede, devolución manual y retención excluyendo cuentas Prueba.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
  {
    id: 'E12',
    jugadorModule: 'Reglas del Club',
    managerModule: 'Configuración, Políticas y Auditoría',
    contrato: 'Políticas editables con bitácora auditada y RBAC por sede.',
    estadoSync: 'Pendiente de sincronización entre proyectos',
  },
];

export const AdminSettingsView: React.FC = () => {
  const {
    state,
    resetDemoData,
    updatePoliticasClub,
    assignUserSedeRole,
  } = useApp();

  const [activeTab, setActiveTab] = useState<
    'afiliaciones' | 'politicas' | 'usuarios' | 'contrato' | 'auditoria' | 'capacidad'
  >('afiliaciones');

  const [horasCancel, setHorasCancel] = useState(state.politicas.horasCancelacionSinRecargo);
  const [plazoEspera, setPlazoEspera] = useState(state.politicas.plazoReclamacionEsperaMin);
  const [puntosBase, setPuntosBase] = useState(state.politicas.puntosVictoriaBase);
  const [cats, setCats] = useState<RankingCategory[]>(state.politicas.categoriasHabilitadas);
  const [politicaMotivo, setPoliticaMotivo] = useState('Actualización operativa de sede');

  const staffUsers = state.usuarios.filter((u) => u.rol !== 'jugador');

  const toggleCat = (c: RankingCategory) => {
    setCats((prev) =>
      prev.includes(c) ? (prev.length > 1 ? prev.filter((x) => x !== c) : prev) : [...prev, c]
    );
  };

  const handleSavePolicies = (e: React.FormEvent) => {
    e.preventDefault();
    updatePoliticasClub(
      {
        horasCancelacionSinRecargo: horasCancel,
        plazoReclamacionEsperaMin: plazoEspera,
        puntosVictoriaBase: puntosBase,
        categoriasHabilitadas: cats,
      },
      politicaMotivo.trim() || 'Ajuste de políticas'
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
            Configuración, Políticas y Contrato
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Afiliaciones en USD, políticas del club, permisos RBAC por sede, auditoría y contrato Mi Club V2.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemoData}
          className="px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-extrabold text-[#18243E] flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Restablecer Demo</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs flex flex-wrap gap-1 text-xs font-extrabold">
        {[
          { id: 'afiliaciones', label: 'Afiliaciones USD', icon: Building2 },
          { id: 'politicas', label: 'Políticas y Reglas', icon: Sliders },
          { id: 'usuarios', label: 'Roles por Sede (RBAC)', icon: Users },
          { id: 'contrato', label: 'Contrato Mi Club (E01–E12)', icon: FileCheck2 },
          { id: 'auditoria', label: `Auditoría (${state.auditoria.length})`, icon: ClipboardList },
          { id: 'capacidad', label: 'Alcance Essential 2K', icon: Shield },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl cursor-pointer ${
                isActive ? 'bg-[#18243E] text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'afiliaciones' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#18243E] text-white flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#ACD638] text-[#18243E] flex items-center justify-center shrink-0">
              <DollarSign className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-200">
              Suscripción fija mensual/anual en USD por sede. La plataforma no retiene ni comisiona pagos de reservas.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase">
                  <th className="py-2.5">Club Afiliado</th>
                  <th className="py-2.5 text-center">Canchas</th>
                  <th className="py-2.5">Modalidad</th>
                  <th className="py-2.5">Importe USD</th>
                  <th className="py-2.5">Renovación</th>
                  <th className="py-2.5 text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {state.afiliaciones.map((af) => (
                  <tr key={af.id}>
                    <td className="py-3 font-extrabold text-[#18243E]">{af.clubNombre}</td>
                    <td className="py-3 text-center tabular-nums">{af.cantidadCanchas}</td>
                    <td className="py-3">{af.modalidad}</td>
                    <td className="py-3 font-extrabold text-[#273758] tabular-nums">
                      {formatUSD(af.importeAfiliacion)} / {af.modalidad === 'Anual' ? 'año' : 'mes'}
                    </td>
                    <td className="py-3 text-slate-600">{af.fechaRenovacion}</td>
                    <td className="py-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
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
        </div>
      )}

      {activeTab === 'politicas' && (
        <form
          onSubmit={handleSavePolicies}
          className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 space-y-4 text-xs"
        >
          <h3 className="text-base font-extrabold text-[#1E2B45]">
            Políticas Operativas y Reglas Deportivas (Auditadas)
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Ventana cancelación sin recargo (horas)
              </label>
              <input
                type="number"
                min={1}
                max={48}
                value={horasCancel}
                onChange={(e) => setHorasCancel(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Ventana reclamación lista de espera (min)
              </label>
              <input
                type="number"
                min={15}
                max={240}
                value={plazoEspera}
                onChange={(e) => setPlazoEspera(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">
                Factor base ranking interno (pts)
              </label>
              <input
                type="number"
                min={8}
                max={64}
                value={puntosBase}
                onChange={(e) => setPuntosBase(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 font-bold"
              />
            </div>
          </div>

          <div>
            <span className="font-bold text-slate-700 block mb-2">Categorías habilitadas:</span>
            <div className="flex flex-wrap gap-2">
              {(['Junior', 'Amateur', 'Profesional'] as RankingCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCat(cat)}
                  className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer border ${
                    cats.includes(cat)
                      ? 'bg-[#18243E] text-[#ACD638] border-[#18243E]'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Motivo del cambio (se registra en Auditoría)
            </label>
            <input
              type="text"
              required
              value={politicaMotivo}
              onChange={(e) => setPoliticaMotivo(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
          >
            Guardar Políticas en Auditoría
          </button>
        </form>
      )}

      {activeTab === 'usuarios' && (
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200 space-y-4 text-xs">
          <h3 className="text-base font-extrabold text-[#1E2B45]">
            Cuentas Administrativas y Permisos por Sede (RBAC)
          </h3>
          <div className="space-y-2.5">
            {staffUsers.map((u) => (
              <div
                key={u.id}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <strong className="text-sm text-[#18243E] block">{u.nombre}</strong>
                  <span className="text-slate-500">
                    {u.email} · Sedes:{' '}
                    {u.autorizadoSedes?.length
                      ? u.autorizadoSedes
                          .map((sid) => state.sedes.find((s) => s.id === sid)?.nombre || sid)
                          .join(', ')
                      : 'Global'}
                  </span>
                </div>
                <select
                  value={u.rol}
                  onChange={(e) =>
                    assignUserSedeRole(
                      u.id,
                      e.target.value as Role,
                      u.autorizadoSedes || [state.sedes[0]?.id || 'sede_tcp']
                    )
                  }
                  className="px-3 py-2 rounded-xl bg-white border border-slate-200 font-bold text-[#1E2B45]"
                >
                  <option value="superadmin">superadmin (Global)</option>
                  <option value="admin">admin (Sede)</option>
                  <option value="recepcion">recepcion</option>
                  <option value="finanzas">finanzas</option>
                  <option value="mantenimiento">mantenimiento</option>
                  <option value="instructor">instructor</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'contrato' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-300 text-amber-950 text-xs space-y-1">
            <strong className="block">
              Estado de sincronización externa: Pendiente de sincronización entre proyectos
            </strong>
            <p>
              Este panel administrativo opera sobre estado local demostrado; la app independiente del jugador (Mi Club V2) debe integrarse vía backend compartido. Brechas declaradas: clima en vivo, lector QR físico de recepción y envíos reales push/correo/WhatsApp.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-5 border border-slate-200 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[10px] font-bold text-slate-400 uppercase">
                  <th className="py-2.5">ID</th>
                  <th className="py-2.5">Módulo Jugador (Mi Club V2)</th>
                  <th className="py-2.5">Contraparte Manager V2</th>
                  <th className="py-2.5">Regla / Privacidad</th>
                  <th className="py-2.5">Estado Sincronización</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {MI_CLUB_V2_CONTRACT.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 font-mono font-bold text-[#273758]">{row.id}</td>
                    <td className="py-3 font-bold text-[#18243E]">{row.jugadorModule}</td>
                    <td className="py-3 font-semibold text-[#5E8210]">{row.managerModule}</td>
                    <td className="py-3 text-slate-600">{row.contrato}</td>
                    <td className="py-3">
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 text-[10px] font-bold">
                        {row.estadoSync}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'auditoria' && (
        <div className="bg-white rounded-3xl p-5 border border-slate-200 space-y-3 text-xs">
          <h3 className="text-base font-extrabold text-[#1E2B45]">
            Bitácora de Auditoría ({state.auditoria.length} eventos)
          </h3>
          <div className="space-y-2 max-h-[60vh] overflow-y-auto">
            {state.auditoria.map((a) => (
              <div
                key={a.id}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <strong className="text-[#18243E]">{a.accion}</strong>
                  <span className="text-slate-500 ml-2">
                    por {a.actor} ({a.rol})
                  </span>
                  <p className="text-slate-600 mt-0.5">{a.detalle}</p>
                </div>
                <span className="font-mono text-[11px] text-slate-400 shrink-0">{a.fecha}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'capacidad' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 space-y-4 text-xs">
          <h3 className="text-base font-extrabold text-[#1E2B45]">
            Alcance Comercial Essential 2K (USD)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Sedes</span>
              <strong className="text-2xl font-extrabold text-[#18243E] tabular-nums">
                {state.sedes.length} / {state.politicas.maxSedesEssential}
              </strong>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Canchas</span>
              <strong className="text-2xl font-extrabold text-[#18243E] tabular-nums">
                {state.canchas.length} / {state.politicas.maxCanchasEssential}
              </strong>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase block">
                Jugadores
              </span>
              <strong className="text-2xl font-extrabold text-[#18243E] tabular-nums">
                {state.usuarios.filter((u) => u.rol === 'jugador').length} /{' '}
                {state.politicas.maxJugadoresEssential}
              </strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
