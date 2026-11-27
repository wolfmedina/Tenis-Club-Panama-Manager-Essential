import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createInitialState } from '../data/seedData';
import type {
  AdminSubRole,
  AfiliacionClub,
  AppState,
  Cancha,
  CanchaInput,
  ClaseProgramada,
  Instructor,
  InstructorInput,
  JugadorInput,
  Modality,
  PartidoOrganizado,
  PaymentMethod,
  Reserva,
  ReservaEstado,
  Role,
  Sede,
  SedeInput,
  SkillLevel,
  TarifaRegla,
  Usuario,
} from '../types/tennis';
import {
  calculateBookingTotals,
  formatHour12,
  isInstructorAvailable,
  isSlotAvailable,
  validateCourtRates,
} from '../utils/tennisLogic';

const STORAGE_KEY = 'tenis_club_panama_essential_2k_v1';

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
  tipoOrigen?: 'Jugador' | 'Manual Admin' | 'Clase';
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
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  loginDemo: (emailOrRole: string | Role) => void;
  logout: () => void;
  switchRole: (rol: Role, adminSubRol?: AdminSubRole, targetSedeId?: string) => void;
  switchSede: (sedeId: string) => void;
  resetDemoData: () => void;

  // Essential 2K: Payment Validation (Requirement 7)
  approvePayment: (reservaId: string) => void;
  rejectPayment: (reservaId: string, motivo: string) => void;

  // Bookings & Calendar (Requirement 6)
  createReservation: (input: CreateBookingInput) => { ok: boolean; reserva?: Reserva; error?: string };
  updateReservation: (reservaId: string, patch: Partial<Reserva>) => void;
  cancelReservation: (reservaId: string, byAdmin?: boolean) => void;
  rescheduleReservation: (reservaId: string, nuevaFecha: string, nuevaHora: string, nuevaCanchaId?: string) => { ok: boolean; error?: string };
  blockCourtSlot: (input: { sedeId: string; canchaId: string; fecha: string; horaInicio: string; duracionMin: number; motivo: 'Mantenimiento' | 'Lluvia' | 'Torneo / Institucional' | 'Bloqueo Administrativo' }) => void;
  releaseCourtBlock: (bloqueoId: string) => void;

  // Facilities & Courts (Requirements 4 & 5)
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

  // Players
  createJugador: (input: JugadorInput) => void;
  updateJugador: (userId: string, patch: Partial<Usuario>) => void;

  // Classes & Instructors (Requirement 9)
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

  // Matches (Requirement 10)
  createPartido: (input: {
    titulo: string;
    sedeId: string;
    canchaId: string;
    fecha: string;
    horaInicio: string;
    duracionMin: number;
    modalidad: Modality;
    nivel: SkillLevel;
    cupoMax: number;
    organizadorNombre: string;
    organizadorTelefono: string;
  }) => void;
  joinPartido: (partidoId: string, jugador: { id: string; nombre: string; avatarSeed: string; telefono?: string }) => void;

  // Affiliations (Requirement 8)
  updateAfiliacion: (id: string, patch: Partial<AfiliacionClub>) => void;

  // System & Notifications
  sendAdminNotification: (titulo: string, mensaje: string, categoria?: Notificacion['categoria']) => void;
  markAllNotificationsRead: () => void;
}

interface Notificacion {
  id: string;
  usuarioId: string;
  titulo: string;
  mensaje: string;
  categoria: 'Reserva' | 'Pago' | 'Clase' | 'Partido' | 'Sistema';
  leida: boolean;
  fechaTexto: string;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadPersistedState(): AppState {
  const initial = createInitialState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      if (
        parsed &&
        Array.isArray(parsed.sedes) &&
        parsed.sedes.length === 3 &&
        Array.isArray(parsed.canchas) &&
        Array.isArray(parsed.reservas)
      ) {
        return parsed;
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
    // If current user is a sede admin with restricted authorized sedes, respect it
    if (currentUser.rol === 'admin' && currentUser.autorizadoSedes && currentUser.autorizadoSedes.length > 0) {
      const authId = currentUser.autorizadoSedes[0];
      return state.sedes.find((s) => s.id === authId) || state.sedes[0];
    }
    return state.sedes.find((s) => s.id === state.activeSedeId) || state.sedes[0];
  }, [state.sedes, state.activeSedeId, currentUser]);

  const pendingReceiptsCount = useMemo(() => {
    const relevant =
      currentUser.rol === 'admin' && currentUser.autorizadoSedes && currentUser.autorizadoSedes.length > 0
        ? state.reservas.filter((r) => currentUser.autorizadoSedes?.includes(r.sedeId))
        : state.activeSedeId === 'ALL'
          ? state.reservas
          : state.reservas.filter((r) => r.sedeId === state.activeSedeId);

    return relevant.filter(
      (r) => r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente'
    ).length;
  }, [state.reservas, state.activeSedeId, currentUser]);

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
    (rol: Role, adminSubRol?: AdminSubRole, targetSedeId?: string) => {
      setState((prev) => {
        let match = prev.usuarios.find((u) => u.rol === rol);
        if (rol === 'admin') {
          match = prev.usuarios.find((u) => u.id === 'u_admin_sede') || match;
        } else if (rol === 'superadmin') {
          match = prev.usuarios.find((u) => u.id === 'u_admin_general') || match;
        }
        if (!match) return prev;

        const nextActiveSede =
          targetSedeId ||
          (rol === 'admin' ? 'sede_tcp' : prev.activeSedeId);

        return {
          ...prev,
          currentUserId: match.id,
          activeSedeId: nextActiveSede,
          isAuthenticated: true,
        };
      });

      const label =
        rol === 'superadmin'
          ? 'Administrador General (Todas las sedes)'
          : rol === 'admin'
            ? 'Administrador de Sede (Tenis Club Panamá)'
            : 'Perfil Jugador';
      showToast(`Perfil activo: ${label}`, 'info');
    },
    [showToast]
  );

  const switchSede = useCallback((sedeId: string) => {
    setState((prev) => ({ ...prev, activeSedeId: sedeId }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createInitialState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    showToast('Datos de demostración Essential 2K reiniciados exitosamente', 'info');
  }, [showToast]);

  // =========================================================================
  // ESSENTIAL 2K: VALIDACIÓN MANUAL DE PAGOS (Requirement 7)
  // =========================================================================
  const approvePayment = useCallback(
    (reservaId: string) => {
      setState((prev) => {
        const target = prev.reservas.find((r) => r.id === reservaId);
        if (!target) return prev;

        const cancha = prev.canchas.find((c) => c.id === target.canchaId);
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
          fecha: new Date().toISOString().replace('T', ' ').slice(0, 16),
          actor: currentUser.nombre,
          rol: currentUser.rol,
          accion: 'Aprobación de Pago',
          detalle: `Comprobante de ${target.codigo} aprobado (${target.metodoPago} B/. ${target.totalPagado.toFixed(2)})`,
          sedeId: target.sedeId,
        };

        const newNotif = {
          id: `not_${Date.now()}`,
          usuarioId: target.usuarioId,
          titulo: `Pago Aprobado · Reserva ${target.codigo}`,
          mensaje: `Tu pago de B/. ${target.totalPagado.toFixed(2)} por ${target.metodoPago} fue validado. Tu cancha en ${sede?.nombre || 'la sede'} está 100% confirmada.`,
          categoria: 'Pago' as const,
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

      showToast(`Pago aprobado. La reserva quedó CONFIRMADA.`, 'success');
    },
    [currentUser, showToast]
  );

  const rejectPayment = useCallback(
    (reservaId: string, motivo: string) => {
      setState((prev) => {
        const target = prev.reservas.find((r) => r.id === reservaId);
        if (!target) return prev;

        const cancha = prev.canchas.find((c) => c.id === target.canchaId);

        // Al rechazar, actualizamos estado como 'Rechazada', registramos el motivo y LIBERAMOS EL HORARIO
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

        const newAudit = {
          id: `aud_${Date.now()}`,
          fecha: new Date().toISOString().replace('T', ' ').slice(0, 16),
          actor: currentUser.nombre,
          rol: currentUser.rol,
          accion: 'Rechazo de Comprobante',
          detalle: `Reserva ${target.codigo} rechazada: "${motivo}". Horario liberado en ${cancha?.nombre || 'cancha'}.`,
          sedeId: target.sedeId,
        };

        const newNotif = {
          id: `not_${Date.now()}`,
          usuarioId: target.usuarioId,
          titulo: `Comprobante rechazado · ${target.codigo}`,
          mensaje: `Tu comprobante de pago fue rechazado. Motivo: ${motivo}. El horario fue liberado.`,
          categoria: 'Pago' as const,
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

      showToast(`Pago rechazado. El horario de la cancha fue LIBERADO.`, 'info');
    },
    [currentUser, showToast]
  );

  // =========================================================================
  // RESERVAS Y CALENDARIO (Requirement 6)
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
        0, // Sin comisión
        false,
        input.fecha
      );
      if (!totals.tarifaValida || totals.totalPagado <= 0) {
        return {
          ok: false,
          error: 'Esta cancha requiere una tarifa válida mayor a B/. 0.00.',
        };
      }

      const userId = input.usuarioIdOverride || state.currentUserId;
      const code = `TCP-${Math.floor(2400 + Math.random() * 7000)}`;

      // Determinamos el estado inicial según método y origen
      const isManualInstantConfirm =
        input.tipoOrigen === 'Manual Admin' &&
        (input.metodoPago === 'Efectivo en Recepción' || !input.marcarComoPendienteValidacion);

      const estadoInicial: ReservaEstado = isManualInstantConfirm
        ? 'Confirmada'
        : 'Pendiente de validación';

      const pagoEstadoInicial = isManualInstantConfirm ? 'Aprobado' : 'Pendiente';
      const ref = input.referenciaPago || (input.metodoPago === 'Yappy' ? `#YAP-${Math.floor(10000 + Math.random() * 89999)}` : `#ACH-${Math.floor(100000 + Math.random() * 899999)}`);

      const newRes: Reserva = {
        id: `res_${Date.now()}`,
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
        asistenciaValidada: isManualInstantConfirm,
        precioCancha: totals.precioCancha,
        cargoServicio: 0,
        totalPagado: totals.totalPagado,
        metodoPago: input.metodoPago,
        pagoEstado: pagoEstadoInicial,
        referenciaPago: ref,
        creadaEn: new Date().toISOString(),
        tipoOrigen: input.tipoOrigen || 'Manual Admin',
        notas: input.notas || (estadoInicial === 'Pendiente de validación' ? 'Comprobante recibido, pendiente de aprobación.' : 'Reserva confirmada en mostrador.'),
        comprobante:
          estadoInicial === 'Pendiente de validación'
            ? {
                id: `comp_${Date.now()}`,
                reservaId: `res_${Date.now()}`,
                referencia: ref,
                bancoOEntidad: input.metodoPago === 'Yappy' ? 'Yappy Comercial' : 'Transferencia ACH',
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
            fecha: new Date().toISOString().replace('T', ' ').slice(0, 16),
            actor: currentUser.nombre,
            rol: currentUser.rol,
            accion: isManualInstantConfirm ? 'Reserva confirmada' : 'Reserva registrada (pendiente validación)',
            detalle: `${code} · ${cancha.nombre} (${input.metodoPago} B/. ${totals.totalPagado.toFixed(2)})`,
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

  const cancelReservation = useCallback(
    (reservaId: string, byAdmin = false) => {
      setState((prev) => {
        const target = prev.reservas.find((r) => r.id === reservaId);
        if (!target) return prev;

        return {
          ...prev,
          reservas: prev.reservas.map((r) =>
            r.id === reservaId
              ? {
                  ...r,
                  estado: 'Cancelada' as ReservaEstado,
                  notas: byAdmin ? 'Cancelada por administración.' : 'Cancelada según política.',
                }
              : r
          ),
          auditoria: [
            {
              id: `aud_${Date.now()}`,
              fecha: new Date().toISOString().replace('T', ' ').slice(0, 16),
              actor: currentUser.nombre,
              rol: currentUser.rol,
              accion: 'Cancelación de reserva',
              detalle: `Reserva ${target.codigo} cancelada; turno liberado`,
              sedeId: target.sedeId,
            },
            ...prev.auditoria,
          ],
        };
      });
      showToast('Reserva cancelada y horario liberado');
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
            fecha: new Date().toISOString().replace('T', ' ').slice(0, 16),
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
      }));
      showToast(`Horario bloqueado (${input.motivo})`);
    },
    [currentUser.id, showToast]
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
  // SEDES E INSTALACIONES (Requirement 4)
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

  // =========================================================================
  // CANCHAS (Requirement 5)
  // =========================================================================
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
      showToast(`Cancha "${newCancha.nombre}" agregada (B/. ${newCancha.precioHora}/h)`);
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
                  motivoBloqueo: nextEstado === 'Bloqueada' ? 'Bloqueo administrativo manual' : undefined,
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

  // =========================================================================
  // JUGADORES
  // =========================================================================
  const createJugador = useCallback(
    (input: JugadorInput) => {
      const newId = `u_${Date.now()}`;
      const newUser: Usuario = {
        id: newId,
        nombre: input.nombre.trim(),
        email: input.email.trim(),
        telefono: input.telefono.trim(),
        rol: 'jugador',
        provincia: input.provincia,
        distrito: input.distrito,
        categoria: input.categoria,
        nivel: input.nivel,
        elo: { Junior: 1500, Amateur: 1500, Profesional: 1500 },
        ganados: 0,
        perdidos: 0,
        asistenciaScore: 100,
        favoritosSedes: ['sede_tcp'],
        avatarSeed: input.nombre.slice(0, 4).toLowerCase(),
        pushHabilitado: true,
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
      }));
      showToast('Perfil de jugador actualizado');
    },
    [showToast]
  );

  // =========================================================================
  // CLASES E INSTRUCTORES (Requirement 9)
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
      const avail = isSlotAvailable(state, input.canchaId, input.fecha, input.horaInicio, input.duracionMin);
      if (!avail.available) return { ok: false, error: avail.reason };

      const instAvail = isInstructorAvailable(state, input.instructorId, input.fecha, input.horaInicio, input.duracionMin);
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
        estado: 'Abierta',
      };
      setState((prev) => ({ ...prev, clases: [newCl, ...prev.clases] }));
      showToast('Nueva clase programada en la agenda del club');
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

  // =========================================================================
  // PARTIDOS E INVITACIONES (Requirement 10)
  // =========================================================================
  const createPartido = useCallback(
    (input: {
      titulo: string;
      sedeId: string;
      canchaId: string;
      fecha: string;
      horaInicio: string;
      duracionMin: number;
      modalidad: Modality;
      nivel: SkillLevel;
      cupoMax: number;
      organizadorNombre: string;
      organizadorTelefono: string;
    }) => {
      const newPart: PartidoOrganizado = {
        id: `part_${Date.now()}`,
        ...input,
        jugadores: [
          {
            id: currentUser.id,
            nombre: input.organizadorNombre,
            avatarSeed: input.organizadorNombre.slice(0, 4).toLowerCase(),
            telefono: input.organizadorTelefono,
          },
        ],
        estado: 'Abierto',
      };
      setState((prev) => ({ ...prev, partidos: [newPart, ...prev.partidos] }));
      showToast('Partido abierto publicado en la comunidad');
    },
    [currentUser.id, showToast]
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
      showToast('¡Te has unido al partido con éxito!');
    },
    [showToast]
  );

  // =========================================================================
  // AFILIACIONES (Requirement 8)
  // =========================================================================
  const updateAfiliacion = useCallback((id: string, patch: Partial<AfiliacionClub>) => {
    setState((prev) => ({
      ...prev,
      afiliaciones: prev.afiliaciones.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  }, []);

  // =========================================================================
  // NOTIFICACIONES
  // =========================================================================
  const sendAdminNotification = useCallback(
    (titulo: string, mensaje: string, categoria: Notificacion['categoria'] = 'Sistema') => {
      setState((prev) => ({
        ...prev,
        notificaciones: [
          {
            id: `not_${Date.now()}`,
            usuarioId: 'ALL',
            titulo,
            mensaje,
            categoria,
            leida: false,
            fechaTexto: 'Ahora',
          },
          ...prev.notificaciones,
        ],
      }));
      showToast('Aviso emitido');
    },
    [showToast]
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
    showToast,
    loginDemo,
    logout,
    switchRole,
    switchSede,
    resetDemoData,
    approvePayment,
    rejectPayment,
    createReservation,
    updateReservation,
    cancelReservation,
    rescheduleReservation,
    blockCourtSlot,
    releaseCourtBlock,
    createSede,
    updateSede,
    deleteSede,
    createCancha,
    updateCancha,
    deleteCancha,
    toggleCourtStatus,
    updateCourtRates,
    createJugador,
    updateJugador,
    createInstructorFull,
    updateInstructorProfile,
    createClass,
    toggleClassAttendance,
    createPartido,
    joinPartido,
    updateAfiliacion,
    sendAdminNotification,
    markAllNotificationsRead,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
