import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  Download,
  ExternalLink,
  Eye,
  Filter,
  Layers,
  MapPin,
  MessageCircle,
  Receipt,
  RotateCcw,
  Search,
  Send,
  Shield,
  Smartphone,
  Trash2,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { PaymentMethod, Reserva, ReservaEstado } from '../../../types/tennis';
import { formatHour12 } from '../../../utils/tennisLogic';

export const AdminPaymentValidationView: React.FC = () => {
  const { state, activeSede, approvePayment, rejectPayment, showToast } = useApp();

  const [search, setSearch] = useState('');
  const [filterSede, setFilterSede] = useState<string>('ALL');
  const [filterEstado, setFilterEstado] = useState<string>('PENDIENTES'); // 'ALL' | 'PENDIENTES' | 'APROBADOS' | 'RECHAZADOS'
  const [filterMetodo, setFilterMetodo] = useState<string>('ALL');

  // Modals
  const [viewingReserva, setViewingReserva] = useState<Reserva | null>(null);
  const [rejectingReserva, setRejectingReserva] = useState<Reserva | null>(null);
  const [rejectReasonPreset, setRejectReasonPreset] = useState('Referencia no encontrada en la cuenta bancaria / Yappy');
  const [rejectReasonCustom, setRejectReasonCustom] = useState('');
  const [whatsappModalReserva, setWhatsappModalReserva] = useState<Reserva | null>(null);

  // Compute live reservations for this view
  const allReservas = state.reservas.filter((r) => {
    // Sede filter
    if (filterSede !== 'ALL' && r.sedeId !== filterSede) return false;

    // Estado filter
    if (filterEstado === 'PENDIENTES') {
      if (r.estado !== 'Pendiente de validación' && r.pagoEstado !== 'Pendiente') return false;
    } else if (filterEstado === 'APROBADOS') {
      if (r.pagoEstado !== 'Aprobado') return false;
    } else if (filterEstado === 'RECHAZADOS') {
      if (r.pagoEstado !== 'Rechazado' && r.estado !== 'Rechazada') return false;
    }

    // Método filter
    if (filterMetodo !== 'ALL' && r.metodoPago !== filterMetodo) return false;

    // Search query
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const codeMatch = r.codigo.toLowerCase().includes(q);
      const nameMatch = r.participantes.some((p) => p.toLowerCase().includes(q));
      const refMatch = (r.referenciaPago || '').toLowerCase().includes(q);
      if (!codeMatch && !nameMatch && !refMatch) return false;
    }

    return true;
  });

  // Calculate dynamic KPIs strictly from state
  const totalPendientes = state.reservas.filter(
    (r) => (filterSede === 'ALL' || r.sedeId === filterSede) &&
           (r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente')
  ).length;

  const totalAprobados = state.reservas.filter(
    (r) => (filterSede === 'ALL' || r.sedeId === filterSede) && r.pagoEstado === 'Aprobado'
  ).length;

  const totalRechazados = state.reservas.filter(
    (r) => (filterSede === 'ALL' || r.sedeId === filterSede) &&
           (r.pagoEstado === 'Rechazado' || r.estado === 'Rechazada')
  ).length;

  const montoConfirmado = state.reservas
    .filter((r) => (filterSede === 'ALL' || r.sedeId === filterSede) && r.pagoEstado === 'Aprobado')
    .reduce((sum, r) => sum + r.totalPagado, 0);

  const handleConfirmRejection = () => {
    if (!rejectingReserva) return;
    const finalReason = rejectReasonCustom.trim() || rejectReasonPreset;
    rejectPayment(rejectingReserva.id, finalReason);
    setRejectingReserva(null);
    setRejectReasonCustom('');
  };

  const generateWhatsappMessage = (r: Reserva) => {
    const sede = state.sedes.find((s) => s.id === r.sedeId);
    const cancha = state.canchas.find((c) => c.id === r.canchaId);
    const jugador = r.participantes[0] || 'Jugador';

    if (r.estado === 'Confirmada') {
      return `¡Hola ${jugador}! Te saludamos de ${sede?.nombre || 'Tenis Club'}. Queremos confirmarte que tu pago por B/. ${r.totalPagado.toFixed(2)} (${r.referenciaPago || r.metodoPago}) fue verificado exitosamente. Tu reserva *${r.codigo}* en la cancha *${cancha?.nombre || 'cancha'}* está confirmada para el *${r.fecha}* a las *${formatHour12(r.horaInicio)}*. ¡Te esperamos!`;
    }

    if (r.estado === 'Rechazada') {
      return `Hola ${jugador}, te contactamos de ${sede?.nombre || 'Tenis Club'} respecto a tu reserva *${r.codigo}*. Tu comprobante de pago no pudo ser validado (${r.motivoRechazo || 'referencia no encontrada'}). El turno ha sido liberado temporalmente. Si ya realizaste el débito, por favor envíanos la captura clara por este medio para ayudarte.`;
    }

    return `Hola ${jugador}, te saludamos de ${sede?.nombre || 'Tenis Club'}. Vemos tu solicitud de reserva *${r.codigo}* para el ${r.fecha} a las ${formatHour12(r.horaInicio)} en ${cancha?.nombre || 'cancha'}. Por favor envíanos tu comprobante Yappy o ACH para aprobar tu turno de inmediato. ¡Muchas gracias!`;
  };

  const handleCopyWhatsapp = (text: string) => {
    navigator.clipboard?.writeText(text);
    showToast('Mensaje copiado al portapapeles');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Validación de Pagos
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638]/25 text-[#42640F] text-[10px] font-extrabold uppercase tracking-wider border border-[#ACD638]/40">
              Módulo Essential 2K
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Bandeja de verificación de comprobantes Yappy y ACH recibidos directamente por las sedes.
          </p>
        </div>

        {/* Commercial Clarification Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold self-start sm:self-auto">
          <Shield className="w-4 h-4 text-amber-600 shrink-0" />
          <span className="text-[11px] leading-tight">
            Pagos directos a las cuentas del club · Sin pasarelas ni comisiones intermediarias
          </span>
        </div>
      </div>

      {/* KPI Cards (strictly computed from live demo state) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Card 1: Pendientes */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-amber-200 shadow-xs relative overflow-hidden flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-wide">
              Por Revisar
            </span>
            <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tabular-nums">
              {totalPendientes}
            </span>
            <span className="text-xs text-amber-600 font-bold">
              {totalPendientes === 1 ? 'comprobante' : 'comprobantes'}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Requieren aprobación o rechazo manual
          </div>
        </div>

        {/* Card 2: Aprobados */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-emerald-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 uppercase tracking-wide">
              Confirmados
            </span>
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tabular-nums">
              {totalAprobados}
            </span>
            <span className="text-xs text-emerald-600 font-bold">pagos</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Reservas con horario garantizado
          </div>
        </div>

        {/* Card 3: Rechazados */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-rose-700 uppercase tracking-wide">
              Rechazados
            </span>
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center font-bold">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tabular-nums">
              {totalRechazados}
            </span>
            <span className="text-xs text-rose-600 font-bold">liberados</span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Horarios liberados en cancha
          </div>
        </div>

        {/* Card 4: Recaudación confirmada */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#273758] uppercase tracking-wide">
              Recaudación Validada
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#ACD638]/20 text-[#273758] flex items-center justify-center font-bold">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-1">
            <span className="text-xs text-slate-500 font-bold">B/.</span>
            <span className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tabular-nums">
              {montoConfirmado.toFixed(2)}
            </span>
          </div>
          <div className="mt-2 text-[11px] text-slate-400">
            Ingreso real en cuentas bancarias
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {[
              { id: 'PENDIENTES', label: 'Pendientes de Revisión', count: totalPendientes, alert: totalPendientes > 0 },
              { id: 'APROBADOS', label: 'Aprobados', count: totalAprobados },
              { id: 'RECHAZADOS', label: 'Rechazados', count: totalRechazados },
              { id: 'ALL', label: 'Todos los Registros' },
            ].map((tab) => {
              const active = filterEstado === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterEstado(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-[#18243E] text-white shadow-xs'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                        active
                          ? 'bg-[#ACD638] text-[#18243E]'
                          : tab.alert
                            ? 'bg-amber-500 text-white animate-pulse'
                            : 'bg-slate-300 text-slate-800'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sede Selector */}
          <div className="flex items-center gap-2">
            <select
              value={filterSede}
              onChange={(e) => setFilterSede(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
            >
              <option value="ALL">Todas las sedes (3)</option>
              {state.sedes.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre}
                </option>
              ))}
            </select>

            <select
              value={filterMetodo}
              onChange={(e) => setFilterMetodo(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
            >
              <option value="ALL">Todos los métodos</option>
              <option value="Yappy">Yappy</option>
              <option value="Transferencia Bancaria (ACH)">Transferencia ACH</option>
              <option value="Efectivo en Recepción">Efectivo en recepción</option>
            </select>
          </div>
        </div>

        {/* Search row */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código (ej. TCP-2405), nombre de jugador o referencia (#YAP-88419)..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
          />
        </div>
      </div>

      {/* Receipts Inbox Queue */}
      {allReservas.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 space-y-3">
          <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto">
            <CheckCircle2 className="w-7 h-7 text-emerald-500" />
          </div>
          <h3 className="text-base font-extrabold text-[#1E2B45]">
            No hay comprobantes pendientes en este filtro
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Todos los pagos están procesados o no coinciden con los criterios de búsqueda actuales.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {allReservas.map((r) => {
            const sede = state.sedes.find((s) => s.id === r.sedeId);
            const cancha = state.canchas.find((c) => c.id === r.canchaId);
            const jugador = state.usuarios.find((u) => u.id === r.usuarioId) || {
              id: 'u_guest',
              nombre: r.participantes[0] || 'Jugador',
              telefono: '+507 6000-0000',
              avatarSeed: 'guest',
            };

            const isPending =
              r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente';
            const isApproved = r.pagoEstado === 'Aprobado';
            const isRejected = r.pagoEstado === 'Rechazado' || r.estado === 'Rechazada';

            return (
              <div
                key={r.id}
                className={`bg-white rounded-2xl p-4 sm:p-5 border transition-all ${
                  isPending
                    ? 'border-amber-300 shadow-sm ring-1 ring-amber-200/50 bg-amber-50/20'
                    : 'border-slate-200 shadow-xs hover:border-slate-300'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left Column: Booking & Player & Court Info */}
                  <div className="flex items-start gap-3.5 min-w-0">
                    <PlayerAvatar
                      nombre={jugador.nombre}
                      seed={jugador.avatarSeed || 'player'}
                      size="md"
                    />

                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-extrabold text-sm text-[#18243E] bg-slate-100 px-2 py-0.5 rounded-md">
                          {r.codigo}
                        </span>

                        {/* Status Badge */}
                        {isPending && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10.5px] font-extrabold border border-amber-300 animate-pulse">
                            <Clock className="w-3 h-3" />
                            Pendiente de Validación
                          </span>
                        )}
                        {isApproved && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10.5px] font-extrabold border border-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            Pago Confirmado
                          </span>
                        )}
                        {isRejected && (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10.5px] font-extrabold border border-rose-300">
                            <XCircle className="w-3 h-3" />
                            Pago Rechazado
                          </span>
                        )}

                        {/* Payment Method Badge */}
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                            r.metodoPago === 'Yappy'
                              ? 'bg-[#B8E62E]/25 text-[#2E4B0A] border border-[#ACD638]/60'
                              : r.metodoPago === 'Transferencia Bancaria (ACH)'
                                ? 'bg-sky-100 text-sky-900 border border-sky-300'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {r.metodoPago === 'Yappy' ? (
                            <Smartphone className="w-3 h-3 text-[#5E8210]" />
                          ) : (
                            <CreditCard className="w-3 h-3 text-sky-700" />
                          )}
                          <span>{r.metodoPago}</span>
                        </span>
                      </div>

                      {/* Player and Sede details */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span className="font-extrabold text-[#1E2B45]">{jugador.nombre}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-500 font-medium">{jugador.telefono}</span>
                        <span className="text-slate-400">·</span>
                        <span className="text-slate-700 font-semibold flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {sede?.nombre || 'Sede'} · {cancha?.nombre || 'Cancha'}
                        </span>
                      </div>

                      {/* Match timing and receipt submission time */}
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] text-slate-500">
                        <span>
                          Turno:{' '}
                          <strong className="text-slate-700">
                            {r.fecha} a las {formatHour12(r.horaInicio)} ({r.duracionMin}m)
                          </strong>
                        </span>
                        {r.comprobante?.fechaEnvio && (
                          <>
                            <span className="text-slate-300">|</span>
                            <span>
                              Enviado comprobante:{' '}
                              <strong className="text-slate-700">
                                {r.comprobante.fechaEnvio}
                              </strong>
                            </span>
                          </>
                        )}
                        {r.referenciaPago && (
                          <>
                            <span className="text-slate-300">|</span>
                            <span>
                              Ref:{' '}
                              <strong className="font-mono text-[#273758] font-bold">
                                {r.referenciaPago}
                              </strong>
                            </span>
                          </>
                        )}
                      </div>

                      {/* Rejection note if applicable */}
                      {r.motivoRechazo && (
                        <div className="mt-1.5 p-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                          <strong className="font-bold">Motivo del rechazo:</strong>{' '}
                          {r.motivoRechazo}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Amount + Mandatory Action Buttons */}
                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-end xl:items-center justify-between lg:justify-end gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="text-left sm:text-right lg:text-right pr-2">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                        Importe a Cobrar
                      </span>
                      <span className="text-xl sm:text-2xl font-extrabold text-[#18243E] tabular-nums">
                        B/. {r.totalPagado.toFixed(2)}
                      </span>
                    </div>

                    {/* Action Buttons strictly matching Requirement 7 */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* BOTÓN 1: VER COMPROBANTE */}
                      <button
                        type="button"
                        onClick={() => setViewingReserva(r)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                        title="Ver comprobante gráfico y datos de la transferencia"
                      >
                        <Eye className="w-3.5 h-3.5 text-slate-600" />
                        <span>Ver Comprobante</span>
                      </button>

                      {/* BOTÓN 2: APROBAR PAGO */}
                      {isPending && (
                        <button
                          type="button"
                          onClick={() => approvePayment(r.id)}
                          className="px-3.5 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
                          title="Aprobar pago y confirmar reserva"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#16223B]" />
                          <span>Aprobar Pago</span>
                        </button>
                      )}

                      {/* BOTÓN 3: RECHAZAR PAGO */}
                      {isPending && (
                        <button
                          type="button"
                          onClick={() => {
                            setRejectingReserva(r);
                            setRejectReasonPreset('Referencia no encontrada en la cuenta bancaria / Yappy');
                            setRejectReasonCustom('');
                          }}
                          className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          title="Rechazar comprobante y liberar el horario de la cancha"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Rechazar</span>
                        </button>
                      )}

                      {/* BOTÓN 4: CONTACTAR POR WHATSAPP */}
                      <button
                        type="button"
                        onClick={() => setWhatsappModalReserva(r)}
                        className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                        title="Contactar al cliente por WhatsApp con mensaje pre-redactado"
                      >
                        <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                        <span>WhatsApp</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: VER COMPROBANTE DEMOSTRATIVO DE ALTA FIDELIDAD                    */}
      {/* ========================================================================= */}
      {viewingReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-4 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#ACD638]" />
                <h3 className="text-sm font-extrabold uppercase tracking-wide">
                  Comprobante de Pago Demostrativo
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingReserva(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Voucher Render Body */}
            <div className="p-5 overflow-y-auto space-y-4">
              {viewingReserva.metodoPago === 'Yappy' ? (
                /* Authentic Yappy Voucher Styling */
                <div className="rounded-2xl border-2 border-[#ACD638] overflow-hidden shadow-sm bg-gradient-to-b from-[#FAFDF5] to-white">
                  <div className="bg-[#B8E62E] p-4 text-[#16223B] flex items-center justify-between">
                    <div>
                      <span className="font-extrabold text-lg tracking-tight block">Yappy</span>
                      <span className="text-[10px] font-bold uppercase tracking-wider block opacity-90">
                        Transferencia Exitosa
                      </span>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-[#16223B] text-[#ACD638] flex items-center justify-center font-extrabold text-sm">
                      ✓
                    </div>
                  </div>

                  <div className="p-4 space-y-3 text-xs">
                    <div className="text-center py-2 border-b border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Monto Transferido
                      </span>
                      <span className="text-3xl font-extrabold text-[#16223B] tabular-nums block">
                        B/. {viewingReserva.totalPagado.toFixed(2)}
                      </span>
                    </div>

                    <div className="space-y-2 text-slate-700">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Destinatario:</span>
                        <strong className="text-[#18243E]">
                          {state.sedes.find((s) => s.id === viewingReserva.sedeId)?.datosYappy
                            ?.nombreDirectorio || '@TenisClubPanama'}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Emisor:</span>
                        <strong className="text-[#18243E]">
                          {viewingReserva.participantes[0]}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Fecha y Hora:</span>
                        <span className="font-medium">
                          {viewingReserva.comprobante?.fechaEnvio || '2026-11-27 15:42'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Número de Confirmación:</span>
                        <span className="font-mono font-bold text-[#5E8210]">
                          {viewingReserva.referenciaPago || '#YAP-88419'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Concepto / Turno:</span>
                        <span className="font-medium text-right max-w-[180px] truncate">
                          Reserva {viewingReserva.codigo} · {viewingReserva.fecha}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                /* Authentic ACH Voucher Styling */
                <div className="rounded-2xl border border-sky-300 overflow-hidden shadow-sm bg-gradient-to-b from-sky-50/50 to-white">
                  <div className="bg-[#18243E] p-4 text-white flex items-center justify-between">
                    <div>
                      <span className="font-bold text-sm block">Banco General · Transferencia ACH</span>
                      <span className="text-[10px] text-sky-300 font-semibold block">
                        Comprobante de Operación Bancaria
                      </span>
                    </div>
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>

                  <div className="p-4 space-y-3 text-xs">
                    <div className="text-center py-2 border-b border-slate-100">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Monto Débito
                      </span>
                      <span className="text-3xl font-extrabold text-[#18243E] tabular-nums block">
                        B/. {viewingReserva.totalPagado.toFixed(2)}
                      </span>
                    </div>

                    <div className="space-y-2 text-slate-700">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Cuenta Crédito:</span>
                        <strong className="text-[#18243E]">
                          {state.sedes.find((s) => s.id === viewingReserva.sedeId)?.datosBanco
                            ?.numeroCuenta || '03-72-01-098234-1'}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Titular Destino:</span>
                        <span className="font-semibold text-right max-w-[180px] truncate">
                          {state.sedes.find((s) => s.id === viewingReserva.sedeId)?.datosBanco
                            ?.titular || 'Tenis Club Panamá S.A.'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Emisor:</span>
                        <strong className="text-[#18243E]">
                          {viewingReserva.participantes[0]}
                        </strong>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">No. Referencia ACH:</span>
                        <span className="font-mono font-bold text-sky-900">
                          {viewingReserva.referenciaPago || '#ACH-0049281'}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Fecha de presentación:</span>
                        <span className="font-medium">
                          {viewingReserva.comprobante?.fechaEnvio || '2026-11-27 16:10'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Status & Actions inside Modal */}
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-500">Estado del pago:</span>
                  <span
                    className={`font-extrabold px-2 py-0.5 rounded-full text-[11px] ${
                      viewingReserva.pagoEstado === 'Aprobado'
                        ? 'bg-emerald-100 text-emerald-800'
                        : viewingReserva.pagoEstado === 'Rechazado'
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {viewingReserva.pagoEstado === 'Aprobado'
                      ? 'Confirmado / Aprobado'
                      : viewingReserva.pagoEstado === 'Rechazado'
                        ? 'Rechazado'
                        : 'Pendiente de Validación'}
                  </span>
                </div>

                {viewingReserva.pagoEstado === 'Pendiente' && (
                  <div className="flex gap-2 pt-2 border-t border-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        approvePayment(viewingReserva.id);
                        setViewingReserva(null);
                      }}
                      className="flex-1 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold text-xs transition cursor-pointer flex items-center justify-center gap-1.5 shadow-xs"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Aprobar Pago</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const target = viewingReserva;
                        setViewingReserva(null);
                        setRejectingReserva(target);
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition cursor-pointer"
                    >
                      Rechazar
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-3 bg-slate-100 border-t border-slate-200 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingReserva(null)}
                className="px-4 py-2 rounded-xl bg-white hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                Cerrar Visor
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: RECHAZAR PAGO Y LIBERAR HORARIO (Requirement 7)                  */}
      {/* ========================================================================= */}
      {rejectingReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Rechazar Comprobante de Pago
                </h3>
                <p className="text-xs text-slate-500">
                  Reserva {rejectingReserva.codigo} · {rejectingReserva.participantes[0]}
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Al confirmar el rechazo, el horario en la cancha será{' '}
              <strong className="text-rose-600 font-extrabold">liberado de inmediato</strong> para
              otros jugadores y se registrará el motivo de la denegación.
            </p>

            <div className="space-y-2 text-xs">
              <label className="font-bold text-slate-700 block">Motivo del rechazo:</label>
              {[
                'Referencia no encontrada en la cuenta bancaria / Yappy',
                'Monto transferido no coincide con la tarifa requerida',
                'Comprobante ilegible, incompleto o de otra fecha/hora',
                'Tiempo de tolerancia de espera agotado',
              ].map((preset) => (
                <label
                  key={preset}
                  className="flex items-start gap-2 p-2 rounded-xl hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-200 transition"
                >
                  <input
                    type="radio"
                    name="rejectReason"
                    checked={rejectReasonPreset === preset && !rejectReasonCustom}
                    onChange={() => {
                      setRejectReasonPreset(preset);
                      setRejectReasonCustom('');
                    }}
                    className="mt-0.5 accent-rose-600"
                  />
                  <span className="text-slate-700 text-xs">{preset}</span>
                </label>
              ))}

              <div className="pt-1">
                <label className="text-[11px] font-bold text-slate-500 block mb-1">
                  O escribe un motivo personalizado:
                </label>
                <input
                  type="text"
                  value={rejectReasonCustom}
                  onChange={(e) => setRejectReasonCustom(e.target.value)}
                  placeholder="Ej. Transferencia ACH rebotada por número de cuenta erróneo..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setRejectingReserva(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRejection}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold transition cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
              >
                <XCircle className="w-4 h-4" />
                <span>Rechazar y Liberar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: CONTACTAR POR WHATSAPP (Requirement 7)                          */}
      {/* ========================================================================= */}
      {whatsappModalReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <MessageCircle className="w-5 h-5 text-emerald-600" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-[#1E2B45]">
                    Contactar por WhatsApp
                  </h3>
                  <p className="text-xs text-slate-500">
                    {whatsappModalReserva.participantes[0]} · Tel:{' '}
                    {state.usuarios.find((u) => u.id === whatsappModalReserva.usuarioId)?.telefono ||
                      '+507 6241-8890'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappModalReserva(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs">
              <label className="font-bold text-slate-700 block">
                Mensaje pre-formateado oficial de la sede:
              </label>
              <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-200 text-slate-800 text-xs leading-relaxed font-sans">
                {generateWhatsappMessage(whatsappModalReserva)}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() =>
                  handleCopyWhatsapp(generateWhatsappMessage(whatsappModalReserva))
                }
                className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-4 h-4 text-slate-500" />
                <span>Copiar Mensaje</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const phoneClean = (
                    state.usuarios.find((u) => u.id === whatsappModalReserva.usuarioId)
                      ?.telefono || '50762418890'
                  ).replace(/[^\d]/g, '');
                  const textEncoded = encodeURIComponent(
                    generateWhatsappMessage(whatsappModalReserva)
                  );
                  window.open(`https://wa.me/${phoneClean}?text=${textEncoded}`, '_blank');
                  showToast('Abriendo enlace de WhatsApp');
                  setWhatsappModalReserva(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Abrir WhatsApp Web</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
