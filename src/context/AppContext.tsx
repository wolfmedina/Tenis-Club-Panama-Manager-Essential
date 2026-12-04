import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialState } from '../data/seedData';
import type {
  AdminModule,
  AdminSubRole,
  AfiliacionClub,
  AppState,
  Cancha,
  CanchaInput,
  ClaseProgramada,
  EvaluacionAlumno,
  IncidenciaMantenimiento,
  Instructor,
  InstructorInput,
  JugadorInput,
  ListaEsperaEntry,
  LogroConfig,
  Modality,
  Notificacion,
  PartidoOrganizado,
  PartidoTipo,
  PaymentMethod,
  PoliticaClub,
  RankingCategory,
  ReporteModeracion,
  Reserva,
  ReservaEstado,
  ResultadoPartido,
  Role,
  Sede,
  SedeInput,
  SkillLevel,
  TarifaRegla,
  Usuario,
} from '../types/tennis';
import {
  applyConfirmedCompetitiveResult,
  calculateBookingTotals,
  canAccessModule,
  canClaimWaitlistEntry,
  canViewSportsEvaluations,
  detectDuplicateMatch,
  formatHour12,
  formatUSD,
  getPanamaTimestamp,
  isInstructorAvailable,
  isSlotAvailable,
  notifyNextWaitlistForSlot,
  recalculateAllRankings,
  validateCourtRates,
} from '../utils/tennisLogic';

const STORAGE_KEY = 'tenis_club_panama_essential_v2_state';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'error' | 'info';
}

interface CreateBookingInput {
  sedeId: string;
  canchaId: string;
  fecha: string;
  horaInicio: string;
  duracionMin: 60 | 90 | 120;
  modalidad: Modality;
  participantes: string[];
  metodoPago: PaymentMethod;
  referenciaPago?: string;
  tipoOrigen?: Reserva['tipoOrigen'];
  usuarioIdOverride?: string;
  notas?: string;
  marcarComoPendienteValidacion?: boolean;
}

interface AppContextValue {
  state: AppState;
  currentUser: Usuario;
  activeSede: Sede;
  toast: ToastMessage | null;
  pendingReceiptsCount: number;
  pendingResultsCount: number;
  pendingWaitlistCount: number;
  pendingAttentionCount: number;
  hasPermission: (mod: AdminModule) => boolean;
  canSeeSportsNotes: boolean;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  loginDemo: (emailOrRole: string | Role) => void;
  logout: () => void;
  switchRole: (rol: Role, adminSubRol?: AdminSubRole, targetSedeId?: string) => void;
  switchSede: (sedeId: string) => void;
  resetDemoData: () => void;

  // Pagos manuales y devoluciones
  approvePayment: (reservaId: string) => void;
  rejectPayment: (reservaId: string, motivo: string) => void;
  registerRefund: (reservaId: string, motivo: string) => void;

  // Reservas, check-in demo y bloqueos
  createReservation: (input: CreateBookingInput) => { ok: boolean; reserva?: Reserva; error?: string };
  updateReservation: (reservaId: string, patch: Partial<Reserva>) => void;
  toggleReservationCheckIn: (reservaId: string) => void;
  cancelReservation: (reservaId: string, byAdmin?: boolean) => void;
  rescheduleReservation: (
    reservaId: string,
    nuevaFecha: string,
    nuevaHora: string,
    nuevaCanchaId?: string
  ) => { ok: boolean; error?: string };
  blockCourtSlot: (input: {
    sedeId: string;
    canchaId: string;
    fecha: string;
    horaInicio: string;
    duracionMin: number;
    motivo: 'Mantenimiento' | 'Lluvia' | 'Torneo / Institucional' | 'Bloqueo Administrativo';
  }) => void;
  releaseCourtBlock: (bloqueoId: string) => void;

  // Lista de espera (Módulo 06)
  addWaitlistEntry: (input: {
    sedeId: string;
    canchaId: string;
    fecha: string;
    horaInicio: string;
    duracionMin: 60 | 90 | 120;
    usuarioId: string;
    preferenciaHorario?: string;
  }) => void;
  notifyWaitlistForFreedSlot: (canchaId: string, fecha: string, horaInicio: string) => { ok: boolean; message: string };
  claimWaitlistSlot: (
    entryId: string,
    metodoPago?: PaymentMethod
  ) => { ok: boolean; reserva?: Reserva; error?: string };
  expireWaitlistEntry: (entryId: string) => void;

  // Sedes, Canchas & Mantenimiento
  createSede: (input: SedeInput) => void;
  updateSede: (sedeId: string, patch: Partial<Sede>) => void;
  deleteSede: (sedeId: string) => void;
  createCancha: (input: CanchaInput) => void;
  updateCancha: (canchaId: string, patch: Partial<Cancha>) => void;
  deleteCancha: (canchaId: string) => void;
  toggleCourtStatus: (canchaId: string) => void;
  updateCourtRates: (
    canchaId: string,
    config: {
      precioHora: number;
      precioNocturno?: number;
      preciosPorDuracion?: Partial<Record<60 | 90 | 120, number>>;
      tarifasPersonalizadas?: TarifaRegla[];
    }
  ) => { ok: boolean; error?: string };
  createMaintenanceIncident: (input: {
    sedeId: string;
    canchaId: string;
    titulo: string;
    detalle: string;
    prioridad: IncidenciaMantenimiento['prioridad'];
  }) => void;
  resolveMaintenanceIncident: (incidenciaId: string) => void;

  // Jugadores (Módulo 02)
  createJugador: (input: JugadorInput) => void;
  updateJugador: (userId: string, patch: Partial<Usuario>) => void;

  // Clases, Instructores y Seguimiento (Módulo 08)
  createInstructorFull: (input: InstructorInput) => void;
  updateInstructorProfile: (instructorId: string, patch: Partial<Instructor>) => void;
  createClass: (input: {
    sedeId: string;
    canchaId: string;
    instructorId: string;
    titulo: string;
    tipo: ClaseProgramada['tipo'];
    fecha: string;
    horaInicio: string;
    duracionMin: 60 | 90;
    precioPorCupo: number;
    cupoMax: number;
  }) => { ok: boolean; error?: string };
  toggleClassAttendance: (claseId: string, alumnoId: string) => void;
  addStudentEvaluation: (input: {
    claseId: string;
    instructorId: string;
    alumnoId: string;
    nivelTecnico: number;
    comentarioAutorizado: string;
    compartidoConAlumno: boolean;
  }) => { ok: boolean; error?: string };

  // Partidos, Resultados, Disputas y Ranking (Módulos 03 y 04)
  createPartido: (input: {
    titulo: string;
    tipo?: PartidoTipo;
    sedeId: string;
    canchaId: string;
    fecha: string;
    horaInicio: string;
    duracionMin: number;
    modalidad: Modality;
    categoria?: RankingCategory;
    nivel: SkillLevel;
    cupoMax: number;
    origenReservaId?: string;
    organizadorNombre: string;
    organizadorTelefono: string;
  }) => { ok: boolean; warning?: string };
  joinPartido: (
    partidoId: string,
    jugador: { id: string; nombre: string; avatarSeed: string; telefono?: string }
  ) => void;
  submitMatchResult: (input: {
    partidoId: string;
    sets: string;
    ganadorEquipo: 'A' | 'B';
    equipoAIds: string[];
    equipoBIds: string[];
    categoria: RankingCategory;
    duracionMin?: number;
    evidenciaTexto?: string;
    asDraft?: boolean;
  }) => { ok: boolean; error?: string };
  confirmMatchResult: (resultadoId: string) => void;
  disputeMatchResult: (resultadoId: string, motivo: string) => void;
  resolveDisputeResult: (
    resultadoId: string,
    resolucionMotivo: string,
    nuevoGanador?: 'A' | 'B',
    nuevoSets?: string,
    anular?: boolean
  ) => void;
  recalculateRankingsAudited: (motivo: string) => void;

  // Comunidad y Moderación (Módulo 05)
  joinConvocatoria: (convocatoriaId: string, userId: string) => { ok: boolean; error?: string };
  closeConvocatoriaWithoutCancellingBooking: (convocatoriaId: string, cancelarConvocatoria?: boolean) => void;
  votePlanificacionOption: (planificacionId: string, optionId: string, userId: string) => void;
  convertPlanificacionToBooking: (
    planificacionId: string,
    optionId: string
  ) => { ok: boolean; reserva?: Reserva; error?: string };
  createModerationReport: (input: {
    sedeId: string;
    origen: ReporteModeracion['origen'];
    referenciaId: string;
    usuarioReportadoId?: string;
    motivo: string;
    detalleAutorizado: string;
    involucraMenor?: boolean;
  }) => void;
  resolveModerationReport: (
    reporteId: string,
    estado: 'Resuelto' | 'Desestimado',
    accionTomada: string
  ) => void;

  // Logros Básicos (Módulo 09)
  updateLogroConfig: (logroId: string, patch: Partial<LogroConfig>) => void;
  resolveLogroIncidencia: (incidenciaId: string, estado: 'Resuelta' | 'Rechazada', nota: string) => void;

  // Afiliaciones, Políticas y Auditoría (Módulo 12)
  updateAfiliacion: (id: string, patch: Partial<AfiliacionClub>) => void;
  updatePoliticasClub: (patch: Partial<PoliticaClub>, motivo: string) => void;
  assignUserSedeRole: (userId: string, rol: Role, sedes: string[]) => void;

  // Notificaciones y Cola de Atención (Módulo 10)
  sendAdminNotification: (
    titulo: string,
    mensaje: string,
    categoria?: Notificacion['categoria'],
    prioridad?: Notificacion['prioridad'],
    sedeId?: string
  ) => void;
  updateAttentionTicket: (
    notifId: string,
    patch: Partial<Pick<Notificacion, 'estadoAtencion' | 'asignadoA' | 'leida'>>
  ) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadPersistedState(): AppState {
  const initial = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (
        parsed &&
        Array.isArray(parsed.sedes) &&
        parsed.sedes.length >= 1 &&
        Array.isArray(parsed.canchas) &&
        Array.isArray(parsed.reservas)
      ) {
        return {
          ...initial,
          ...parsed,
          politicas: { ...initial.politicas, ...(parsed.politicas || {}) },
          listaEspera: parsed.listaEspera || initial.listaEspera,
          evaluaciones: parsed.evaluaciones || initial.evaluaciones,
          resultados: parsed.resultados || initial.resultados,
          convocatorias: parsed.convocatorias || initial.convocatorias,
          planificaciones: parsed.planificaciones || initial.planificaciones,
          reportesModeracion: parsed.reportesModeracion || initial.reportesModeracion,
          logros: parsed.logros || initial.logros,
          logrosIncidencias: parsed.logrosIncidencias || initial.logrosIncidencias,
        };
      }
    }
  } catch {
    // Fallback to initial seed
  }
  return initial;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadPersistedState);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = String(Date.now());
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  const currentUser = useMemo(
    () => state.usuarios.find((u) => u.id === state.currentUserId) || state.usuarios[0],
    [state.usuarios, state.currentUserId]
  );

  const activeSede = useMemo(() => {
    if (
      currentUser.rol !== 'superadmin' &&
      currentUser.rol !== 'finanzas' &&
      currentUser.autorizadoSedes &&
      currentUser.autorizadoSedes.length > 0
    ) {
      if (!currentUser.autorizadoSedes.includes(state.activeSedeId)) {
        const authId = currentUser.autorizadoSedes[0];
        return state.sedes.find((s) => s.id === authId) || state.sedes[0];
      }
    }
    return state.sedes.find((s) => s.id === state.activeSedeId) || state.sedes[0];
  }, [state.sedes, state.activeSedeId, currentUser]);

  const hasPermission = useCallback(
    (mod: AdminModule) => canAccessModule(currentUser.rol, mod),
    [currentUser.rol]
  );

  const canSeeSportsNotes = useMemo(
    () => canViewSportsEvaluations(currentUser.rol),
    [currentUser.rol]
  );

  const pendingReceiptsCount = useMemo(() => {
    const relevant =
      currentUser.rol !== 'superadmin' &&
      currentUser.rol !== 'finanzas' &&
      currentUser.autorizadoSedes?.length
        ? state.reservas.filter((r) => currentUser.autorizadoSedes?.includes(r.sedeId))
        : state.activeSedeId === 'ALL'
          ? state.reservas
          : state.reservas.filter((r) => r.sedeId === state.activeSedeId);

    return relevant.filter(
      (r) => r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente'
    ).length;
  }, [state.reservas, state.activeSedeId, currentUser]);

  const pendingResultsCount = useMemo(
    () =>
      state.resultados.filter(
        (r) => r.estado === 'Pendiente' || r.estado === 'Disputado'
      ).length,
    [state.resultados]
  );

  const pendingWaitlistCount = useMemo(
    () =>
      state.listaEspera.filter(
        (w) => w.estado === 'En espera' || w.estado === 'Notificada'
      ).length,
    [state.listaEspera]
  );

  const pendingAttentionCount = useMemo(
    () =>
      state.notificaciones.filter(
        (n) => n.estadoAtencion === 'Pendiente' || n.estadoAtencion === 'En proceso' || !n.leida
      ).length,
    [state.notificaciones]
  );

  const loginDemo = useCallback((emailOrRole: string | Role) => {
    setState((prev) => {
      let targetUser = prev.usuarios.find((u) => u.rol === emailOrRole);
      if (!targetUser && typeof emailOrRole === 'string') {
        targetUser = prev.usuarios.find(
          (u) => u.email.toLowerCase() === emailOrRole.toLowerCase()
        );
      }
      if (!targetUser) {
        targetUser = prev.usuarios.find((u) => u.rol === 'superadmin') || prev.usuarios[0];
      }
      return {
        ...prev,
        currentUserId: targetUser.id,
        activeSedeId: targetUser.autorizadoSedes?.[0] || 'sede_tcp',
        isAuthenticated: true,
      };
    });
  }, []);

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  }, []);

  const switchRole = useCallback(
    (rol: Role, _adminSubRol?: AdminSubRole, targetSedeId?: string) => {
      setState((prev) => {
        let match = prev.usuarios.find((u) => u.rol === rol);
        if (rol === 'admin') {
          match = prev.usuarios.find((u) => u.id === 'u_admin_sede') || match;
        } else if (rol === 'superadmin') {
          match = prev.usuarios.find((u) => u.id === 'u_admin_general') || match;
        }
        if (!match) return prev;

        const nextActiveSede =
          targetSedeId || match.autorizadoSedes?.[0] || prev.activeSedeId;

        return {
          ...prev,
          currentUserId: match.id,
          activeSedeId: nextActiveSede,
          isAuthenticated: true,
        };
      });

      const roleNames: Record<Role, string> = {
        superadmin: 'Superadministrador Nacional (Todas las sedes)',
        admin: 'Administrador de Sede (Tenis Club Panamá)',
        recepcion: 'Recepción (Operación de Cancha y Caja)',
        finanzas: 'Finanzas (Comprobantes y Reportes · Sin notas deportivas)',
        mantenimiento: 'Mantenimiento (Canchas e Incidencias)',
        instructor: 'Instructor (Solo clases y alumnos asignados)',
        jugador: 'Jugador',
      };
      showToast(`Perfil activo: ${roleNames[rol]}`, 'info');
    },
    [showToast]
  );

  const switchSede = useCallback(
    (sedeId: string) => {
      setState((prev) => {
        const user = prev.usuarios.find((u) => u.id === prev.currentUserId);
        if (
          user &&
          user.rol !== 'superadmin' &&
          user.rol !== 'finanzas' &&
          user.autorizadoSedes &&
          !user.autorizadoSedes.includes(sedeId)
        ) {
          showToast('Tu rol actual solo tiene acceso a sus sedes autorizadas.', 'error');
          return prev;
        }
        return { ...prev, activeSedeId: sedeId };
      });
    },
    [showToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    showToast('Datos de demostración Essential V2 reiniciados exitosamente', 'info');
  }, [showToast]);

  // =========================================================================
  // PAGOS MANUALES Y DEVOLUCIONES (Módulo 11)
  // =========================================================================
  const approvePayment = useCallback(
    (reservaId: string) => {
      setState((prev) => {
        const target = prev.reservas.find((r) => r.id === reservaId);
        if (!target) return prev;

        const sede = prev.sedes.find((s) => s.id === target.sedeId);

        const updatedReservas = prev.reservas.map((r) => {
          if (r.id !== reservaId) return r;
          return {
            ...r,
            estado: 'Confirmada' as ReservaEstado,
            pagoEstado: 'Aprobado' as const,
            comprobante: r.comprobante
              ? { ...r.comprobante, estado: 'Aprobado' as const }
              : undefined,
            notas: (r.notas ? r.notas + ' · ' : '') + 'Pago validado y aprobado por administración.',
          };
        });

        const newAudit = {
          id: `aud_${Date.now()}`,
          fecha: getPanamaTimestamp(),
          actor: currentUser.nombre,
          rol: currentUser.rol,
          accion: 'Aprobación de Pago',
          detalle: `Comprobante de ${target.codigo} aprobado (${target.metodoPago} ${formatUSD(target.totalPagado)})`,
          sedeId: target.sedeId,
        };

        const newNotif: Notificacion = {
          id: `not_${Date.now()}`,
          usuarioId: target.usuarioId,
          sedeId: target.sedeId,
          titulo: `Pago Aprobado · Reserva ${target.codigo}`,
          mensaje: `Pago de ${formatUSD(target.totalPagado)} por ${target.metodoPago} validado en ${sede?.nombre || 'la sede'}. (Aviso demo interno, sin envío externo real)`,
          categoria: 'Pago',
          prioridad: 'Baja',
          estadoAtencion: 'Resuelta',
          moduloDestino: 'validacion_pagos',
          entidadId: target.id,
          leida: false,
          fechaTexto: 'Ahora',
        };

        return {
          ...prev,
          reservas: updatedReservas,
          auditoria: [newAudit, ...prev.auditoria],
          notificaciones: [newNotif, ...prev.notificaciones],
        };
      });

      showToast('Pago aprobado. La reserva quedó CONFIRMADA.', 'success');
    },
    [currentUser, showToast]
  );

  const rejectPayment = useCallback(
    (reservaId: string, motivo: string) => {
      setState((prev) => {
        const target = prev.reservas.find((r) => r.id === reservaId);
        if (!target) return prev;

        const cancha = prev.canchas.find((c) => c.id === target.canchaId);

        const updatedReservas = prev.reservas.map((r) => {
          if (r.id !== reservaId) return r;
          return {
            ...r,
            estado: 'Rechazada' as ReservaEstado,
            pagoEstado: 'Rechazado' as const,
            motivoRechazo: motivo,
            comprobante: r.comprobante
              ? { ...r.comprobante, estado: 'Rechazado' as const, motivoRechazo: motivo }
              : undefined,
            notas: `Rechazado: ${motivo}. Horario liberado automáticamente en la agenda.`,
          };
        });

        // Al liberar el horario, avisamos al primero elegible en lista de espera sin auto-reservar
        const waitlistStep = notifyNextWaitlistForSlot(
          prev.listaEspera,
          { canchaId: target.canchaId, fecha: target.fecha, horaInicio: target.horaInicio },
          prev.politicas.plazoReclamacionEsperaMin
        );

        const extraNotifs: Notificacion[] = [];
        if (waitlistStep.notifiedEntry) {
          const waitingUser = prev.usuarios.find(
            (u) => u.id === waitlistStep.notifiedEntry?.usuarioId
          );
          extraNotifs.push({
            id: `not_esp_${Date.now()}`,
            usuarioId: waitlistStep.notifiedEntry.usuarioId,
            sedeId: target.sedeId,
            titulo: `Turno liberado · Lista de espera (${cancha?.nombre || 'Cancha'})`,
            mensaje: `Aviso interno demo para ${waitingUser?.nombre || 'jugador'}: cupo libre el ${target.fecha} a las ${formatHour12(target.horaInicio)}. Plazo para confirmar manualmente.`,
            categoria: 'Espera',
            prioridad: 'Alta',
            estadoAtencion: 'Pendiente',
            moduloDestino: 'espera',
            entidadId: waitlistStep.notifiedEntry.id,
            leida: false,
            fechaTexto: 'Ahora',
          });
        }

        const newAudit = {
          id: `aud_${Date.now()}`,
          fecha: getPanamaTimestamp(),
          actor: currentUser.nombre,
          rol: currentUser.rol,
          accion: 'Rechazo de Comprobante',
          detalle: `Reserva ${target.codigo} rechazada: "${motivo}". Horario liberado en ${cancha?.nombre || 'cancha'}.`,
          sedeId: target.sedeId,
        };

        const newNotif: Notificacion = {
          id: `not_${Date.now()}`,
          usuarioId: target.usuarioId,
          sedeId: target.sedeId,
          titulo: `Comprobante rechazado · ${target.codigo}`,
          mensaje: `Comprobante rechazado. Motivo: ${motivo}. El horario fue liberado.`,
          categoria: 'Pago',
          prioridad: 'Media',
          estadoAtencion: 'Resuelta',
          moduloDestino: 'validacion_pagos',
          entidadId: target.id,
          leida: false,
          fechaTexto: 'Ahora',
        };

        return {
          ...prev,
          reservas: updatedReservas,
          listaEspera: waitlistStep.updatedList,
          auditoria: [newAudit, ...prev.auditoria],
          notificaciones: [newNotif, ...extraNotifs, ...prev.notificaciones],
        };
      });

      showToast('Pago rechazado. Horario liberado y lista de espera verificada.', 'info');
    },
    [currentUser, showToast]
  );

  const registerRefund = useCallback(
    (reservaId: string, motivo: string) => {
      setState((prev) => {
        const target = prev.reservas.find((r) => r.id === reservaId);
        if (!target) return prev;
        return {
          ...prev,
          reservas: prev.reservas.map((r) =>
            r.id === reservaId
              ? { ...r, pagoEstado: 'Devuelto', motivoDevolucion: motivo }
              : r
          ),
          auditoria: [
            {
              id: `aud_${Date.now()}`,
              fecha: getPanamaTimestamp(),
              actor: currentUser.nombre,
              rol: currentUser.rol,
              accion: 'Devolución manual registrada',
              detalle: `Reserva ${target.codigo} marcada como Devuelto (${formatUSD(target.totalPagado)}): ${motivo}`,
              sedeId: target.sedeId,
            },
            ...prev.auditoria,
          ],
        };
      });
      showToast('Devolución manual registrada en auditoría (sin transferencia automática).', 'info');
    },
    [currentUser, showToast]
  );

  // =========================================================================
  // RESERVAS, CHECK-IN DEMO Y CALENDARIO (Módulo 07)
  // =========================================================================
  const createReservation = useCallback(
    (input: CreateBookingInput): { ok: boolean; reserva?: Reserva; error?: string } => {
      const cancha = state.canchas.find((c) => c.id === input.canchaId);
      if (!cancha) return { ok: false, error: 'Cancha no encontrada' };

      const avail = isSlotAvailable(
        state,
        input.canchaId,
        input.fecha,
        input.horaInicio,
        input.duracionMin
      );
      if (!avail.available) {
        return { ok: false, error: avail.reason || 'Horario no disponible en esta cancha' };
      }

      const totals = calculateBookingTotals(
        cancha,
        input.horaInicio,
        input.duracionMin,
        0,
        false,
        input.fecha
      );
      if (!totals.tarifaValida || totals.totalPagado <= 0) {
        return {
          ok: false,
          error: 'Esta cancha requiere una tarifa válida mayor a $0.00 USD.',
        };
      }

      const userId = input.usuarioIdOverride || state.currentUserId;
      const code = `TCP-${Math.floor(2420 + Math.random() * 7000)}`;
      const resId = `res_${Date.now()}`;

      const isManualInstantConfirm =
        input.tipoOrigen === 'Manual Admin' &&
        (input.metodoPago === 'Efectivo en Recepción' || !input.marcarComoPendienteValidacion);

      const estadoInicial: ReservaEstado = isManualInstantConfirm
        ? 'Confirmada'
        : 'Pendiente de validación';

      const pagoEstadoInicial = isManualInstantConfirm ? 'Aprobado' : 'Pendiente';
      const ref =
        input.referenciaPago ||
        (input.metodoPago === 'Yappy'
          ? `#YAP-${Math.floor(10000 + Math.random() * 89999)}`
          : input.metodoPago === 'Efectivo en Recepción'
            ? `#EFEC-${Math.floor(1000 + Math.random() * 8999)}`
            : `#ACH-${Math.floor(100000 + Math.random() * 899999)}`);

      const newRes: Reserva = {
        id: resId,
        codigo: code,
        sedeId: input.sedeId,
        canchaId: input.canchaId,
        usuarioId: userId,
        fecha: input.fecha,
        horaInicio: input.horaInicio,
        duracionMin: input.duracionMin,
        modalidad: input.modalidad,
        participantes:
          input.participantes.length > 0 ? input.participantes : [currentUser.nombre],
        estado: estadoInicial,
        asistenciaValidada: false,
        precioCancha: totals.precioCancha,
        cargoServicio: 0,
        totalPagado: totals.totalPagado,
        metodoPago: input.metodoPago,
        pagoEstado: pagoEstadoInicial,
        referenciaPago: ref,
        creadaEn: new Date().toISOString(),
        tipoOrigen: input.tipoOrigen || 'Manual Admin',
        notas:
          input.notas ||
          (estadoInicial === 'Pendiente de validación'
            ? 'Comprobante recibido, pendiente de aprobación manual.'
            : 'Reserva confirmada en mostrador.'),
        comprobante:
          estadoInicial === 'Pendiente de validación'
            ? {
                id: `comp_${Date.now()}`,
                reservaId: resId,
                referencia: ref,
                bancoOEntidad:
                  input.metodoPago === 'Yappy' ? 'Yappy Comercial' : 'Transferencia ACH',
                emisorNombre: input.participantes[0] || currentUser.nombre,
                emisorTelefono: '+507 6000-0000',
                monto: totals.totalPagado,
                fechaEnvio: `${input.fecha} ${input.horaInicio}`,
                estado: 'Pendiente',
                tipoComprobante: input.metodoPago === 'Yappy' ? 'yappy' : 'ach',
              }
            : undefined,
      };

      setState((prev) => ({
        ...prev,
        reservas: [newRes, ...prev.reservas],
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: isManualInstantConfirm
              ? 'Reserva confirmada'
              : 'Reserva registrada (pendiente validación)',
            detalle: `${code} · ${cancha.nombre} (${input.metodoPago} ${formatUSD(totals.totalPagado)})`,
            sedeId: input.sedeId,
          },
          ...prev.auditoria,
        ],
      }));

      return { ok: true, reserva: newRes };
    },
    [state, currentUser]
  );

  const updateReservation = useCallback(
    (reservaId: string, patch: Partial<Reserva>) => {
      setState((prev) => ({
        ...prev,
        reservas: prev.reservas.map((r) => (r.id === reservaId ? { ...r, ...patch } : r)),
      }));
      showToast('Reserva actualizada correctamente');
    },
    [showToast]
  );

  const toggleReservationCheckIn = useCallback(
    (reservaId: string) => {
      setState((prev) => {
        const target = prev.reservas.find((r) => r.id === reservaId);
        if (!target) return prev;
        const nextVal = !target.asistenciaValidada;
        return {
          ...prev,
          reservas: prev.reservas.map((r) =>
            r.id === reservaId ? { ...r, asistenciaValidada: nextVal } : r
          ),
          auditoria: [
            {
              id: `aud_${Date.now()}`,
              fecha: getPanamaTimestamp(),
              actor: currentUser.nombre,
              rol: currentUser.rol,
              accion: nextVal ? 'Asistencia registrada en recepción' : 'Asistencia revertida',
              detalle: `Reserva ${target.codigo} (${nextVal ? 'Presente' : 'Pendiente'}) — registro manual sin lector QR`,
              sedeId: target.sedeId,
            },
            ...prev.auditoria,
          ],
        };
      });
      showToast('Estado de asistencia en recepción actualizado');
    },
    [currentUser, showToast]
  );

  const cancelReservation = useCallback(
    (reservaId: string, byAdmin = false) => {
      setState((prev) => {
        const target = prev.reservas.find((r) => r.id === reservaId);
        if (!target) return prev;

        const cancha = prev.canchas.find((c) => c.id === target.canchaId);
        const waitlistStep = notifyNextWaitlistForSlot(
          prev.listaEspera,
          { canchaId: target.canchaId, fecha: target.fecha, horaInicio: target.horaInicio },
          prev.politicas.plazoReclamacionEsperaMin
        );

        const extraNotifs: Notificacion[] = [];
        if (waitlistStep.notifiedEntry) {
          const waitingUser = prev.usuarios.find(
            (u) => u.id === waitlistStep.notifiedEntry?.usuarioId
          );
          extraNotifs.push({
            id: `not_esp_${Date.now()}`,
            usuarioId: waitlistStep.notifiedEntry.usuarioId,
            sedeId: target.sedeId,
            titulo: `Turno liberado por cancelación · ${cancha?.nombre || 'Cancha'}`,
            mensaje: `Aviso interno demo para ${waitingUser?.nombre || 'jugador'}: cupo liberado el ${target.fecha} a las ${formatHour12(target.horaInicio)}. Reclamar antes del vencimiento.`,
            categoria: 'Espera',
            prioridad: 'Alta',
            estadoAtencion: 'Pendiente',
            moduloDestino: 'espera',
            entidadId: waitlistStep.notifiedEntry.id,
            leida: false,
            fechaTexto: 'Ahora',
          });
        }

        return {
          ...prev,
          reservas: prev.reservas.map((r) =>
            r.id === reservaId
              ? {
                  ...r,
                  estado: 'Cancelada' as ReservaEstado,
                  notas: byAdmin
                    ? 'Cancelada por administración. Turno liberado.'
                    : 'Cancelada según política.',
                }
              : r
          ),
          listaEspera: waitlistStep.updatedList,
          notificaciones: [...extraNotifs, ...prev.notificaciones],
          auditoria: [
            {
              id: `aud_${Date.now()}`,
              fecha: getPanamaTimestamp(),
              actor: currentUser.nombre,
              rol: currentUser.rol,
              accion: 'Cancelación de reserva',
              detalle: `Reserva ${target.codigo} cancelada; turno liberado${waitlistStep.notifiedEntry ? ' y 1er elegible en espera notificado' : ''}`,
              sedeId: target.sedeId,
            },
            ...prev.auditoria,
          ],
        };
      });
      showToast('Reserva cancelada, horario liberado y lista de espera actualizada');
    },
    [currentUser, showToast]
  );

  const rescheduleReservation = useCallback(
    (
      reservaId: string,
      nuevaFecha: string,
      nuevaHora: string,
      nuevaCanchaId?: string
    ): { ok: boolean; error?: string } => {
      const target = state.reservas.find((r) => r.id === reservaId);
      if (!target) return { ok: false, error: 'Reserva no encontrada' };

      const targetCourtId = nuevaCanchaId || target.canchaId;
      const avail = isSlotAvailable(
        state,
        targetCourtId,
        nuevaFecha,
        nuevaHora,
        target.duracionMin,
        target.id
      );
      if (!avail.available) {
        return { ok: false, error: avail.reason || 'Nuevo horario o cancha no disponible' };
      }

      setState((prev) => ({
        ...prev,
        reservas: prev.reservas.map((r) =>
          r.id === reservaId
            ? { ...r, fecha: nuevaFecha, horaInicio: nuevaHora, canchaId: targetCourtId }
            : r
        ),
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: 'Reprogramación de turno',
            detalle: `${target.codigo} movida a ${nuevaFecha} a las ${formatHour12(nuevaHora)}`,
            sedeId: target.sedeId,
          },
          ...prev.auditoria,
        ],
      }));
      showToast('Reserva reprogramada exitosamente');
      return { ok: true };
    },
    [state, currentUser, showToast]
  );

  const blockCourtSlot = useCallback(
    (input: {
      sedeId: string;
      canchaId: string;
      fecha: string;
      horaInicio: string;
      duracionMin: number;
      motivo: 'Mantenimiento' | 'Lluvia' | 'Torneo / Institucional' | 'Bloqueo Administrativo';
    }) => {
      const newBlock = {
        id: `blq_${Date.now()}`,
        ...input,
        creadoPor: currentUser.id,
      };
      setState((prev) => ({
        ...prev,
        bloqueos: [newBlock, ...prev.bloqueos],
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: 'Bloqueo de cancha',
            detalle: `${input.fecha} ${input.horaInicio} (${input.duracionMin}m) · ${input.motivo}`,
            sedeId: input.sedeId,
          },
          ...prev.auditoria,
        ],
      }));
      showToast(`Horario bloqueado (${input.motivo})`);
    },
    [currentUser, showToast]
  );

  const releaseCourtBlock = useCallback(
    (bloqueoId: string) => {
      setState((prev) => ({
        ...prev,
        bloqueos: prev.bloqueos.filter((b) => b.id !== bloqueoId),
      }));
      showToast('Bloqueo retirado; horario disponible nuevamente');
    },
    [showToast]
  );

  // =========================================================================
  // LISTA DE ESPERA DE CANCHAS (Módulo 06)
  // =========================================================================
  const addWaitlistEntry = useCallback(
    (input: {
      sedeId: string;
      canchaId: string;
      fecha: string;
      horaInicio: string;
      duracionMin: 60 | 90 | 120;
      usuarioId: string;
      preferenciaHorario?: string;
    }) => {
      setState((prev) => {
        const sameSlotCount = prev.listaEspera.filter(
          (w) =>
            w.canchaId === input.canchaId &&
            w.fecha === input.fecha &&
            w.horaInicio === input.horaInicio &&
            w.estado !== 'Cancelada'
        ).length;

        const newEntry: ListaEsperaEntry = {
          id: `esp_${Date.now()}`,
          sedeId: input.sedeId,
          canchaId: input.canchaId,
          fecha: input.fecha,
          horaInicio: input.horaInicio,
          duracionMin: input.duracionMin,
          usuarioId: input.usuarioId,
          prioridadOrden: sameSlotCount + 1,
          preferenciaHorario: input.preferenciaHorario || `${input.horaInicio} (${input.duracionMin}m)`,
          estado: 'En espera',
          creadoEn: getPanamaTimestamp(),
        };

        return {
          ...prev,
          listaEspera: [...prev.listaEspera, newEntry],
        };
      });
      showToast('Solicitud agregada a lista de espera sin cobro previo');
    },
    [showToast]
  );

  const notifyWaitlistForFreedSlot = useCallback(
    (canchaId: string, fecha: string, horaInicio: string): { ok: boolean; message: string } => {
      const avail = isSlotAvailable(state, canchaId, fecha, horaInicio, 60);
      if (!avail.available) {
        const msg = `No se puede notificar turno: ${avail.reason || 'la cancha sigue ocupada'}.`;
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      const step = notifyNextWaitlistForSlot(
        state.listaEspera,
        { canchaId, fecha, horaInicio },
        state.politicas.plazoReclamacionEsperaMin
      );
      if (!step.notifiedEntry) {
        const msg = 'No hay jugadores elegibles en espera para este horario.';
        showToast(msg, 'info');
        return { ok: false, message: msg };
      }

      const waitingUser = state.usuarios.find((u) => u.id === step.notifiedEntry?.usuarioId);

      setState((prev) => ({
        ...prev,
        listaEspera: step.updatedList,
        notificaciones: [
          {
            id: `not_esp_${Date.now()}`,
            usuarioId: step.notifiedEntry!.usuarioId,
            sedeId: step.notifiedEntry!.sedeId,
            titulo: `Aviso interno · Turno disponible en lista de espera`,
            mensaje: `${waitingUser?.nombre || 'Jugador'} notificado para confirmar manualmente ${fecha} a las ${formatHour12(horaInicio)} (${step.notifiedEntry!.plazoReclamacionHasta}).`,
            categoria: 'Espera',
            prioridad: 'Alta',
            estadoAtencion: 'Pendiente',
            moduloDestino: 'espera',
            entidadId: step.notifiedEntry!.id,
            leida: false,
            fechaTexto: 'Ahora',
          },
          ...prev.notificaciones,
        ],
      }));

      const msg = `Aviso interno enviado a ${waitingUser?.nombre || 'siguiente jugador'} (sin reserva ni cobro automático).`;
      showToast(msg, 'success');
      return { ok: true, message: msg };
    },
    [state, showToast]
  );

  const claimWaitlistSlot = useCallback(
    (
      entryId: string,
      metodoPago: PaymentMethod = 'Yappy'
    ): { ok: boolean; reserva?: Reserva; error?: string } => {
      const check = canClaimWaitlistEntry(state, entryId);
      if (!check.ok || !check.entry) {
        showToast(check.error || 'No se pudo reclamar el turno', 'error');
        return { ok: false, error: check.error };
      }

      const entry = check.entry;
      const player = state.usuarios.find((u) => u.id === entry.usuarioId);
      const resResult = createReservation({
        sedeId: entry.sedeId,
        canchaId: entry.canchaId,
        fecha: entry.fecha,
        horaInicio: entry.horaInicio,
        duracionMin: entry.duracionMin,
        modalidad: 'Individual',
        participantes: [player?.nombre || 'Jugador Lista Espera'],
        metodoPago,
        tipoOrigen: 'Lista de espera',
        usuarioIdOverride: entry.usuarioId,
        marcarComoPendienteValidacion: metodoPago !== 'Efectivo en Recepción',
        notas: `Reclamada desde lista de espera (${entry.id}) tras liberación de horario.`,
      });

      if (!resResult.ok || !resResult.reserva) {
        showToast(resResult.error || 'Conflicto al generar reserva', 'error');
        return { ok: false, error: resResult.error };
      }

      setState((prev) => ({
        ...prev,
        listaEspera: prev.listaEspera.map((w) => {
          if (w.id === entry.id) {
            return {
              ...w,
              estado: 'Reclamada',
              reservaGeneradaId: resResult.reserva?.id,
            };
          }
          // Otros en espera para el mismo turno vuelven a esperar o quedan en espera sin doble asignación
          return w;
        }),
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: 'Turno reclamado desde lista de espera',
            detalle: `${player?.nombre || entry.usuarioId} confirmó reserva ${resResult.reserva?.codigo} para ${entry.fecha} ${entry.horaInicio}`,
            sedeId: entry.sedeId,
          },
          ...prev.auditoria,
        ],
      }));

      showToast(`Turno reclamado con éxito (${resResult.reserva.codigo})`, 'success');
      return { ok: true, reserva: resResult.reserva };
    },
    [state, createReservation, currentUser, showToast]
  );

  const expireWaitlistEntry = useCallback(
    (entryId: string) => {
      setState((prev) => {
        const entry = prev.listaEspera.find((w) => w.id === entryId);
        if (!entry) return prev;
        const markedExpired = prev.listaEspera.map((w) =>
          w.id === entryId ? { ...w, estado: 'Vencida' as const } : w
        );
        const step = notifyNextWaitlistForSlot(
          markedExpired,
          { canchaId: entry.canchaId, fecha: entry.fecha, horaInicio: entry.horaInicio },
          prev.politicas.plazoReclamacionEsperaMin
        );
        return {
          ...prev,
          listaEspera: step.updatedList,
        };
      });
      showToast('Plazo expirado; se verificó el siguiente jugador elegible en espera', 'info');
    },
    [showToast]
  );

  // =========================================================================
  // SEDES, CANCHAS Y MANTENIMIENTO
  // =========================================================================
  const createSede = useCallback(
    (input: SedeInput) => {
      const newId = `sede_${Date.now()}`;
      const newSede: Sede = {
        id: newId,
        organizacionId: 'org_tcp',
        nombre: input.nombre.trim(),
        tipo: input.tipo,
        provincia: input.provincia,
        distrito: input.distrito,
        direccion: input.direccion,
        rating: 5.0,
        resenasCount: 1,
        amenidades: input.amenidades || ['Iluminación LED', 'Áreas de descanso', 'Estacionamiento'],
        reglamento:
          input.reglamento ||
          'Uso obligatorio de calzado de tenis. Cancelación sin recargo hasta 6h antes.',
        horarioApertura: input.horarioApertura || '06:00',
        horarioCierre: input.horarioCierre || '22:00',
        politicaCancelacionHoras: input.politicaCancelacionHoras || 6,
        tarifaResidentePct: input.tarifaResidentePct,
        imagenVariant: input.imagenVariant || 'night-club',
        fotografiaUrl: input.fotografiaUrl || '/assets/photos/privadas/privada_01.webp',
        activa: true,
        adminResponsable: input.adminResponsable || 'Administrador Responsable',
        adminEmail: input.adminEmail || 'admin@sede.pa',
        telefonoWhatsapp: input.telefonoWhatsapp || '+507 6000-0000',
        instruccionesPago:
          input.instruccionesPago ||
          'Enviar comprobante de pago por Yappy o ACH para confirmar la reserva.',
        datosYappy: input.datosYappy || {
          nombreDirectorio: `@${input.nombre.replace(/\s+/g, '').slice(0, 15)}`,
          telefono: input.telefonoWhatsapp || '+507 6000-0000',
        },
        datosBanco: input.datosBanco || {
          banco: 'Banco General',
          tipoCuenta: 'Cuenta Corriente',
          numeroCuenta: '03-00-00-000000-0',
          titular: input.nombre,
          ruc: '1000000-1-2026',
        },
      };

      setState((prev) => ({
        ...prev,
        sedes: [...prev.sedes, newSede],
      }));
      showToast(`Sede "${newSede.nombre}" creada exitosamente`);
    },
    [showToast]
  );

  const updateSede = useCallback(
    (sedeId: string, patch: Partial<Sede>) => {
      setState((prev) => ({
        ...prev,
        sedes: prev.sedes.map((s) => (s.id === sedeId ? { ...s, ...patch } : s)),
      }));
      showToast('Información de la sede actualizada');
    },
    [showToast]
  );

  const deleteSede = useCallback(
    (sedeId: string) => {
      setState((prev) => ({
        ...prev,
        sedes: prev.sedes.filter((s) => s.id !== sedeId),
        canchas: prev.canchas.filter((c) => c.sedeId !== sedeId),
        activeSedeId:
          prev.activeSedeId === sedeId
            ? prev.sedes.find((s) => s.id !== sedeId)?.id || 'sede_tcp'
            : prev.activeSedeId,
      }));
      showToast('Sede eliminada de la demostración');
    },
    [showToast]
  );

  const createCancha = useCallback(
    (input: CanchaInput) => {
      const newId = `c_${Date.now()}`;
      const newCancha: Cancha = {
        id: newId,
        sedeId: input.sedeId,
        nombre: input.nombre.trim(),
        superficie: input.superficie,
        iluminacion: input.iluminacion,
        techada: input.techada,
        precioHora: Math.max(5, Number(input.precioHora) || 20),
        precioNocturno: input.precioNocturno
          ? Math.max(5, Number(input.precioNocturno))
          : undefined,
        capacidadMax: input.capacidadMax || 4,
        estado: 'Disponible',
        fotografiaUrl: input.fotografiaUrl || '/assets/photos/privadas/privada_01.webp',
      };
      setState((prev) => ({
        ...prev,
        canchas: [...prev.canchas, newCancha],
      }));
      showToast(`Cancha "${newCancha.nombre}" agregada (${formatUSD(newCancha.precioHora)}/h)`);
    },
    [showToast]
  );

  const updateCancha = useCallback(
    (canchaId: string, patch: Partial<Cancha>) => {
      setState((prev) => ({
        ...prev,
        canchas: prev.canchas.map((c) => (c.id === canchaId ? { ...c, ...patch } : c)),
      }));
      showToast('Cancha actualizada');
    },
    [showToast]
  );

  const deleteCancha = useCallback(
    (canchaId: string) => {
      setState((prev) => ({
        ...prev,
        canchas: prev.canchas.filter((c) => c.id !== canchaId),
      }));
      showToast('Cancha eliminada');
    },
    [showToast]
  );

  const toggleCourtStatus = useCallback(
    (canchaId: string) => {
      setState((prev) => {
        const cancha = prev.canchas.find((c) => c.id === canchaId);
        if (!cancha) return prev;
        const nextEstado = cancha.estado === 'Disponible' ? 'Bloqueada' : 'Disponible';
        return {
          ...prev,
          canchas: prev.canchas.map((c) =>
            c.id === canchaId
              ? {
                  ...c,
                  estado: nextEstado,
                  motivoBloqueo:
                    nextEstado === 'Bloqueada' ? 'Bloqueo administrativo manual' : undefined,
                }
              : c
          ),
        };
      });
      showToast('Disponibilidad de cancha actualizada');
    },
    [showToast]
  );

  const updateCourtRates = useCallback(
    (
      canchaId: string,
      config: {
        precioHora: number;
        precioNocturno?: number;
        preciosPorDuracion?: Partial<Record<60 | 90 | 120, number>>;
        tarifasPersonalizadas?: TarifaRegla[];
      }
    ): { ok: boolean; error?: string } => {
      const validation = validateCourtRates(config);
      if (!validation.valid) {
        showToast(validation.error || 'Tarifa inválida', 'error');
        return { ok: false, error: validation.error };
      }
      setState((prev) => ({
        ...prev,
        canchas: prev.canchas.map((c) =>
          c.id === canchaId
            ? {
                ...c,
                precioHora: Number(config.precioHora.toFixed(2)),
                precioNocturno:
                  config.precioNocturno !== undefined
                    ? Number(config.precioNocturno.toFixed(2))
                    : undefined,
              }
            : c
        ),
      }));
      showToast('Tarifas de cancha actualizadas');
      return { ok: true };
    },
    [showToast]
  );

  const createMaintenanceIncident = useCallback(
    (input: {
      sedeId: string;
      canchaId: string;
      titulo: string;
      detalle: string;
      prioridad: IncidenciaMantenimiento['prioridad'];
    }) => {
      const newInc: IncidenciaMantenimiento = {
        id: `inc_${Date.now()}`,
        ...input,
        estado: 'Abierta',
        creadaEn: getPanamaTimestamp().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        incidencias: [newInc, ...prev.incidencias],
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: 'Incidencia de mantenimiento',
            detalle: `${input.titulo} (${input.prioridad})`,
            sedeId: input.sedeId,
          },
          ...prev.auditoria,
        ],
      }));
      showToast('Incidencia de mantenimiento registrada');
    },
    [currentUser, showToast]
  );

  const resolveMaintenanceIncident = useCallback(
    (incidenciaId: string) => {
      setState((prev) => ({
        ...prev,
        incidencias: prev.incidencias.map((inc) =>
          inc.id === incidenciaId ? { ...inc, estado: 'Resuelta' } : inc
        ),
      }));
      showToast('Incidencia marcada como resuelta');
    },
    [showToast]
  );

  // =========================================================================
  // JUGADORES (Módulo 02)
  // =========================================================================
  const createJugador = useCallback(
    (input: JugadorInput) => {
      const newId = `u_${Date.now()}`;
      const newUser: Usuario = {
        id: newId,
        nombre: input.nombre.trim(),
        email: input.email.trim(),
        telefono: input.esMenor ? 'Restringido (Tutor)' : input.telefono.trim(),
        rol: 'jugador',
        provincia: input.provincia,
        distrito: input.distrito,
        categoria: input.esMenor ? 'Junior' : input.categoria,
        nivel: input.nivel,
        elo: { Junior: 1500, Amateur: 1500, Profesional: 1500 },
        ganados: 0,
        perdidos: 0,
        asistenciaScore: 100,
        estadoCuenta: 'Activo',
        esMenor: Boolean(input.esMenor),
        tutorNombre: input.esMenor ? input.tutorNombre?.trim() : undefined,
        tutorTelefono: input.esMenor ? input.tutorTelefono?.trim() : undefined,
        favoritosSedes: ['sede_tcp'],
        avatarSeed: input.nombre.slice(0, 4).toLowerCase(),
        pushHabilitado: !input.esMenor,
        recordatoriosFrecuencia: 'semanal',
      };
      setState((prev) => ({
        ...prev,
        usuarios: [...prev.usuarios, newUser],
      }));
      showToast(`Jugador "${newUser.nombre}" registrado`);
    },
    [showToast]
  );

  const updateJugador = useCallback(
    (userId: string, patch: Partial<Usuario>) => {
      setState((prev) => ({
        ...prev,
        usuarios: prev.usuarios.map((u) => (u.id === userId ? { ...u, ...patch } : u)),
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: 'Actualización de expediente de jugador',
            detalle: `Jugador ${userId} actualizado (${patch.estadoCuenta || patch.nivel || 'perfil'})`,
          },
          ...prev.auditoria,
        ],
      }));
      showToast('Expediente de jugador actualizado');
    },
    [currentUser, showToast]
  );

  // =========================================================================
  // CLASES, INSTRUCTORES Y EVALUACIONES (Módulo 08)
  // =========================================================================
  const createInstructorFull = useCallback(
    (input: InstructorInput) => {
      const instId = `inst_${Date.now()}`;
      const newInst: Instructor = {
        id: instId,
        usuarioId: `u_${instId}`,
        nombre: input.nombre.trim(),
        titulo: input.titulo.trim(),
        sedePrincipalId: input.sedePrincipalId,
        sedesAutorizadas:
          input.sedesAutorizadas.length > 0 ? input.sedesAutorizadas : [input.sedePrincipalId],
        especialidades: input.especialidades,
        certificaciones: input.certificaciones,
        tiposClase: ['Grupales', 'Privadas'],
        precioBase: Math.max(10, Number(input.precioBase) || 30),
        rating: 5.0,
        resenasCount: 1,
        disponibleHoy: true,
        proximaSlotTexto: 'Disponible hoy',
        verificado: true,
        avatarSeed: input.nombre.slice(0, 5).toLowerCase(),
        fotografiaUrl: input.fotografiaUrl || '/assets/photos/instructores/instructor_01.webp',
        horariosDisponibles:
          input.horariosDisponibles.length > 0
            ? input.horariosDisponibles
            : ['08:00', '10:00', '16:00', '18:00'],
      };

      setState((prev) => ({
        ...prev,
        instructores: [...prev.instructores, newInst],
      }));
      showToast(`Instructor "${newInst.nombre}" incorporado al equipo`);
    },
    [showToast]
  );

  const updateInstructorProfile = useCallback(
    (instructorId: string, patch: Partial<Instructor>) => {
      setState((prev) => ({
        ...prev,
        instructores: prev.instructores.map((i) =>
          i.id === instructorId ? { ...i, ...patch } : i
        ),
      }));
      showToast('Perfil de instructor actualizado');
    },
    [showToast]
  );

  const createClass = useCallback(
    (input: {
      sedeId: string;
      canchaId: string;
      instructorId: string;
      titulo: string;
      tipo: ClaseProgramada['tipo'];
      fecha: string;
      horaInicio: string;
      duracionMin: 60 | 90;
      precioPorCupo: number;
      cupoMax: number;
    }): { ok: boolean; error?: string } => {
      const avail = isSlotAvailable(
        state,
        input.canchaId,
        input.fecha,
        input.horaInicio,
        input.duracionMin
      );
      if (!avail.available) return { ok: false, error: avail.reason };

      const instAvail = isInstructorAvailable(
        state,
        input.instructorId,
        input.fecha,
        input.horaInicio,
        input.duracionMin
      );
      if (!instAvail.available) return { ok: false, error: instAvail.reason };

      const newCl: ClaseProgramada = {
        id: `cl_${Date.now()}`,
        sedeId: input.sedeId,
        canchaId: input.canchaId,
        instructorId: input.instructorId,
        titulo: input.titulo,
        tipo: input.tipo,
        fecha: input.fecha,
        horaInicio: input.horaInicio,
        duracionMin: input.duracionMin,
        precioPorCupo: input.precioPorCupo,
        cupoMax: input.cupoMax,
        alumnosIds: [],
        asistenciaIds: [],
        pagoConfirmadoIds: [],
        estado: 'Abierta',
      };
      setState((prev) => ({ ...prev, clases: [newCl, ...prev.clases] }));
      showToast('Nueva clase programada con validación cruzada de cancha e instructor');
      return { ok: true };
    },
    [state, showToast]
  );

  const toggleClassAttendance = useCallback((claseId: string, alumnoId: string) => {
    setState((prev) => ({
      ...prev,
      clases: prev.clases.map((c) => {
        if (c.id !== claseId) return c;
        const exists = c.asistenciaIds.includes(alumnoId);
        return {
          ...c,
          asistenciaIds: exists
            ? c.asistenciaIds.filter((id) => id !== alumnoId)
            : [...c.asistenciaIds, alumnoId],
        };
      }),
    }));
  }, []);

  const addStudentEvaluation = useCallback(
    (input: {
      claseId: string;
      instructorId: string;
      alumnoId: string;
      nivelTecnico: number;
      comentarioAutorizado: string;
      compartidoConAlumno: boolean;
    }): { ok: boolean; error?: string } => {
      if (!canViewSportsEvaluations(currentUser.rol)) {
        return { ok: false, error: 'Tu rol no tiene permiso para registrar evaluaciones deportivas.' };
      }
      const clase = state.clases.find((c) => c.id === input.claseId);
      if (!clase || !clase.alumnosIds.includes(input.alumnoId)) {
        return { ok: false, error: 'Solo se pueden evaluar alumnos asignados a la clase.' };
      }
      const newEval: EvaluacionAlumno = {
        id: `eval_${Date.now()}`,
        ...input,
        fecha: getPanamaTimestamp().slice(0, 10),
      };
      setState((prev) => ({
        ...prev,
        evaluaciones: [newEval, ...prev.evaluaciones],
      }));
      showToast('Evaluación autorizada registrada para el alumno');
      return { ok: true };
    },
    [currentUser.rol, state.clases, showToast]
  );

  // =========================================================================
  // PARTIDOS, RESULTADOS, DISPUTAS Y RANKING (Módulos 03 y 04)
  // =========================================================================
  const createPartido = useCallback(
    (input: {
      titulo: string;
      tipo?: PartidoTipo;
      sedeId: string;
      canchaId: string;
      fecha: string;
      horaInicio: string;
      duracionMin: number;
      modalidad: Modality;
      categoria?: RankingCategory;
      nivel: SkillLevel;
      cupoMax: number;
      origenReservaId?: string;
      organizadorNombre: string;
      organizadorTelefono: string;
    }): { ok: boolean; warning?: string } => {
      const newPart: PartidoOrganizado = {
        id: `part_${Date.now()}`,
        titulo: input.titulo,
        tipo: input.tipo || 'Amistoso',
        sedeId: input.sedeId,
        canchaId: input.canchaId,
        fecha: input.fecha,
        horaInicio: input.horaInicio,
        duracionMin: input.duracionMin,
        modalidad: input.modalidad,
        categoria: input.categoria || 'Amateur',
        nivel: input.nivel,
        origenReservaId: input.origenReservaId,
        organizadorId: currentUser.id,
        organizadorNombre: input.organizadorNombre,
        organizadorTelefono: input.organizadorTelefono,
        jugadores: [
          {
            id: currentUser.id,
            nombre: input.organizadorNombre,
            avatarSeed: input.organizadorNombre.slice(0, 4).toLowerCase(),
            telefono: input.organizadorTelefono,
          },
        ],
        cupoMax: input.cupoMax,
        estado: 'Abierto',
        cambioHistorial: [
          {
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            detalle: `Partido ${input.tipo || 'Amistoso'} registrado`,
          },
        ],
      };

      const dup = detectDuplicateMatch(state.partidos, newPart);

      setState((prev) => ({ ...prev, partidos: [newPart, ...prev.partidos] }));
      if (dup) {
        const msg = `Partido creado con alerta: posible duplicado con "${dup.titulo}"`;
        showToast(msg, 'info');
        return { ok: true, warning: msg };
      }
      showToast('Partido registrado en el historial deportivo');
      return { ok: true };
    },
    [currentUser, state.partidos, showToast]
  );

  const joinPartido = useCallback(
    (
      partidoId: string,
      jugador: { id: string; nombre: string; avatarSeed: string; telefono?: string }
    ) => {
      setState((prev) => ({
        ...prev,
        partidos: prev.partidos.map((p) => {
          if (p.id !== partidoId) return p;
          if (p.jugadores.some((j) => j.id === jugador.id)) return p;
          const next = [...p.jugadores, jugador];
          return {
            ...p,
            jugadores: next,
            estado: next.length >= p.cupoMax ? 'Completo' : 'Abierto',
          };
        }),
      }));
      showToast('Jugador agregado al partido');
    },
    [showToast]
  );

  const submitMatchResult = useCallback(
    (input: {
      partidoId: string;
      sets: string;
      ganadorEquipo: 'A' | 'B';
      equipoAIds: string[];
      equipoBIds: string[];
      categoria: RankingCategory;
      duracionMin?: number;
      evidenciaTexto?: string;
      asDraft?: boolean;
    }): { ok: boolean; error?: string } => {
      const part = state.partidos.find((p) => p.id === input.partidoId);
      if (!part) return { ok: false, error: 'Partido no encontrado' };
      if (!input.sets.trim()) return { ok: false, error: 'Ingresa el marcador por sets.' };
      if (input.equipoAIds.length === 0 || input.equipoBIds.length === 0) {
        return { ok: false, error: 'Debes seleccionar participantes en ambos equipos.' };
      }

      const newRes: ResultadoPartido = {
        id: `resul_${Date.now()}`,
        partidoId: part.id,
        sedeId: part.sedeId,
        fecha: part.fecha,
        duracionMin: input.duracionMin, // Solo si fue registrada explícitamente
        tipo: part.tipo,
        modalidad: part.modalidad,
        categoria: input.categoria,
        equipoAIds: input.equipoAIds,
        equipoBIds: input.equipoBIds,
        sets: input.sets.trim(),
        ganadorEquipo: input.ganadorEquipo,
        estado: input.asDraft ? 'Borrador' : 'Pendiente',
        eloProcesado: false,
        confirmadoPorIds: [currentUser.id],
        evidenciaTexto: input.evidenciaTexto,
        creadoPorId: currentUser.id,
        actualizadoEn: getPanamaTimestamp(),
      };

      setState((prev) => ({
        ...prev,
        resultados: [newRes, ...prev.resultados],
        partidos: prev.partidos.map((p) =>
          p.id === part.id
            ? {
                ...p,
                estado: input.asDraft ? p.estado : 'Jugado',
                cambioHistorial: [
                  ...(p.cambioHistorial || []),
                  {
                    fecha: getPanamaTimestamp(),
                    actor: currentUser.nombre,
                    detalle: input.asDraft
                      ? `Borrador guardado (${input.sets}) — no suma puntos`
                      : `Marcador enviado (${input.sets}) pendiente de validación`,
                  },
                ],
              }
            : p
        ),
      }));

      showToast(
        input.asDraft
          ? 'Borrador guardado (un borrador no confirma resultado ni suma puntos)'
          : 'Resultado enviado a cola de validación',
        'info'
      );
      return { ok: true };
    },
    [state.partidos, currentUser, showToast]
  );

  const confirmMatchResult = useCallback(
    (resultadoId: string) => {
      setState((prev) => {
        const target = prev.resultados.find((r) => r.id === resultadoId);
        if (!target) return prev;
        if (target.estado === 'Borrador') return prev; // Un borrador no es resultado confirmado

        const markedConfirmed: ResultadoPartido = {
          ...target,
          estado: 'Confirmado',
          confirmadoPorIds: Array.from(new Set([...target.confirmadoPorIds, currentUser.id])),
          actualizadoEn: getPanamaTimestamp(),
        };

        const step = applyConfirmedCompetitiveResult(
          prev.usuarios,
          markedConfirmed,
          prev.politicas.puntosVictoriaBase
        );

        return {
          ...prev,
          usuarios: step.usuarios,
          resultados: prev.resultados.map((r) => (r.id === resultadoId ? step.resultado : r)),
          partidos: prev.partidos.map((p) =>
            p.id === target.partidoId ? { ...p, estado: 'Jugado' } : p
          ),
          auditoria: [
            {
              id: `aud_${Date.now()}`,
              fecha: getPanamaTimestamp(),
              actor: currentUser.nombre,
              rol: currentUser.rol,
              accion: 'Resultado confirmado',
              detalle: `${target.tipo} (${target.sets}) · ${step.applied ? `Ranking interno actualizado una sola vez (+${step.resultado.eloDeltaAplicado} pts)` : 'Sin afectación de ranking interno'}`,
              sedeId: target.sedeId,
            },
            ...prev.auditoria,
          ],
        };
      });
      showToast('Resultado confirmado en historial y ranking autorizado (sin duplicar puntos).');
    },
    [currentUser, showToast]
  );

  const disputeMatchResult = useCallback(
    (resultadoId: string, motivo: string) => {
      setState((prev) => {
        const target = prev.resultados.find((r) => r.id === resultadoId);
        if (!target) return prev;
        return {
          ...prev,
          resultados: prev.resultados.map((r) =>
            r.id === resultadoId
              ? {
                  ...r,
                  estado: 'Disputado',
                  motivoDisputa: motivo,
                  actualizadoEn: getPanamaTimestamp(),
                }
              : r
          ),
          notificaciones: [
            {
              id: `not_disp_${Date.now()}`,
              usuarioId: 'ALL',
              sedeId: target.sedeId,
              titulo: `Disputa registrada · Resultado ${target.sets}`,
              mensaje: `Motivo: ${motivo}. Requiere revisión en Resultados y Ranking.`,
              categoria: 'Disputa',
              prioridad: 'Alta',
              estadoAtencion: 'Pendiente',
              moduloDestino: 'resultados_ranking',
              entidadId: target.id,
              leida: false,
              fechaTexto: 'Ahora',
            },
            ...prev.notificaciones,
          ],
        };
      });
      showToast('Disputa abierta y enviada a cola de resolución', 'info');
    },
    [showToast]
  );

  const resolveDisputeResult = useCallback(
    (
      resultadoId: string,
      resolucionMotivo: string,
      nuevoGanador?: 'A' | 'B',
      nuevoSets?: string,
      anular = false
    ) => {
      setState((prev) => {
        const target = prev.resultados.find((r) => r.id === resultadoId);
        if (!target) return prev;

        const updatedRes: ResultadoPartido = {
          ...target,
          sets: nuevoSets?.trim() || target.sets,
          ganadorEquipo: nuevoGanador || target.ganadorEquipo,
          estado: anular ? 'Anulado' : 'Confirmado',
          resolucionMotivo,
          actualizadoEn: getPanamaTimestamp(),
        };

        const rawResults = prev.resultados.map((r) => (r.id === resultadoId ? updatedRes : r));

        // Si ya había puntuado antes o fue corregido/anulado, recalculamos todo consistentemente
        const recalculated = target.eloProcesado || anular
          ? recalculateAllRankings(
              prev.usuarios,
              rawResults,
              1500,
              prev.politicas.puntosVictoriaBase
            )
          : (() => {
              const step = applyConfirmedCompetitiveResult(
                prev.usuarios,
                updatedRes,
                prev.politicas.puntosVictoriaBase
              );
              return {
                usuarios: step.usuarios,
                resultados: rawResults.map((r) => (r.id === resultadoId ? step.resultado : r)),
              };
            })();

        return {
          ...prev,
          usuarios: recalculated.usuarios,
          resultados: recalculated.resultados,
          auditoria: [
            {
              id: `aud_${Date.now()}`,
              fecha: getPanamaTimestamp(),
              actor: currentUser.nombre,
              rol: currentUser.rol,
              accion: anular ? 'Disputa resuelta (Resultado anulado)' : 'Disputa resuelta y confirmada',
              detalle: `Motivo: ${resolucionMotivo}. Marcador final: ${updatedRes.sets}`,
              sedeId: target.sedeId,
            },
            ...prev.auditoria,
          ],
        };
      });
      showToast(
        anular
          ? 'Disputa resuelta: resultado anulado y clasificación recalculada'
          : 'Disputa resuelta: marcador confirmado y ranking actualizado una sola vez'
      );
    },
    [currentUser, showToast]
  );

  const recalculateRankingsAudited = useCallback(
    (motivo: string) => {
      setState((prev) => {
        const recalculated = recalculateAllRankings(
          prev.usuarios,
          prev.resultados,
          1500,
          prev.politicas.puntosVictoriaBase
        );
        return {
          ...prev,
          usuarios: recalculated.usuarios,
          resultados: recalculated.resultados,
          auditoria: [
            {
              id: `aud_${Date.now()}`,
              fecha: getPanamaTimestamp(),
              actor: currentUser.nombre,
              rol: currentUser.rol,
              accion: 'Recálculo auditado de ranking interno',
              detalle: `Motivo: ${motivo}`,
            },
            ...prev.auditoria,
          ],
        };
      });
      showToast('Ranking interno recalculado desde resultados competitivos confirmados');
    },
    [currentUser, showToast]
  );

  // =========================================================================
  // COMUNIDAD, CONVOCATORIAS, PLANIFICACIÓN Y MODERACIÓN (Módulo 05)
  // =========================================================================
  const joinConvocatoria = useCallback(
    (convocatoriaId: string, userId: string): { ok: boolean; error?: string } => {
      const conv = state.convocatorias.find((c) => c.id === convocatoriaId);
      const user = state.usuarios.find((u) => u.id === userId);
      if (!conv || !user) return { ok: false, error: 'Convocatoria o jugador no encontrado.' };
      if (user.esMenor && !conv.permiteMenores) {
        const msg = 'Convocatoria restringida: jugador menor requiere autorización de tutor y modalidad Junior habilitada.';
        showToast(msg, 'error');
        return { ok: false, error: msg };
      }
      if (conv.participantesIds.includes(userId)) {
        return { ok: false, error: 'El jugador ya está inscrito en esta convocatoria.' };
      }

      setState((prev) => ({
        ...prev,
        convocatorias: prev.convocatorias.map((c) => {
          if (c.id !== convocatoriaId) return c;
          if (c.participantesIds.length >= c.cupoMax || c.estado === 'Cupo cerrado') {
            if (c.listaEsperaCupoIds.includes(userId)) return c;
            return { ...c, listaEsperaCupoIds: [...c.listaEsperaCupoIds, userId] };
          }
          const nextParticipants = [...c.participantesIds, userId];
          return {
            ...c,
            participantesIds: nextParticipants,
            estado: nextParticipants.length >= c.cupoMax ? 'Cupo cerrado' : 'Abierta',
          };
        }),
      }));
      showToast(
        conv.participantesIds.length >= conv.cupoMax
          ? 'Cupo completo: agregado a lista de espera de convocatoria'
          : 'Jugador agregado a convocatoria con reserva'
      );
      return { ok: true };
    },
    [state.convocatorias, state.usuarios, showToast]
  );

  const closeConvocatoriaWithoutCancellingBooking = useCallback(
    (convocatoriaId: string, cancelarConvocatoria = false) => {
      setState((prev) => ({
        ...prev,
        convocatorias: prev.convocatorias.map((c) =>
          c.id === convocatoriaId
            ? { ...c, estado: cancelarConvocatoria ? 'Cancelada' : 'Cupo cerrado' }
            : c
        ),
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: cancelarConvocatoria
              ? 'Convocatoria cancelada (sin cancelar reserva)'
              : 'Cupo de convocatoria cerrado',
            detalle: `Convocatoria ${convocatoriaId} actualizada; la reserva de cancha permanece intacta`,
          },
          ...prev.auditoria,
        ],
      }));
      showToast(
        cancelarConvocatoria
          ? 'Convocatoria cancelada (la reserva de cancha NO se cancela automáticamente)'
          : 'Cupo de convocatoria cerrado',
        'info'
      );
    },
    [currentUser, showToast]
  );

  const votePlanificacionOption = useCallback(
    (planificacionId: string, optionId: string, userId: string) => {
      setState((prev) => ({
        ...prev,
        planificaciones: prev.planificaciones.map((p) => {
          if (p.id !== planificacionId) return p;
          const nextOps = p.opcionesPropuestas.map((op) => {
            if (op.id !== optionId) return op;
            const exists = op.votosUserIds.includes(userId);
            return {
              ...op,
              votosUserIds: exists
                ? op.votosUserIds.filter((id) => id !== userId)
                : [...op.votosUserIds, userId],
            };
          });
          const maxVotes = Math.max(...nextOps.map((o) => o.votosUserIds.length), 0);
          return {
            ...p,
            opcionesPropuestas: nextOps,
            miembrosInteresadosIds: Array.from(new Set([...p.miembrosInteresadosIds, userId])),
            estado:
              p.estado === 'Convertida a reserva'
                ? 'Convertida a reserva'
                : maxVotes >= p.quorumRequerido
                  ? 'Quórum alcanzado'
                  : 'Planificando',
          };
        }),
      }));
      showToast('Voto registrado en grupo de planificación (sin bloqueo ni cobro de cancha)');
    },
    [showToast]
  );

  const convertPlanificacionToBooking = useCallback(
    (
      planificacionId: string,
      optionId: string
    ): { ok: boolean; reserva?: Reserva; error?: string } => {
      const plan = state.planificaciones.find((p) => p.id === planificacionId);
      if (!plan) return { ok: false, error: 'Planificación no encontrada' };
      const option = plan.opcionesPropuestas.find((o) => o.id === optionId);
      if (!option) return { ok: false, error: 'Opción horaria no encontrada' };

      const targetCanchaId =
        option.canchaSugeridaId ||
        state.canchas.find((c) => c.sedeId === plan.sedePreferidaId)?.id ||
        '';

      const avail = isSlotAvailable(
        state,
        targetCanchaId,
        option.fecha,
        option.horaInicio,
        90
      );
      if (!avail.available) {
        const err = `No se puede reservar: ${avail.reason || 'horario ocupado'}.`;
        showToast(err, 'error');
        return { ok: false, error: err };
      }

      const res = createReservation({
        sedeId: plan.sedePreferidaId,
        canchaId: targetCanchaId,
        fecha: option.fecha,
        horaInicio: option.horaInicio,
        duracionMin: 90,
        modalidad: plan.modalidad,
        participantes: [plan.creadorNombre],
        metodoPago: 'Yappy',
        tipoOrigen: 'Jugador',
        usuarioIdOverride: plan.creadorId,
        marcarComoPendienteValidacion: true,
        notas: `Convertida desde planificación grupal "${plan.titulo}" tras alcanzar quórum.`,
      });

      if (!res.ok || !res.reserva) {
        showToast(res.error || 'Error al generar reserva', 'error');
        return { ok: false, error: res.error };
      }

      setState((prev) => ({
        ...prev,
        planificaciones: prev.planificaciones.map((p) =>
          p.id === planificacionId
            ? { ...p, estado: 'Convertida a reserva', reservaConvertidaId: res.reserva?.id }
            : p
        ),
      }));

      showToast(`Disponibilidad verificada y reserva ${res.reserva.codigo} generada`);
      return { ok: true, reserva: res.reserva };
    },
    [state, createReservation, showToast]
  );

  const createModerationReport = useCallback(
    (input: {
      sedeId: string;
      origen: ReporteModeracion['origen'];
      referenciaId: string;
      usuarioReportadoId?: string;
      motivo: string;
      detalleAutorizado: string;
      involucraMenor?: boolean;
    }) => {
      const newRep: ReporteModeracion = {
        id: `mod_${Date.now()}`,
        sedeId: input.sedeId,
        origen: input.origen,
        referenciaId: input.referenciaId,
        reportadoPorId: currentUser.id,
        usuarioReportadoId: input.usuarioReportadoId,
        motivo: input.motivo,
        detalleAutorizado: input.detalleAutorizado,
        involucraMenor: input.involucraMenor,
        estado: 'Abierto',
        creadoEn: getPanamaTimestamp(),
      };
      setState((prev) => ({
        ...prev,
        reportesModeracion: [newRep, ...prev.reportesModeracion],
        notificaciones: [
          {
            id: `not_mod_${Date.now()}`,
            usuarioId: 'ALL',
            sedeId: input.sedeId,
            titulo: `Nuevo reporte de moderación (${input.origen})`,
            mensaje: input.motivo,
            categoria: 'Moderación',
            prioridad: input.involucraMenor ? 'Alta' : 'Media',
            estadoAtencion: 'Pendiente',
            moduloDestino: 'comunidad',
            entidadId: newRep.id,
            leida: false,
            fechaTexto: 'Ahora',
          },
          ...prev.notificaciones,
        ],
      }));
      showToast('Incidencia reportada al módulo de moderación y atención');
    },
    [currentUser.id, showToast]
  );

  const resolveModerationReport = useCallback(
    (reporteId: string, estado: 'Resuelto' | 'Desestimado', accionTomada: string) => {
      setState((prev) => ({
        ...prev,
        reportesModeracion: prev.reportesModeracion.map((r) =>
          r.id === reporteId ? { ...r, estado, accionTomada } : r
        ),
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: `Moderación: ${estado}`,
            detalle: `Reporte ${reporteId}: ${accionTomada}`,
          },
          ...prev.auditoria,
        ],
      }));
      showToast(`Reporte de moderación marcado como ${estado}`);
    },
    [currentUser, showToast]
  );

  // =========================================================================
  // LOGROS BÁSICOS (Módulo 09)
  // =========================================================================
  const updateLogroConfig = useCallback(
    (logroId: string, patch: Partial<LogroConfig>) => {
      setState((prev) => ({
        ...prev,
        logros: prev.logros.map((l) => (l.id === logroId ? { ...l, ...patch } : l)),
      }));
      showToast('Criterio de logro actualizado (aplica sobre resultados válidos confirmados)');
    },
    [showToast]
  );

  const resolveLogroIncidencia = useCallback(
    (incidenciaId: string, estado: 'Resuelta' | 'Rechazada', nota: string) => {
      setState((prev) => ({
        ...prev,
        logrosIncidencias: prev.logrosIncidencias.map((li) =>
          li.id === incidenciaId ? { ...li, estado, resolucionNota: nota } : li
        ),
      }));
      showToast(`Incidencia de logro ${estado.toLowerCase()}`);
    },
    [showToast]
  );

  // =========================================================================
  // AFILIACIONES, POLÍTICAS Y PERMISOS (Módulo 12)
  // =========================================================================
  const updateAfiliacion = useCallback((id: string, patch: Partial<AfiliacionClub>) => {
    setState((prev) => ({
      ...prev,
      afiliaciones: prev.afiliaciones.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }, []);

  const updatePoliticasClub = useCallback(
    (patch: Partial<PoliticaClub>, motivo: string) => {
      setState((prev) => ({
        ...prev,
        politicas: { ...prev.politicas, ...patch },
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: 'Actualización de políticas y reglas',
            detalle: motivo || 'Parámetros administrativos actualizados hacia adelante',
          },
          ...prev.auditoria,
        ],
      }));
      showToast('Políticas actualizadas hacia adelante con registro en auditoría');
    },
    [currentUser, showToast]
  );

  const assignUserSedeRole = useCallback(
    (userId: string, rol: Role, sedes: string[]) => {
      setState((prev) => ({
        ...prev,
        usuarios: prev.usuarios.map((u) =>
          u.id === userId ? { ...u, rol, autorizadoSedes: sedes } : u
        ),
        auditoria: [
          {
            id: `aud_${Date.now()}`,
            fecha: getPanamaTimestamp(),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: 'Cambio de rol / sede autorizada',
            detalle: `Usuario ${userId} asignado a rol "${rol}" en sedes: ${sedes.join(', ')}`,
          },
          ...prev.auditoria,
        ],
      }));
      showToast('Permisos de administrador por sede actualizados');
    },
    [currentUser, showToast]
  );

  // =========================================================================
  // NOTIFICACIONES Y COLA DE ATENCIÓN (Módulo 10)
  // =========================================================================
  const sendAdminNotification = useCallback(
    (
      titulo: string,
      mensaje: string,
      categoria: Notificacion['categoria'] = 'Sistema',
      prioridad: Notificacion['prioridad'] = 'Media',
      sedeId?: string
    ) => {
      setState((prev) => ({
        ...prev,
        notificaciones: [
          {
            id: `not_${Date.now()}`,
            usuarioId: 'ALL',
            sedeId: sedeId || prev.activeSedeId,
            titulo,
            mensaje: `${mensaje} (Aviso interno demo — sin envío push/WhatsApp/email real)`,
            categoria,
            prioridad,
            estadoAtencion: 'Pendiente',
            leida: false,
            fechaTexto: 'Ahora',
          },
          ...prev.notificaciones,
        ],
      }));
      showToast('Aviso interno emitido en bandeja del club (demo)');
    },
    [showToast]
  );

  const updateAttentionTicket = useCallback(
    (
      notifId: string,
      patch: Partial<Pick<Notificacion, 'estadoAtencion' | 'asignadoA' | 'leida'>>
    ) => {
      setState((prev) => ({
        ...prev,
        notificaciones: prev.notificaciones.map((n) =>
          n.id === notifId ? { ...n, ...patch } : n
        ),
      }));
    },
    []
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notificaciones: prev.notificaciones.map((n) => ({ ...n, leida: true })),
    }));
  }, []);

  const value: AppContextValue = {
    state,
    currentUser,
    activeSede,
    toast,
    pendingReceiptsCount,
    pendingResultsCount,
    pendingWaitlistCount,
    pendingAttentionCount,
    hasPermission,
    canSeeSportsNotes,
    showToast,
    loginDemo,
    logout,
    switchRole,
    switchSede,
    resetDemoData,
    approvePayment,
    rejectPayment,
    registerRefund,
    createReservation,
    updateReservation,
    toggleReservationCheckIn,
    cancelReservation,
    rescheduleReservation,
    blockCourtSlot,
    releaseCourtBlock,
    addWaitlistEntry,
    notifyWaitlistForFreedSlot,
    claimWaitlistSlot,
    expireWaitlistEntry,
    createSede,
    updateSede,
    deleteSede,
    createCancha,
    updateCancha,
    deleteCancha,
    toggleCourtStatus,
    updateCourtRates,
    createMaintenanceIncident,
    resolveMaintenanceIncident,
    createJugador,
    updateJugador,
    createInstructorFull,
    updateInstructorProfile,
    createClass,
    toggleClassAttendance,
    addStudentEvaluation,
    createPartido,
    joinPartido,
    submitMatchResult,
    confirmMatchResult,
    disputeMatchResult,
    resolveDisputeResult,
    recalculateRankingsAudited,
    joinConvocatoria,
    closeConvocatoriaWithoutCancellingBooking,
    votePlanificacionOption,
    convertPlanificacionToBooking,
    createModerationReport,
    resolveModerationReport,
    updateLogroConfig,
    resolveLogroIncidencia,
    updateAfiliacion,
    updatePoliticasClub,
    assignUserSedeRole,
    sendAdminNotification,
    updateAttentionTicket,
    markAllNotificationsRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
