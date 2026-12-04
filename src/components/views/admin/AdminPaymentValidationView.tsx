import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  DollarSign,
  ExternalLink,
  Eye,
  MapPin,
  MessageCircle,
  Receipt,
  RotateCcw,
  Search,
  Shield,
  Smartphone,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { NavFilterIntent, Reserva } from '../../../types/tennis';
import { formatHour12, formatUSD } from '../../../utils/tennisLogic';

interface AdminPaymentValidationViewProps {
  initialIntent?: NavFilterIntent | null;
}

export const AdminPaymentValidationView: React.FC<AdminPaymentValidationViewProps> = ({
  initialIntent,
}) => {
  const {
    state,
    currentUser,
    activeSede,
    approvePayment,
    rejectPayment,
    registerRefund,
    showToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [filterSede, setFilterSede] = useState<string>(
    currentUser.rol === 'superadmin' || currentUser.rol === 'finanzas' ? 'ALL' : activeSede.id
  );
  const [filterEstado, setFilterEstado] = useState<string>(
    initialIntent?.estado || 'PENDIENTES'
  );
  const [filterMetodo, setFilterMetodo] = useState<string>('ALL');

  const [viewingReserva, setViewingReserva] = useState<Reserva | null>(null);
  const [rejectingReserva, setRejectingReserva] = useState<Reserva | null>(null);
  const [rejectReasonPreset, setRejectReasonPreset] = useState(
    'Referencia no encontrada en la cuenta bancaria / Yappy'
  );
  const [rejectReasonCustom, setRejectReasonCustom] = useState('');
  const [refundReserva, setRefundReserva] = useState<Reserva | null>(null);
  const [refundMotivo, setRefundMotivo] = useState('Cancelación dentro de ventana permitida');
  const [whatsappModalReserva, setWhatsappModalReserva] = useState<Reserva | null>(null);

  useEffect(() => {
    if (initialIntent?.estado) {
      setFilterEstado(initialIntent.estado);
    }
  }, [initialIntent]);

  const effectiveSedeFilter =
    currentUser.rol === 'superadmin' || currentUser.rol === 'finanzas'
      ? filterSede
      : activeSede.id;

  const allReservas = state.reservas.filter((r) => {
    if (effectiveSedeFilter !== 'ALL' && r.sedeId !== effectiveSedeFilter) return false;

    if (filterEstado === 'PENDIENTES') {
      if (r.estado !== 'Pendiente de validación' && r.pagoEstado !== 'Pendiente') return false;
    } else if (filterEstado === 'APROBADOS') {
      if (r.pagoEstado !== 'Aprobado') return false;
    } else if (filterEstado === 'RECHAZADOS') {
      if (r.pagoEstado !== 'Rechazado' && r.estado !== 'Rechazada') return false;
    } else if (filterEstado === 'DEVUELTOS') {
      if (r.pagoEstado !== 'Devuelto') return false;
    }

    if (filterMetodo !== 'ALL' && r.metodoPago !== filterMetodo) return false;

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const codeMatch = r.codigo.toLowerCase().includes(q);
      const nameMatch = r.participantes.some((p) => p.toLowerCase().includes(q));
      const refMatch = (r.referenciaPago || '').toLowerCase().includes(q);
      if (!codeMatch && !nameMatch && !refMatch) return false;
    }

    return true;
  });

  const scopedReservas = state.reservas.filter(
    (r) => effectiveSedeFilter === 'ALL' || r.sedeId === effectiveSedeFilter
  );

  const totalPendientes = scopedReservas.filter(
    (r) => r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente'
  ).length;

  const totalAprobados = scopedReservas.filter((r) => r.pagoEstado === 'Aprobado').length;
  const totalRechazados = scopedReservas.filter(
    (r) => r.pagoEstado === 'Rechazado' || r.estado === 'Rechazada'
  ).length;
  const totalDevueltos = scopedReservas.filter((r) => r.pagoEstado === 'Devuelto').length;

  const montoConfirmado = scopedReservas
    .filter((r) => r.pagoEstado === 'Aprobado')
    .reduce((sum, r) => sum + r.totalPagado, 0);

  const handleConfirmRejection = () => {
    if (!rejectingReserva) return;
    const finalReason = rejectReasonCustom.trim() || rejectReasonPreset;
    rejectPayment(rejectingReserva.id, finalReason);
    setRejectingReserva(null);
    setRejectReasonCustom('');
  };

  const handleConfirmRefund = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundReserva || !refundMotivo.trim()) return;
    registerRefund(refundReserva.id, refundMotivo.trim());
    setRefundReserva(null);
  };

  const generateWhatsappMessage = (r: Reserva) => {
    const sede = state.sedes.find((s) => s.id === r.sedeId);
    const cancha = state.canchas.find((c) => c.id === r.canchaId);
    const jugador = r.participantes[0] || 'Jugador';

    if (r.estado === 'Confirmada') {
      return `¡Hola ${jugador}! De ${sede?.nombre || 'Tenis Club'} te confirmamos que tu pago por ${formatUSD(r.totalPagado)} (${r.referenciaPago || r.metodoPago}) fue validado. Reserva *${r.codigo}* en *${cancha?.nombre || 'cancha'}* el *${r.fecha}* a las *${formatHour12(r.horaInicio)}*.`;
    }
    if (r.estado === 'Rechazada') {
      return `Hola ${jugador}, de ${sede?.nombre || 'Tenis Club'} respecto a tu reserva *${r.codigo}*: no pudimos validar el comprobante (${r.motivoRechazo || 'referencia no encontrada'}) y el horario fue liberado.`;
    }
    return `Hola ${jugador}, de ${sede?.nombre || 'Tenis Club'} respecto a tu reserva *${r.codigo}* (${r.fecha} ${formatHour12(r.horaInicio)}). Por favor envíanos tu comprobante Yappy o ACH en USD para aprobar el turno.`;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Validación Manual de Pagos (USD)
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Comprobantes Yappy y ACH recibidos directamente en las cuentas de cada sede, más registro de devoluciones manuales.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-[11px] font-semibold self-start sm:self-auto">
          <Shield className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Sin pasarela externa · Sin monedero</span>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-amber-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase">Por Revisar</span>
            <Clock className="w-4 h-4 text-amber-700" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {totalPendientes}
          </div>
          <span className="text-[11px] text-slate-400">Pendientes de validación</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-emerald-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-700 uppercase">Confirmados</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {totalAprobados}
          </div>
          <span className="text-[11px] text-slate-400">Pagos aprobados</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-rose-700 uppercase">Rechazados / Dev.</span>
            <XCircle className="w-4 h-4 text-rose-700" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {totalRechazados} / {totalDevueltos}
          </div>
          <span className="text-[11px] text-slate-400">Horarios liberados</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#273758] uppercase">Validado USD</span>
            <DollarSign className="w-4 h-4 text-[#5E8210]" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {formatUSD(montoConfirmado, false)}
          </div>
          <span className="text-[11px] text-slate-400">En cuenta directa de sedes</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
            {[
              { id: 'PENDIENTES', label: 'Pendientes', count: totalPendientes },
              { id: 'APROBADOS', label: 'Aprobados', count: totalAprobados },
              { id: 'RECHAZADOS', label: 'Rechazados', count: totalRechazados },
              { id: 'DEVUELTOS', label: 'Devueltos', count: totalDevueltos },
              { id: 'ALL', label: 'Todos' },
            ].map((tab) => {
              const active = filterEstado === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterEstado(tab.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-[#18243E] text-white'
                      : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                  }`}
                >
                  <span>{tab.label}</span>
                  {tab.count !== undefined && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[10px] font-extrabold tabular-nums ${
                        active ? 'bg-[#ACD638] text-[#18243E]' : 'bg-slate-300 text-slate-800'
                      }`}
                    >
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(currentUser.rol === 'superadmin' || currentUser.rol === 'finanzas') && (
              <select
                value={filterSede}
                onChange={(e) => setFilterSede(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
              >
                <option value="ALL">Todas las sedes ({state.sedes.length})</option>
                {state.sedes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nombre}
                  </option>
                ))}
              </select>
            )}

            <select
              value={filterMetodo}
              onChange={(e) => setFilterMetodo(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
            >
              <option value="ALL">Todos los métodos</option>
              <option value="Yappy">Yappy</option>
              <option value="Transferencia Bancaria (ACH)">Transferencia ACH</option>
              <option value="Efectivo en Recepción">Efectivo en recepción</option>
              <option value="Tarjeta">Tarjeta</option>
            </select>
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código (TCP-2405), jugador o referencia..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
          />
        </div>
      </div>

      {/* Queue */}
      {allReservas.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-slate-200 text-xs text-slate-500">
          No hay registros de pago en este filtro.
        </div>
      ) : (
        <div className="space-y-3">
          {allReservas.map((r) => {
            const sede = state.sedes.find((s) => s.id === r.sedeId);
            const cancha = state.canchas.find((c) => c.id === r.canchaId);
            const jugador = state.usuarios.find((u) => u.id === r.usuarioId);
            const displayNombre = jugador?.nombre || r.participantes[0] || 'Jugador';

            const isPending =
              r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente';
            const isApproved = r.pagoEstado === 'Aprobado';
            const isRejected = r.pagoEstado === 'Rechazado' || r.estado === 'Rechazada';
            const isRefunded = r.pagoEstado === 'Devuelto';

            return (
              <div
                key={r.id}
                className={`bg-white rounded-2xl p-4 sm:p-5 border ${
                  isPending
                    ? 'border-amber-300 shadow-sm bg-amber-50/20'
                    : 'border-slate-200 shadow-xs'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <PlayerAvatar
                      nombre={displayNombre}
                      seed={jugador?.avatarSeed || 'player'}
                      size="md"
                    />
                    <div className="min-w-0 space-y-1 text-xs">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-extrabold text-sm text-[#18243E] bg-slate-100 px-2 py-0.5 rounded">
                          {r.codigo}
                        </span>
                        {isPending && (
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                            Pendiente de Validación
                          </span>
                        )}
                        {isApproved && (
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-extrabold">
                            Pago Confirmado
                          </span>
                        )}
                        {isRejected && (
                          <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-extrabold">
                            Pago Rechazado
                          </span>
                        )}
                        {isRefunded && (
                          <span className="px-2 py-0.5 rounded bg-slate-200 text-slate-800 text-[10px] font-extrabold">
                            Devolución Manual
                          </span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-bold">
                          {r.metodoPago}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-slate-600">
                        <strong className="text-[#1E2B45]">{displayNombre}</strong>
                        <span>·</span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-slate-400" />
                          {sede?.nombre} · {cancha?.nombre}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500">
                        Turno: <strong>{r.fecha} {formatHour12(r.horaInicio)}</strong>
                        {r.referenciaPago && (
                          <span>
                            {' '}
                            · Ref: <strong className="font-mono text-[#273758]">{r.referenciaPago}</strong>
                          </span>
                        )}
                      </div>

                      {r.motivoRechazo && (
                        <p className="text-rose-700 text-[11px] font-semibold">
                          Motivo rechazo: {r.motivoRechazo}
                        </p>
                      )}
                      {r.motivoDevolucion && (
                        <p className="text-slate-700 text-[11px] font-semibold">
                          Devolución: {r.motivoDevolucion}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-start sm:items-center lg:items-end xl:items-center justify-between gap-3 shrink-0 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100">
                    <div className="text-left sm:text-right">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Importe
                      </span>
                      <span className="text-lg sm:text-xl font-extrabold text-[#18243E] tabular-nums">
                        {formatUSD(r.totalPagado)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      <button
                        type="button"
                        onClick={() => setViewingReserva(r)}
                        className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Comprobante</span>
                      </button>

                      {isPending && (
                        <>
                          <button
                            type="button"
                            onClick={() => approvePayment(r.id)}
                            className="px-3 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold flex items-center gap-1 cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Aprobar</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectingReserva(r);
                              setRejectReasonCustom('');
                            }}
                            className="px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Rechazar</span>
                          </button>
                        </>
                      )}

                      {isApproved && (
                        <button
                          type="button"
                          onClick={() => {
                            setRefundReserva(r);
                            setRefundMotivo('Cancelación dentro de ventana permitida');
                          }}
                          className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Devolución</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => setWhatsappModalReserva(r)}
                        className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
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

      {/* Modal: Ver Comprobante */}
      {viewingReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <Receipt className="w-5 h-5 text-[#ACD638]" />
                <h3 className="text-sm font-extrabold uppercase">Comprobante Demostrativo</h3>
              </div>
              <button
                type="button"
                onClick={() => setViewingReserva(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 text-xs">
              <div className="rounded-2xl border-2 border-[#ACD638] overflow-hidden bg-gradient-to-b from-[#FAFDF5] to-white">
                <div className="bg-[#18243E] p-4 text-white flex items-center justify-between">
                  <div>
                    <span className="font-extrabold text-sm block">
                      {viewingReserva.metodoPago}
                    </span>
                    <span className="text-[10px] text-[#ACD638]">
                      Reserva {viewingReserva.codigo}
                    </span>
                  </div>
                  <Smartphone className="w-5 h-5 text-[#ACD638]" />
                </div>

                <div className="p-4 space-y-2.5">
                  <div className="text-center py-2 border-b border-slate-100">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Monto Declarado
                    </span>
                    <span className="text-2xl font-extrabold text-[#16223B] tabular-nums">
                      {formatUSD(viewingReserva.totalPagado)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Jugador:</span>
                    <strong>{viewingReserva.participantes[0]}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Referencia:</span>
                    <span className="font-mono font-bold">
                      {viewingReserva.referenciaPago || 'N/D'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Fecha turno:</span>
                    <span>
                      {viewingReserva.fecha} {formatHour12(viewingReserva.horaInicio)}
                    </span>
                  </div>
                </div>
              </div>

              {viewingReserva.pagoEstado === 'Pendiente' && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      approvePayment(viewingReserva.id);
                      setViewingReserva(null);
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                  >
                    Aprobar Pago
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const target = viewingReserva;
                      setViewingReserva(null);
                      setRejectingReserva(target);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-rose-50 text-rose-700 font-bold cursor-pointer"
                  >
                    Rechazar
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Reject Payment */}
      {rejectingReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center gap-3 text-rose-600">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Rechazar Comprobante ({rejectingReserva.codigo})
              </h3>
            </div>
            <p className="text-slate-600">
              Al rechazar, el horario será liberado de inmediato y se notificará si hay lista de espera activa.
            </p>
            <div className="space-y-2">
              {[
                'Referencia no encontrada en la cuenta bancaria / Yappy',
                'Monto transferido no coincide con la tarifa en USD',
                'Comprobante ilegible o de otra fecha',
              ].map((preset) => (
                <label key={preset} className="flex items-start gap-2 cursor-pointer">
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
                  <span>{preset}</span>
                </label>
              ))}
              <input
                type="text"
                value={rejectReasonCustom}
                onChange={(e) => setRejectReasonCustom(e.target.value)}
                placeholder="Otro motivo..."
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRejectingReserva(null)}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 font-bold cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmRejection}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 text-white font-extrabold cursor-pointer"
              >
                Rechazar y Liberar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Manual Refund */}
      {refundReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Registrar Devolución Manual ({refundReserva.codigo})
              </h3>
              <button
                type="button"
                onClick={() => setRefundReserva(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-slate-600">
              Registra el reintegro manual de <strong>{formatUSD(refundReserva.totalPagado)}</strong>{' '}
              desde la cuenta del club y libera el turno. No realiza transferencias bancarias automáticas.
            </p>
            <form onSubmit={handleConfirmRefund} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Motivo *</label>
                <input
                  type="text"
                  required
                  value={refundMotivo}
                  onChange={(e) => setRefundMotivo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setRefundReserva(null)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#18243E] text-white font-extrabold cursor-pointer"
                >
                  Confirmar Devolución
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: WhatsApp */}
      {whatsappModalReserva && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Contactar por WhatsApp (Manual)
              </h3>
              <button
                type="button"
                onClick={() => setWhatsappModalReserva(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {state.usuarios.find((u) => u.id === whatsappModalReserva.usuarioId)?.esMenor && (
              <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-semibold">
                Jugador menor de edad: dirigir comunicación al tutor registrado.
              </div>
            )}
            <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-200 text-slate-800 leading-relaxed">
              {generateWhatsappMessage(whatsappModalReserva)}
            </div>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(generateWhatsappMessage(whatsappModalReserva));
                  showToast('Mensaje copiado');
                }}
                className="flex-1 py-2.5 rounded-xl bg-slate-100 font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Copy className="w-4 h-4" />
                <span>Copiar</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const player = state.usuarios.find(
                    (u) => u.id === whatsappModalReserva.usuarioId
                  );
                  const rawPhone = player?.esMenor
                    ? player.tutorTelefono || '50762418890'
                    : player?.telefono || '50762418890';
                  const phoneClean = rawPhone.replace(/[^\d]/g, '');
                  window.open(
                    `https://wa.me/${phoneClean}?text=${encodeURIComponent(
                      generateWhatsappMessage(whatsappModalReserva)
                    )}`,
                    '_blank'
                  );
                  setWhatsappModalReserva(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Abrir WhatsApp</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
