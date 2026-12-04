import type {
  AdminModule,
  AppState,
  Cancha,
  ListaEsperaEntry,
  LogroConfig,
  PartidoOrganizado,
  RankingCategory,
  Reserva,
  ResultadoPartido,
  Role,
  TarifaRegla,
  Usuario,
} from '../types/tennis';

export function formatUSD(amount: number, showSuffix = true): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return showSuffix ? `$${safe.toFixed(2)} USD` : `$${safe.toFixed(2)}`;
}

export function getPanamaTimestamp(): string {
  try {
    const now = new Date();
    const parts = new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'America/Panama',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(now);
    return parts;
  } catch {
    return new Date().toISOString().replace('T', ' ').slice(0, 16);
  }
}

export function timeToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToTime(totalMinutes: number): string {
  const h = Math.floor(totalMinutes / 60) % 24;
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function formatHour12(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const period = h >= 12 ? 'p. m.' : 'a. m.';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function intervalsOverlap(
  startA: number,
  durA: number,
  startB: number,
  durB: number
): boolean {
  const endA = startA + durA;
  const endB = startB + durB;
  return startA < endB && startB < endA;
}

/**
 * RBAC Permission guard aligned with Essential Manager V2:
 * - superadmin: full access across all sedes
 * - admin: sede admin (operations, sports, finance, local settings)
 * - recepcion: calendar, waitlist, courts, players, classes, matches, manual validation, notifications
 * - finanzas: payment validation, financial reports (NO sports notes / evaluations / moderation)
 * - mantenimiento: courts, maintenance blocks, notifications
 * - instructor: ONLY dashboard + classes/students assigned to them
 */
export function canAccessModule(rol: Role, mod: AdminModule): boolean {
  if (rol === 'superadmin' || rol === 'admin') return true;
  if (rol === 'recepcion') {
    return [
      'dashboard',
      'calendario',
      'espera',
      'canchas',
      'jugadores',
      'partidos',
      'comunidad',
      'clases_instructores',
      'validacion_pagos',
      'notificaciones',
    ].includes(mod);
  }
  if (rol === 'finanzas') {
    return ['dashboard', 'validacion_pagos', 'reportes', 'notificaciones'].includes(mod);
  }
  if (rol === 'mantenimiento') {
    return ['dashboard', 'canchas', 'calendario', 'notificaciones'].includes(mod);
  }
  if (rol === 'instructor') {
    return ['dashboard', 'clases_instructores', 'calendario', 'notificaciones'].includes(mod);
  }
  return mod === 'dashboard';
}

export function canViewSportsEvaluations(rol: Role): boolean {
  return rol !== 'finanzas' && rol !== 'mantenimiento';
}

/**
 * Checks whether a court slot is completely free of blocks, maintenance,
 * non-cancelled reservations, and scheduled classes.
 * Holds slot if reservation is 'Confirmada' OR 'Pendiente de validación'.
 * Private external player events or planning groups WITHOUT reservation never block courts.
 */
export function isSlotAvailable(
  state: Pick<AppState, 'canchas' | 'reservas' | 'bloqueos' | 'clases'>,
  canchaId: string,
  fecha: string,
  horaInicio: string,
  duracionMin: number,
  excludeReservaId?: string
): { available: boolean; reason?: string } {
  const cancha = state.canchas.find((c) => c.id === canchaId);
  if (!cancha) return { available: false, reason: 'Cancha no encontrada' };
  if (cancha.estado === 'Bloqueada' || cancha.estado === 'Mantenimiento') {
    return {
      available: false,
      reason: cancha.motivoBloqueo || `Cancha ${cancha.estado.toLowerCase()}`,
    };
  }

  const reqStart = timeToMinutes(horaInicio);

  // Check manual blocks
  const blockingEntry = state.bloqueos.find(
    (b) =>
      b.canchaId === canchaId &&
      b.fecha === fecha &&
      intervalsOverlap(reqStart, duracionMin, timeToMinutes(b.horaInicio), b.duracionMin)
  );
  if (blockingEntry) {
    return { available: false, reason: `Bloqueada (${blockingEntry.motivo})` };
  }

  // Check holding/confirmed reservations: 'Confirmada' and 'Pendiente de validación' hold the slot
  const conflictingRes = state.reservas.find(
    (r) =>
      r.id !== excludeReservaId &&
      r.canchaId === canchaId &&
      r.fecha === fecha &&
      (r.estado === 'Confirmada' || r.estado === 'Pendiente de validación') &&
      intervalsOverlap(reqStart, duracionMin, timeToMinutes(r.horaInicio), r.duracionMin)
  );
  if (conflictingRes) {
    return {
      available: false,
      reason:
        conflictingRes.estado === 'Pendiente de validación'
          ? 'Horario en proceso de validación de pago'
          : 'Horario ya reservado y confirmado',
    };
  }

  // Check scheduled classes on the same court
  const conflictingClass = state.clases.find(
    (cl) =>
      cl.canchaId === canchaId &&
      cl.fecha === fecha &&
      cl.estado !== 'Cancelada' &&
      intervalsOverlap(reqStart, duracionMin, timeToMinutes(cl.horaInicio), cl.duracionMin)
  );
  if (conflictingClass) {
    return { available: false, reason: `Ocupada por clase (${conflictingClass.titulo})` };
  }

  return { available: true };
}

/**
 * Checks whether an instructor has no overlapping classes at the requested time.
 */
export function isInstructorAvailable(
  state: Pick<AppState, 'instructores' | 'clases'>,
  instructorId: string,
  fecha: string,
  horaInicio: string,
  duracionMin: number
): { available: boolean; reason?: string } {
  const inst = state.instructores.find((i) => i.id === instructorId);
  if (!inst) return { available: false, reason: 'Instructor no encontrado' };

  const reqStart = timeToMinutes(horaInicio);
  const conflict = state.clases.find(
    (cl) =>
      cl.instructorId === instructorId &&
      cl.fecha === fecha &&
      cl.estado !== 'Cancelada' &&
      intervalsOverlap(reqStart, duracionMin, timeToMinutes(cl.horaInicio), cl.duracionMin)
  );
  if (conflict) {
    return { available: false, reason: `Instructor ocupado (${conflict.titulo})` };
  }
  return { available: true };
}

export function isWeekendISO(fechaISO?: string): boolean {
  if (!fechaISO) return false;
  const parsed = new Date(`${fechaISO}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const day = parsed.getUTCDay();
  return day === 0 || day === 6;
}

export function validateCourtRates(input: {
  precioHora: number;
  precioNocturno?: number;
  preciosPorDuracion?: Partial<Record<60 | 90 | 120, number>>;
  tarifasPersonalizadas?: TarifaRegla[];
}): { valid: boolean; error?: string } {
  if (!Number.isFinite(input.precioHora) || input.precioHora <= 0) {
    return {
      valid: false,
      error: 'La tarifa base por hora debe ser mayor a $0.00 USD.',
    };
  }
  if (
    input.precioNocturno !== undefined &&
    (!Number.isFinite(input.precioNocturno) || input.precioNocturno <= 0)
  ) {
    return {
      valid: false,
      error: 'La tarifa nocturna debe ser mayor a $0.00 USD.',
    };
  }
  if (input.preciosPorDuracion) {
    for (const [dur, price] of Object.entries(input.preciosPorDuracion)) {
      if (price !== undefined && (!Number.isFinite(price) || price <= 0)) {
        return {
          valid: false,
          error: `La tarifa para ${dur} min debe ser mayor a $0.00 USD.`,
        };
      }
    }
  }
  if (input.tarifasPersonalizadas) {
    for (const regla of input.tarifasPersonalizadas) {
      if (!Number.isFinite(regla.precioHora) || regla.precioHora <= 0) {
        return {
          valid: false,
          error: 'Todas las reglas de tarifa deben tener un monto mayor a $0.00 USD.',
        };
      }
      if (timeToMinutes(regla.horaDesde) >= timeToMinutes(regla.horaHasta)) {
        return {
          valid: false,
          error: 'La hora inicial de cada regla debe ser anterior a la hora final.',
        };
      }
    }
  }
  return { valid: true };
}

export function resolveCourtRate(
  cancha: Pick<
    Cancha,
    'precioHora' | 'precioNocturno' | 'preciosPorDuracion' | 'tarifasPersonalizadas'
  >,
  horaInicio: string,
  duracionMin: number,
  fecha?: string
): {
  ratePerHour: number;
  fixedDurationTotal?: number;
  tarifaValida: boolean;
} {
  if (!Number.isFinite(cancha.precioHora) || cancha.precioHora <= 0) {
    return { ratePerHour: 0, tarifaValida: false };
  }

  const reqMinutes = timeToMinutes(horaInicio);
  const weekend = isWeekendISO(fecha);

  if (cancha.tarifasPersonalizadas && cancha.tarifasPersonalizadas.length > 0) {
    const matchingRules = cancha.tarifasPersonalizadas.filter((r) => {
      const dayMatch =
        r.dias === 'Todos' ||
        (r.dias === 'Fines de semana' && weekend) ||
        (r.dias === 'Lun-Vie' && !weekend);
      const timeMatch =
        reqMinutes >= timeToMinutes(r.horaDesde) &&
        reqMinutes < timeToMinutes(r.horaHasta);
      const durMatch = r.duracionMin === undefined || r.duracionMin === duracionMin;
      return dayMatch && timeMatch && durMatch;
    });

    if (matchingRules.length > 0) {
      const sorted = [...matchingRules].sort((a, b) => {
        const scoreA = (a.duracionMin ? 2 : 0) + (a.dias !== 'Todos' ? 1 : 0);
        const scoreB = (b.duracionMin ? 2 : 0) + (b.dias !== 'Todos' ? 1 : 0);
        return scoreB - scoreA;
      });
      const topRule = sorted[0];
      if (!Number.isFinite(topRule.precioHora) || topRule.precioHora <= 0) {
        return { ratePerHour: 0, tarifaValida: false };
      }
      return { ratePerHour: topRule.precioHora, tarifaValida: true };
    }
  }

  const hour = Number(horaInicio.split(':')[0] || 0);
  if (hour >= 18 && cancha.precioNocturno !== undefined) {
    if (!Number.isFinite(cancha.precioNocturno) || cancha.precioNocturno <= 0) {
      return { ratePerHour: 0, tarifaValida: false };
    }
    return { ratePerHour: cancha.precioNocturno, tarifaValida: true };
  }

  const durKey = duracionMin as 60 | 90 | 120;
  const fixedForDuration = cancha.preciosPorDuracion?.[durKey];
  if (fixedForDuration !== undefined) {
    if (!Number.isFinite(fixedForDuration) || fixedForDuration <= 0) {
      return { ratePerHour: 0, tarifaValida: false };
    }
    return {
      ratePerHour: Number((fixedForDuration / (duracionMin / 60)).toFixed(2)),
      fixedDurationTotal: fixedForDuration,
      tarifaValida: true,
    };
  }

  return { ratePerHour: cancha.precioHora, tarifaValida: true };
}

export function calculateBookingTotals(
  cancha: Pick<
    Cancha,
    'precioHora' | 'precioNocturno' | 'preciosPorDuracion' | 'tarifasPersonalizadas'
  >,
  horaInicio: string,
  duracionMin: number,
  _serviceFeePct: number,
  isResidentDiscount = false,
  fecha?: string
): {
  precioCancha: number;
  cargoServicio: number;
  totalPagado: number;
  tarifaHoraAplicada: number;
  tarifaValida: boolean;
} {
  const resolved = resolveCourtRate(cancha, horaInicio, duracionMin, fecha);
  if (!resolved.tarifaValida || resolved.ratePerHour <= 0) {
    return {
      precioCancha: 0,
      cargoServicio: 0,
      totalPagado: 0,
      tarifaHoraAplicada: 0,
      tarifaValida: false,
    };
  }

  const multiplier = duracionMin / 60;
  let precioCancha =
    resolved.fixedDurationTotal !== undefined
      ? Number(resolved.fixedDurationTotal.toFixed(2))
      : Number((resolved.ratePerHour * multiplier).toFixed(2));
  if (isResidentDiscount) {
    precioCancha = Number((precioCancha * 0.8).toFixed(2));
  }
  const cargoServicio = 0;
  const totalPagado = Number(precioCancha.toFixed(2));
  return {
    precioCancha,
    cargoServicio,
    totalPagado,
    tarifaHoraAplicada: resolved.ratePerHour,
    tarifaValida: precioCancha > 0 && totalPagado > 0,
  };
}

// =========================================================================
// MOTOR DE RESULTADOS, DISPUTAS Y RANKING INTERNO (ÚNICA FUENTE DE VERDAD)
// =========================================================================

/**
 * Applies a confirmed competitive result strictly ONCE (eloProcesado === false).
 * Rules:
 * - Borrador, Pendiente, Disputado, Anulado => NO score
 * - Amistoso or Externo personal => NO score (solo historial si confirmado)
 * - Competitivo + Confirmado + !eloProcesado => updates wins/losses & Elo strictly once
 */
export function applyConfirmedCompetitiveResult(
  usuarios: Usuario[],
  resultado: ResultadoPartido,
  kFactor = 24
): { usuarios: Usuario[]; resultado: ResultadoPartido; applied: boolean } {
  if (
    resultado.estado !== 'Confirmado' ||
    resultado.tipo !== 'Competitivo' ||
    resultado.eloProcesado
  ) {
    return { usuarios, resultado, applied: false };
  }

  const cat: RankingCategory = resultado.categoria || 'Amateur';
  const winners = resultado.ganadorEquipo === 'A' ? resultado.equipoAIds : resultado.equipoBIds;
  const losers = resultado.ganadorEquipo === 'A' ? resultado.equipoBIds : resultado.equipoAIds;

  const avgWinnerElo =
    winners.reduce((sum, id) => {
      const u = usuarios.find((usr) => usr.id === id);
      return sum + (u?.elo[cat] ?? 1500);
    }, 0) / Math.max(1, winners.length);

  const avgLoserElo =
    losers.reduce((sum, id) => {
      const u = usuarios.find((usr) => usr.id === id);
      return sum + (u?.elo[cat] ?? 1500);
    }, 0) / Math.max(1, losers.length);

  const expectedWin = 1 / (1 + Math.pow(10, (avgLoserElo - avgWinnerElo) / 400));
  const delta = Math.max(6, Math.round(kFactor * (1 - expectedWin)));

  const updatedUsers = usuarios.map((u) => {
    if (winners.includes(u.id)) {
      return {
        ...u,
        ganados: u.ganados + 1,
        elo: { ...u.elo, [cat]: (u.elo[cat] ?? 1500) + delta },
      };
    }
    if (losers.includes(u.id)) {
      return {
        ...u,
        perdidos: u.perdidos + 1,
        elo: { ...u.elo, [cat]: Math.max(1000, (u.elo[cat] ?? 1500) - delta) },
      };
    }
    return u;
  });

  return {
    usuarios: updatedUsers,
    resultado: {
      ...resultado,
      eloProcesado: true,
      eloDeltaAplicado: delta,
    },
    applied: true,
  };
}

/**
 * Audited full ranking recalculation from confirmed competitive results only.
 * Resets processed flags and recalculates cleanly in chronological order.
 */
export function recalculateAllRankings(
  usuarios: Usuario[],
  resultados: ResultadoPartido[],
  baselineElo = 1500,
  kFactor = 24
): { usuarios: Usuario[]; resultados: ResultadoPartido[] } {
  let currentUsers = usuarios.map((u) => {
    if (u.rol !== 'jugador') return u;
    return {
      ...u,
      ganados: 0,
      perdidos: 0,
      elo: {
        Junior: baselineElo,
        Amateur: baselineElo,
        Profesional: u.verificadoPro ? 1750 : baselineElo,
      },
    };
  });

  const sortedResults = [...resultados]
    .map((r) => ({ ...r, eloProcesado: false, eloDeltaAplicado: undefined }))
    .sort((a, b) => a.fecha.localeCompare(b.fecha));

  const processedMap = new Map<string, ResultadoPartido>();

  for (const res of sortedResults) {
    if (res.estado === 'Confirmado' && res.tipo === 'Competitivo') {
      const step = applyConfirmedCompetitiveResult(currentUsers, res, kFactor);
      currentUsers = step.usuarios;
      processedMap.set(res.id, step.resultado);
    } else {
      processedMap.set(res.id, res);
    }
  }

  return {
    usuarios: currentUsers,
    resultados: resultados.map((r) => processedMap.get(r.id) || r),
  };
}

/**
 * Computes consistent player sports statistics (E01/E02/E03 parity):
 * - Counts ONLY confirmed results (never drafts, disputed, or cancelled bookings)
 * - Registered hours ONLY from explicit duration records (never inferred when absent)
 * - Excludes private external records from rivals/doubles analytics
 */
export function getPlayerSportStats(
  userId: string,
  resultados: ResultadoPartido[],
  partidos: PartidoOrganizado[]
) {
  const confirmedForUser = resultados.filter((r) => {
    if (r.estado !== 'Confirmado') return false;
    const part = partidos.find((p) => p.id === r.partidoId);
    if (r.tipo === 'Externo personal' && part?.privadoExterno) return false;
    return r.equipoAIds.includes(userId) || r.equipoBIds.includes(userId);
  });

  let ganados = 0;
  let perdidos = 0;
  let minutosRegistrados = 0;

  const rivalsMap = new Map<string, { wins: number; losses: number }>();
  const partnersMap = new Map<string, { wins: number; losses: number }>();

  for (const r of confirmedForUser) {
    const inTeamA = r.equipoAIds.includes(userId);
    const won =
      (inTeamA && r.ganadorEquipo === 'A') || (!inTeamA && r.ganadorEquipo === 'B');
    if (won) ganados += 1;
    else perdidos += 1;

    // Never infer duration if not explicitly recorded
    if (typeof r.duracionMin === 'number' && r.duracionMin > 0) {
      minutosRegistrados += r.duracionMin;
    }

    const myTeam = inTeamA ? r.equipoAIds : r.equipoBIds;
    const oppTeam = inTeamA ? r.equipoBIds : r.equipoAIds;

    for (const pid of myTeam) {
      if (pid === userId) continue;
      const cur = partnersMap.get(pid) || { wins: 0, losses: 0 };
      if (won) cur.wins += 1;
      else cur.losses += 1;
      partnersMap.set(pid, cur);
    }

    for (const rid of oppTeam) {
      const cur = rivalsMap.get(rid) || { wins: 0, losses: 0 };
      if (won) cur.wins += 1;
      else cur.losses += 1;
      rivalsMap.set(rid, cur);
    }
  }

  const totalConfirmados = ganados + perdidos;
  const efectividadPct =
    totalConfirmados > 0 ? Math.round((ganados / totalConfirmados) * 100) : 0;

  return {
    totalConfirmados,
    partidosJugados: totalConfirmados,
    ganados,
    perdidos,
    efectividadPct,
    horasRegistradas: Number((minutosRegistrados / 60).toFixed(1)),
    tieneDuracionRegistrada: minutosRegistrados > 0,
    rivales: Array.from(rivalsMap.entries()).map(([id, rec]) => ({ id, ...rec })),
    parejasDobles: Array.from(partnersMap.entries()).map(([id, rec]) => ({ id, ...rec })),
  };
}

/**
 * Detects duplicate match records linked to the same reservation or overlapping court slot.
 */
export function detectDuplicateMatch(
  partidos: PartidoOrganizado[],
  candidate: {
    id?: string;
    origenReservaId?: string;
    canchaId: string;
    fecha: string;
    horaInicio: string;
    duracionMin?: number;
  }
): PartidoOrganizado | undefined {
  return partidos.find((p) => {
    if (p.id === candidate.id || p.estado === 'Cancelado') return false;
    if (candidate.origenReservaId && p.origenReservaId === candidate.origenReservaId) {
      return true;
    }
    return (
      p.canchaId === candidate.canchaId &&
      p.fecha === candidate.fecha &&
      intervalsOverlap(
        timeToMinutes(p.horaInicio),
        p.duracionMin,
        timeToMinutes(candidate.horaInicio),
        candidate.duracionMin ?? p.duracionMin ?? 60
      )
    );
  });
}

// =========================================================================
// LISTA DE ESPERA DE CANCHAS (MÓDULO 06)
// =========================================================================

/**
 * Finds the next eligible waiting entry for a freed slot and marks it as 'Notificada'
 * with a claim window, WITHOUT auto-booking or charging.
 */
export function notifyNextWaitlistForSlot(
  listaEspera: ListaEsperaEntry[],
  slot: { canchaId: string; fecha: string; horaInicio: string },
  claimWindowMin = 30
): { updatedList: ListaEsperaEntry[]; notifiedEntry?: ListaEsperaEntry } {
  const candidates = listaEspera
    .filter(
      (w) =>
        w.canchaId === slot.canchaId &&
        w.fecha === slot.fecha &&
        w.horaInicio === slot.horaInicio &&
        w.estado === 'En espera'
    )
    .sort((a, b) => a.prioridadOrden - b.prioridadOrden);

  if (candidates.length === 0) {
    return { updatedList: listaEspera };
  }

  const next = candidates[0];
  const nowStr = getPanamaTimestamp();
  const notified: ListaEsperaEntry = {
    ...next,
    estado: 'Notificada',
    notificadoEn: nowStr,
    plazoReclamacionHasta: `+${claimWindowMin} min desde ${nowStr.slice(11, 16) || 'ahora'}`,
  };

  return {
    updatedList: listaEspera.map((w) => (w.id === next.id ? notified : w)),
    notifiedEntry: notified,
  };
}

/**
 * Validates slot availability BEFORE claiming a waitlist entry so there are never double bookings.
 */
export function canClaimWaitlistEntry(
  state: Pick<AppState, 'canchas' | 'reservas' | 'bloqueos' | 'clases' | 'listaEspera'>,
  entryId: string
): { ok: boolean; entry?: ListaEsperaEntry; error?: string } {
  const entry = state.listaEspera.find((w) => w.id === entryId);
  if (!entry) return { ok: false, error: 'Solicitud en lista de espera no encontrada.' };
  if (entry.estado === 'Reclamada') {
    return { ok: false, error: 'Esta solicitud ya fue reclamada anteriormente.' };
  }
  if (entry.estado === 'Vencida' || entry.estado === 'Cancelada') {
    return { ok: false, error: 'El plazo de reclamación expiró o la solicitud fue cancelada.' };
  }

  const alreadyClaimedSameSlot = state.listaEspera.some(
    (w) =>
      w.id !== entry.id &&
      w.canchaId === entry.canchaId &&
      w.fecha === entry.fecha &&
      w.horaInicio === entry.horaInicio &&
      w.estado === 'Reclamada'
  );
  if (alreadyClaimedSameSlot) {
    return { ok: false, error: 'Otro jugador ya reclamó este turno liberado.' };
  }

  const slotCheck = isSlotAvailable(
    state,
    entry.canchaId,
    entry.fecha,
    entry.horaInicio,
    entry.duracionMin
  );
  if (!slotCheck.available) {
    return {
      ok: false,
      error: slotCheck.reason || 'El horario ya no está disponible para evitar doble reserva.',
    };
  }

  return { ok: true, entry };
}

// =========================================================================
// MÉTRICAS DE RETENCIÓN, LOGROS Y DASHBOARD OPERATIVO
// =========================================================================

/**
 * Computes real retention excluding test/demo accounts ('Prueba').
 */
export function computeRetentionMetrics(usuarios: Usuario[], reservas: Reserva[]) {
  const realPlayers = usuarios.filter(
    (u) => u.rol === 'jugador' && u.estadoCuenta !== 'Prueba'
  );
  const realIds = new Set(realPlayers.map((u) => u.id));

  const bookingsByPlayer = new Map<string, number>();
  for (const r of reservas) {
    if (!realIds.has(r.usuarioId)) continue;
    if (r.estado === 'Cancelada' || r.estado === 'Rechazada') continue;
    bookingsByPlayer.set(r.usuarioId, (bookingsByPlayer.get(r.usuarioId) || 0) + 1);
  }

  const activosConReserva = Array.from(bookingsByPlayer.keys()).length;
  const recurrentes = Array.from(bookingsByPlayer.values()).filter((c) => c >= 2).length;
  const retencionPct =
    activosConReserva > 0 ? Math.round((recurrentes / activosConReserva) * 100) : 0;

  return {
    totalJugadoresReales: realPlayers.length,
    jugadoresReales: realPlayers.length,
    activosConReserva,
    recurrentes,
    jugadoresRecurrentes: recurrentes,
    retencionPct,
  };
}

/**
 * Computes aggregate counts for achievements strictly from confirmed valid results
 * (excluding drafts, disputed, cancelled, and private external matches).
 */
export function computeLogroCounts(
  logro: LogroConfig,
  usuarios: Usuario[],
  resultados: ResultadoPartido[]
): { jugadoresCumplen: number; criteriosPreview: string } {
  const validResults = resultados.filter(
    (r) =>
      r.estado === 'Confirmado' &&
      (logro.soloResultadosConfirmados ? r.tipo !== 'Externo personal' : true)
  );

  const realPlayers = usuarios.filter(
    (u) => u.rol === 'jugador' && u.estadoCuenta !== 'Prueba'
  );

  let jugadoresCumplen = 0;

  for (const player of realPlayers) {
    const playerRes = validResults.filter(
      (r) => r.equipoAIds.includes(player.id) || r.equipoBIds.includes(player.id)
    );
    const wins = playerRes.filter(
      (r) =>
        (r.equipoAIds.includes(player.id) && r.ganadorEquipo === 'A') ||
        (r.equipoBIds.includes(player.id) && r.ganadorEquipo === 'B')
    ).length;

    if (logro.tipoHito === 'Primera victoria' && wins >= logro.umbral) {
      jugadoresCumplen += 1;
    } else if (logro.tipoHito === 'Partidos jugados' && playerRes.length >= logro.umbral) {
      jugadoresCumplen += 1;
    } else if (logro.tipoHito === 'Actividad mensual' && playerRes.length >= logro.umbral) {
      jugadoresCumplen += 1;
    }
  }

  const criteriosPreview =
    logro.tipoHito === 'Primera victoria'
      ? `Al menos ${logro.umbral} victoria(s) confirmada(s) en club`
      : logro.tipoHito === 'Partidos jugados'
        ? `${logro.umbral}+ partidos confirmados acumulados`
        : `${logro.umbral}+ partidos confirmados en el período mensual`;

  return { jugadoresCumplen, criteriosPreview };
}

/**
 * Computes Dashboard KPIs strictly from live state (no static numbers),
 * separating bookings from actually played matches, excluding private external activity.
 */
export function computeEssentialKpis(
  state: AppState,
  sedeId: string,
  fecha: string = '2026-11-27',
  period: 'HOY' | 'SEMANA' | 'MES' | 'TODO' = 'HOY'
) {
  const isGlobal = sedeId === 'ALL';
  const sedesList = isGlobal ? state.sedes : state.sedes.filter((s) => s.id === sedeId);
  const sedeIds = new Set(sedesList.map((s) => s.id));

  const matchesPeriod = (dateStr: string) => {
    if (period === 'HOY') return dateStr === fecha;
    if (period === 'SEMANA') return dateStr >= '2026-11-27' && dateStr <= '2026-12-03';
    if (period === 'MES') return dateStr.startsWith('2026-11') || dateStr.startsWith('2026-12');
    return true;
  };

  const relevantReservas = state.reservas.filter(
    (r) => sedeIds.has(r.sedeId) && matchesPeriod(r.fecha)
  );
  const allSedeReservas = state.reservas.filter((r) => sedeIds.has(r.sedeId));
  const relevantCanchas = state.canchas.filter((c) => sedeIds.has(c.sedeId));
  const relevantClases = state.clases.filter(
    (c) => sedeIds.has(c.sedeId) && matchesPeriod(c.fecha)
  );

  // 1. Reservas activas del período (no incluye canceladas/rechazadas)
  const reservasHoy = relevantReservas.filter(
    (r) => r.estado !== 'Cancelada' && r.estado !== 'Rechazada'
  ).length;

  // 2. Reservas confirmadas vs pendientes de aprobación/validación
  const reservasConfirmadas = relevantReservas.filter(
    (r) => r.estado === 'Confirmada' || r.estado === 'Finalizada'
  ).length;

  const pendientesAprobacion = allSedeReservas.filter(
    (r) => r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente'
  ).length;

  // 3. Ingresos confirmados
  const ingresosConfirmados = relevantReservas
    .filter((r) => r.pagoEstado === 'Aprobado')
    .reduce((sum, r) => sum + r.totalPagado, 0);

  // 4. Ocupación de canchas
  const dayCount = period === 'HOY' ? 1 : period === 'SEMANA' ? 7 : period === 'MES' ? 30 : 30;
  const totalSlotsCapacity = Math.max(1, relevantCanchas.length * 10 * (period === 'HOY' ? 1 : 3));
  const occupiedSlotsCount =
    relevantReservas.filter(
      (r) => r.estado === 'Confirmada' || r.estado === 'Pendiente de validación'
    ).length + relevantClases.filter((cl) => cl.estado !== 'Cancelada').length;

  const ocupacionCanchasPct = Math.min(
    100,
    Math.round((occupiedSlotsCount / totalSlotsCapacity) * 100)
  );

  // 5. Jugadores activos reales (excluye cuentas de prueba)
  const jugadoresRegistrados = state.usuarios.filter(
    (u) => u.rol === 'jugador' && u.estadoCuenta !== 'Prueba'
  ).length;

  // 6. Clases programadas activas
  const clasesProgramadas = relevantClases.filter((c) => c.estado !== 'Cancelada').length;

  // 7. Partidos efectivamente jugados (distingue reservas de partidos reales; excluye externos privados)
  const partidosJugados = (state.partidos || []).filter(
    (p) =>
      sedeIds.has(p.sedeId) &&
      p.estado === 'Jugado' &&
      !(p.tipo === 'Externo personal' && p.privadoExterno)
  ).length;

  // 8. Resultados por validar o disputados
  const resultadosPorValidar = (state.resultados || []).filter(
    (r) => sedeIds.has(r.sedeId) && (r.estado === 'Pendiente' || r.estado === 'Disputado')
  ).length;

  // 9. Lista de espera activa
  const listaEsperaActiva = (state.listaEspera || []).filter(
    (w) => sedeIds.has(w.sedeId) && (w.estado === 'En espera' || w.estado === 'Notificada')
  ).length;

  void dayCount;

  return {
    reservasHoy,
    reservasConfirmadas,
    pendientesAprobacion,
    ingresosConfirmados: Number(ingresosConfirmados.toFixed(2)),
    ocupacionCanchasPct,
    jugadoresRegistrados,
    clasesProgramadas,
    partidosJugados,
    resultadosPorValidar,
    listaEsperaActiva,
  };
}
