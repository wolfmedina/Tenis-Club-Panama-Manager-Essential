import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Modality, PaymentMethod } from '../../types/tennis';
import {
  calculateBookingTotals,
  formatHour12,
  formatUSD,
  isSlotAvailable,
} from '../../utils/tennisLogic';

interface NewBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultDate?: string;
  defaultTime?: string;
  defaultCanchaId?: string;
}

const VALID_PAYMENT_METHODS: PaymentMethod[] = [
  'Efectivo en Recepción',
  'Yappy',
  'Transferencia Bancaria (ACH)',
  'Tarjeta',
];

export const NewBookingModal: React.FC<NewBookingModalProps> = ({
  isOpen,
  onClose,
  defaultDate = '2026-11-27',
  defaultTime = '18:00',
  defaultCanchaId,
}) => {
  const { state, activeSede, createReservation, showToast } = useApp();

  const courts = state.canchas.filter((c) => c.sedeId === activeSede.id);
  const [canchaId, setCanchaId] = useState<string>(
    defaultCanchaId || courts[0]?.id || state.canchas[0]?.id || ''
  );
  const [fecha, setFecha] = useState(defaultDate);
  const [horaInicio, setHoraInicio] = useState(defaultTime);
  const [duracionMin, setDuracionMin] = useState<60 | 90 | 120>(60);
  const [modalidad, setModalidad] = useState<Modality>('Individual');
  const [clienteNombre, setClienteNombre] = useState('Julio Solórzano');
  const [metodoPago, setMetodoPago] = useState<PaymentMethod>('Efectivo en Recepción');
  const [referenciaPago, setReferenciaPago] = useState('');
  const [marcarPendiente, setMarcarPendiente] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCanchaId(defaultCanchaId || courts[0]?.id || state.canchas[0]?.id || '');
      setErrorMessage('');
    }
  }, [isOpen, activeSede.id, defaultCanchaId]);

  if (!isOpen) return null;

  const selectedCancha = state.canchas.find((c) => c.id === canchaId) || courts[0];

  const slotCheck = selectedCancha
    ? isSlotAvailable(state, selectedCancha.id, fecha, horaInicio, duracionMin)
    : { available: false, reason: 'Selecciona una cancha' };

  const totals = selectedCancha
    ? calculateBookingTotals(
        selectedCancha,
        horaInicio,
        duracionMin,
        state.serviceFeePct,
        false,
        fecha
      )
    : { precioCancha: 0, cargoServicio: 0, totalPagado: 0, tarifaValida: false };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!selectedCancha) {
      setErrorMessage('Selecciona una cancha válida.');
      return;
    }

    if (!clienteNombre.trim()) {
      setErrorMessage('Ingresa el nombre del jugador o cliente titular.');
      return;
    }

    const res = createReservation({
      sedeId: activeSede.id,
      canchaId: selectedCancha.id,
      fecha,
      horaInicio,
      duracionMin,
      modalidad,
      participantes: [clienteNombre.trim()],
      metodoPago,
      referenciaPago: referenciaPago.trim() || undefined,
      marcarComoPendienteValidacion:
        marcarPendiente && (metodoPago === 'Yappy' || metodoPago === 'Transferencia Bancaria (ACH)'),
      tipoOrigen: 'Manual Admin',
    });

    if (res.ok) {
      showToast(
        res.reserva?.estado === 'Pendiente de validación'
          ? `Reserva ${res.reserva.codigo} enviada a validación de pago`
          : `Reserva ${res.reserva?.codigo} confirmada exitosamente`
      );
      onClose();
    } else {
      setErrorMessage(res.error || 'No fue posible registrar la reserva.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4">
      <div className="bg-white rounded-3xl p-5 sm:p-6 max-w-lg w-full max-w-[95vw] shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2 min-w-0">
            <Calendar className="w-5 h-5 text-[#273758] shrink-0" />
            <h2 className="text-sm sm:text-base font-extrabold text-[#1E2B45] truncate">
              Nueva Reserva en {activeSede.nombre}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {!slotCheck.available && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>Horario no disponible: {slotCheck.reason}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Cancha deportiva</label>
            <select
              value={canchaId}
              onChange={(e) => setCanchaId(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
            >
              {courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre} ({c.superficie}) · {formatUSD(c.precioHora, false)}/h
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Fecha</label>
              <input
                type="date"
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Hora Inicio</label>
              <select
                value={horaInicio}
                onChange={(e) => setHoraInicio(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                {[
                  '06:00',
                  '07:30',
                  '09:00',
                  '10:30',
                  '12:00',
                  '13:30',
                  '15:00',
                  '16:30',
                  '18:00',
                  '19:30',
                  '21:00',
                ].map((t) => (
                  <option key={t} value={t}>
                    {formatHour12(t)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Duración del turno</label>
              <select
                value={duracionMin}
                onChange={(e) => setDuracionMin(Number(e.target.value) as 60 | 90 | 120)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                <option value={60}>60 minutos (1 hora)</option>
                <option value={90}>90 minutos (1.5 horas)</option>
                <option value={120}>120 minutos (2 horas)</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Modalidad</label>
              <select
                value={modalidad}
                onChange={(e) => setModalidad(e.target.value as Modality)}
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold"
              >
                <option value="Individual">Individual (Singles)</option>
                <option value="Dobles">Dobles</option>
                <option value="Dobles mixto">Dobles mixto</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">
              Nombre del cliente / Jugador titular
            </label>
            <input
              type="text"
              required
              value={clienteNombre}
              onChange={(e) => setClienteNombre(e.target.value)}
              placeholder="Nombre y apellido"
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
            />
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Método de pago</label>
            <div className="grid grid-cols-2 gap-2">
              {VALID_PAYMENT_METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMetodoPago(m)}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-bold transition border cursor-pointer text-left truncate ${
                    metodoPago === m
                      ? 'bg-[#273758] text-white border-[#273758] shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {(metodoPago === 'Yappy' || metodoPago === 'Transferencia Bancaria (ACH)') && (
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Referencia (opcional)
                </label>
                <input
                  type="text"
                  value={referenciaPago}
                  onChange={(e) => setReferenciaPago(e.target.value)}
                  placeholder="Ej. YPY-902114"
                  className="w-full p-2 rounded-lg border border-slate-200 bg-white text-xs font-mono"
                />
              </div>
              <label className="flex items-center gap-2 cursor-pointer text-[11px] font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={marcarPendiente}
                  onChange={(e) => setMarcarPendiente(e.target.checked)}
                  className="accent-[#273758]"
                />
                <span>Enviar a bandeja &quot;Pendiente de validación&quot; en lugar de confirmar inmediato</span>
              </label>
            </div>
          )}

          {/* Rate Summary Card */}
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-500">
              <span>Tarifa de Cancha ({duracionMin} min):</span>
              <span className="font-mono font-bold text-[#1E2B45] tabular-nums">
                {formatUSD(totals.precioCancha)}
              </span>
            </div>
            <div className="flex justify-between text-slate-500">
              <span>Cargo Administrativo ({state.serviceFeePct}%):</span>
              <span className="font-mono font-bold text-[#5E8210] tabular-nums">
                {formatUSD(totals.cargoServicio)}
              </span>
            </div>
            <div className="flex justify-between text-sm font-extrabold text-[#1E2B45] pt-1 border-t border-slate-200">
              <span>Total en USD:</span>
              <span className="font-mono text-[#5E8210] tabular-nums">
                {formatUSD(totals.totalPagado)}
              </span>
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="submit"
              disabled={!slotCheck.available}
              className="flex-1 py-3 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] disabled:opacity-50 disabled:cursor-not-allowed text-[#16223B] font-extrabold text-xs cursor-pointer shadow-sm flex items-center justify-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {marcarPendiente &&
                (metodoPago === 'Yappy' || metodoPago === 'Transferencia Bancaria (ACH)')
                  ? 'Registrar para Validación'
                  : 'Confirmar y Bloquear Turno'}
              </span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-3 px-4 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
