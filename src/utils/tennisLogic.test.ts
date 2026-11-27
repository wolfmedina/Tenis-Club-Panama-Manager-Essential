import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBookingTotals,
  computeEssentialKpis,
  formatHour12,
  intervalsOverlap,
  isSlotAvailable,
  validateCourtRates,
} from './tennisLogic';
import type { AppState, Cancha, Reserva } from '../types/tennis';

const sampleCourt: Cancha = {
  id: 'c1',
  sedeId: 's1',
  nombre: 'Cancha Central 1',
  superficie: 'Dura (Hard Court)',
  iluminacion: true,
  techada: false,
  precioHora: 25,
  precioNocturno: 30,
  capacidadMax: 4,
  estado: 'Disponible',
};

const sampleSedeCourt2: Cancha = {
  ...sampleCourt,
  id: 'c2',
  sedeId: 's2',
  nombre: 'Cancha Pacifico 1',
  precioHora: 18,
  precioNocturno: 22,
};

test('Essential 2K - Mandatory court rates > 0 and calculation', () => {
  const invalidZeroCourt: Cancha = { ...sampleCourt, precioHora: 0, precioNocturno: 0 };
  const invalidTotals = calculateBookingTotals(invalidZeroCourt, '09:00', 60, 0, false);
  assert.equal(invalidTotals.tarifaValida, false);
  assert.equal(invalidTotals.totalPagado, 0);

  assert.equal(validateCourtRates({ precioHora: 0 }).valid, false);
  assert.equal(validateCourtRates({ precioHora: -5 }).valid, false);
  assert.equal(validateCourtRates({ precioHora: 10, precioNocturno: 0 }).valid, false);
  assert.equal(
    validateCourtRates({
      precioHora: 10,
      tarifasPersonalizadas: [
        { id: 't1', dias: 'Fines de semana', horaDesde: '18:00', horaHasta: '21:00', precioHora: 0 },
      ],
    }).valid,
    false
  );
  assert.equal(validateCourtRates({ precioHora: 8, precioNocturno: 12 }).valid, true);

  const invalidCalc = calculateBookingTotals(invalidZeroCourt, '10:00', 60, 0, false);
  assert.equal(invalidCalc.tarifaValida, false);

  // Normal daytime booking (60 min @ 25/h)
  const dayCalc = calculateBookingTotals(sampleCourt, '10:00', 60, 0, false, '2026-11-27');
  assert.equal(dayCalc.tarifaValida, true);
  assert.equal(dayCalc.precioCancha, 25);
  assert.equal(dayCalc.cargoServicio, 0);
  assert.equal(dayCalc.totalPagado, 25);

  // Nocturnal booking (90 min @ 30/h)
  const nightCalc = calculateBookingTotals(sampleCourt, '18:30', 90, 0, false, '2026-11-27');
  assert.equal(nightCalc.tarifaValida, true);
  assert.equal(nightCalc.precioCancha, 45); // 1.5 * 30
  assert.equal(nightCalc.totalPagado, 45);
});

test('Essential 2K - Slot availability holds for Confirmada and Pendiente de validación, frees for Rechazada', () => {
  const pendingValidationReserva: Reserva = {
    id: 'r_pend',
    codigo: 'TCP-201',
    sedeId: 's1',
    canchaId: 'c1',
    usuarioId: 'u1',
    fecha: '2026-11-27',
    horaInicio: '15:00',
    duracionMin: 90,
    modalidad: 'Individual',
    participantes: ['Carlos Morales'],
    estado: 'Pendiente de validación',
    asistenciaValidada: false,
    precioCancha: 37.5,
    cargoServicio: 0,
    totalPagado: 37.5,
    metodoPago: 'Yappy',
    pagoEstado: 'Pendiente',
    creadaEn: '2026-11-26',
    tipoOrigen: 'Jugador',
  };

  // Pending validation must reserve and hold the slot to prevent double-booking
  const checkPending = isSlotAvailable(
    { canchas: [sampleCourt], reservas: [pendingValidationReserva], bloqueos: [], clases: [] },
    'c1',
    '2026-11-27',
    '15:30',
    60
  );
  assert.equal(checkPending.available, false);
  assert.match(checkPending.reason || '', /validación/);

  // Rejected payment immediately frees the slot
  const rejectedReserva: Reserva = {
    ...pendingValidationReserva,
    id: 'r_rej',
    estado: 'Rechazada',
    pagoEstado: 'Rechazado',
    motivoRechazo: 'Comprobante adulterado',
  };

  const checkRejected = isSlotAvailable(
    { canchas: [sampleCourt], reservas: [rejectedReserva], bloqueos: [], clases: [] },
    'c1',
    '2026-11-27',
    '15:00',
    90
  );
  assert.equal(checkRejected.available, true);
});

test('Essential 2K - Blocked court slot manual reservation blocking', () => {
  const blockedCourt: Cancha = {
    ...sampleCourt,
    estado: 'Bloqueada',
    motivoBloqueo: 'Mantenimiento de red y luminarias',
  };

  const check = isSlotAvailable(
    { canchas: [blockedCourt], reservas: [], bloqueos: [], clases: [] },
    'c1',
    '2026-11-27',
    '09:00',
    60
  );
  assert.equal(check.available, false);
  assert.match(check.reason || '', /Mantenimiento/);
});

test('Essential 2K - computeEssentialKpis aggregates dynamic data strictly from state', () => {
  const mockState: Partial<AppState> = {
    sedes: [
      { id: 's1', nombre: 'Sede 1' } as any,
      { id: 's2', nombre: 'Sede 2' } as any,
    ],
    canchas: [sampleCourt, sampleSedeCourt2],
    reservas: [
      {
        id: 'r1',
        sedeId: 's1',
        canchaId: 'c1',
        fecha: '2026-11-27',
        estado: 'Confirmada',
        pagoEstado: 'Aprobado',
        totalPagado: 50,
      } as any,
      {
        id: 'r2',
        sedeId: 's1',
        canchaId: 'c1',
        fecha: '2026-11-27',
        estado: 'Pendiente de validación',
        pagoEstado: 'Pendiente',
        totalPagado: 25,
      } as any,
      {
        id: 'r3',
        sedeId: 's2',
        canchaId: 'c2',
        fecha: '2026-11-27',
        estado: 'Confirmada',
        pagoEstado: 'Aprobado',
        totalPagado: 36,
      } as any,
    ],
    clases: [
      {
        id: 'cl1',
        sedeId: 's1',
        fecha: '2026-11-27',
        estado: 'Activa',
      } as any,
    ],
    usuarios: [
      { id: 'u1', rol: 'jugador' } as any,
      { id: 'u2', rol: 'jugador' } as any,
      { id: 'u3', rol: 'admin' } as any,
    ],
  };

  const kpisS1 = computeEssentialKpis(mockState as AppState, 's1', '2026-11-27');
  assert.equal(kpisS1.reservasHoy, 2);
  assert.equal(kpisS1.pendientesAprobacion, 1);
  assert.equal(kpisS1.ingresosConfirmados, 50);
  assert.equal(kpisS1.jugadoresRegistrados, 2);
  assert.equal(kpisS1.clasesProgramadas, 1);

  const kpisAll = computeEssentialKpis(mockState as AppState, 'ALL', '2026-11-27');
  assert.equal(kpisAll.reservasHoy, 3);
  assert.equal(kpisAll.pendientesAprobacion, 1);
  assert.equal(kpisAll.ingresosConfirmados, 86);
});

test('Essential 2K - formatHour12 and intervalsOverlap helpers', () => {
  assert.equal(formatHour12('09:30'), '9:30 a. m.');
  assert.equal(formatHour12('12:00'), '12:00 p. m.');
  assert.equal(formatHour12('18:45'), '6:45 p. m.');

  // Overlap: 10:00-11:00 (600, 60) and 10:30-11:30 (630, 60)
  assert.equal(intervalsOverlap(600, 60, 630, 60), true);
  // Adjacent: 10:00-11:00 (600, 60) and 11:00-12:00 (660, 60)
  assert.equal(intervalsOverlap(600, 60, 660, 60), false);
});
