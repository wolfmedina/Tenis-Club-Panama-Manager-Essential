export type Role =
  | 'superadmin'
  | 'admin'
  | 'recepcion'
  | 'finanzas'
  | 'mantenimiento'
  | 'instructor'
  | 'jugador';

export type AdminSubRole =
  | 'general'
  | 'sede'
  | 'recepcion'
  | 'finanzas'
  | 'mantenimiento'
  | 'propietario';

export type RankingCategory = 'Junior' | 'Amateur' | 'Profesional';
export type SkillLevel = 'Principiante' | 'Intermedio' | 'Avanzado' | 'Pro';
export type Modality = 'Individual' | 'Dobles' | 'Dobles mixto';
export type SurfaceType = 'Dura (Hard Court)' | 'Arcilla' | 'Césped Sintético';

export interface ObjetivoCompartidoAlumno {
  id: string;
  instructorId: string;
  titulo: string;
  compartidoExpresamente: boolean;
  fechaCompartido: string;
}

export interface Usuario {
  id: string;
  nombre: string;
  email: string;
  telefono: string;
  rol: Role;
  adminSubRol?: AdminSubRole;
  provincia: string;
  distrito: string;
  categoria: RankingCategory;
  nivel: SkillLevel;
  elo: Record<RankingCategory, number>;
  ganados: number;
  perdidos: number;
  asistenciaScore: number;
  estadoCuenta?: 'Activo' | 'Suspendido' | 'Prueba';
  esMenor?: boolean;
  tutorNombre?: string;
  tutorTelefono?: string;
  verificadoPro?: boolean;
  favoritosSedes: string[];
  autorizadoSedes?: string[]; // IDs de sedes autorizadas para roles de sede
  avatarSeed: string;
  avatarUrl?: string;
  pushHabilitado: boolean;
  recordatoriosFrecuencia: 'diario' | 'semanal' | 'desactivado';
  // Exclusivamente objetivos que el jugador compartió expresamente con su instructor
  objetivosCompartidos?: ObjetivoCompartidoAlumno[];
}

export interface Organizacion {
  id: string;
  nombre: string;
  tipo: 'Privada' | 'Pública / Municipal';
  provincia: string;
  activa: boolean;
  planComercial: 'Básico' | 'Club Pro' | 'Institucional';
  comisionPct: number;
}

export interface Sede {
  id: string;
  organizacionId: string;
  nombre: string;
  tipo: 'Pública' | 'Privada';
  provincia: string;
  distrito: string;
  direccion: string;
  rating: number;
  resenasCount: number;
  amenidades: string[];
  reglamento: string;
  horarioApertura: string; // "06:00"
  horarioCierre: string;   // "22:00"
  politicaCancelacionHoras: number;
  tarifaResidentePct?: number;
  imagenVariant: 'night-club' | 'coastal-palm' | 'balboa-park' | 'west-clay';
  fotografiaUrl?: string;
  activa: boolean;
  // Essential fields
  adminResponsable: string;
  adminEmail: string;
  telefonoWhatsapp: string;
  instruccionesPago: string;
  datosYappy: {
    nombreDirectorio: string;
    telefono: string;
  };
  datosBanco: {
    banco: string;
    tipoCuenta: 'Cuenta Corriente' | 'Cuenta de Ahorros';
    numeroCuenta: string;
    titular: string;
    ruc: string;
  };
}

export type DayGroup = 'Todos' | 'Lun-Vie' | 'Fines de semana';

export interface TarifaRegla {
  id: string;
  dias: DayGroup;
  horaDesde: string; // HH:MM
  horaHasta: string; // HH:MM
  duracionMin?: 60 | 90 | 120;
  precioHora: number; // Debe ser > 0
}

export interface Cancha {
  id: string;
  sedeId: string;
  nombre: string;
  superficie: SurfaceType;
  iluminacion: boolean;
  techada: boolean;
  precioHora: number; // Tarifa base obligatoria por hora (> 0)
  precioNocturno?: number;
  preciosPorDuracion?: Partial<Record<60 | 90 | 120, number>>;
  tarifasPersonalizadas?: TarifaRegla[];
  capacidadMax: number;
  estado: 'Disponible' | 'Bloqueada' | 'Mantenimiento';
  motivoBloqueo?: string;
  fotografiaUrl?: string;
}

export type ReservaEstado =
  | 'Pendiente de pago'
  | 'Pendiente de validación'
  | 'Confirmada'
  | 'Rechazada'
  | 'Cancelada'
  | 'Finalizada'
  | 'Vencida';

export type PagoEstado =
  | 'Pendiente'
  | 'Aprobado'
  | 'Rechazado'
  | 'Devuelto';

export type PaymentMethod =
  | 'Yappy'
  | 'Transferencia Bancaria (ACH)'
  | 'Efectivo en Recepción'
  | 'Tarjeta';

export interface ComprobanteDetalle {
  id: string;
  reservaId: string;
  referencia: string;
  bancoOEntidad: string;
  emisorNombre: string;
  emisorTelefono: string;
  monto: number;
  fechaEnvio: string; // YYYY-MM-DD HH:MM
  estado: 'Pendiente' | 'Aprobado' | 'Rechazado';
  motivoRechazo?: string;
  tipoComprobante: 'yappy' | 'ach' | 'recibo';
  imagenVoucherUrl?: string;
}

export interface Reserva {
  id: string;
  codigo: string;
  sedeId: string;
  canchaId: string;
  usuarioId: string;
  fecha: string; // YYYY-MM-DD
  horaInicio: string; // HH:MM (24h)
  duracionMin: 60 | 90 | 120;
  modalidad: Modality;
  participantes: string[];
  estado: ReservaEstado;
  asistenciaValidada?: boolean; // Asistencia en recepción (demo local, sin scanner QR externo)
  precioCancha: number;
  cargoServicio: number;
  totalPagado: number;
  metodoPago: PaymentMethod;
  pagoEstado: PagoEstado;
  referenciaPago?: string;
  comprobante?: ComprobanteDetalle;
  motivoRechazo?: string;
  motivoDevolucion?: string;
  creadaEn: string;
  tipoOrigen: 'Jugador' | 'Manual Admin' | 'Clase' | 'Lista de espera';
  notas?: string;
  partidoId?: string;
}

export interface BloqueoCancha {
  id: string;
  sedeId: string;
  canchaId: string;
  fecha: string;
  horaInicio: string;
  duracionMin: number;
  motivo: 'Mantenimiento' | 'Lluvia' | 'Torneo / Institucional' | 'Bloqueo Administrativo';
  creadoPor: string;
}

export interface ListaEsperaEntry {
  id: string;
  sedeId: string;
  canchaId: string;
  fecha: string;
  horaInicio: string;
  duracionMin: 60 | 90 | 120;
  usuarioId: string;
  prioridadOrden: number;
  preferenciaHorario?: string;
  estado: 'En espera' | 'Notificada' | 'Reclamada' | 'Vencida' | 'Cancelada';
  creadoEn: string;
  notificadoEn?: string;
  plazoReclamacionHasta?: string; // ISO datetime o HH:MM legible
  reservaGeneradaId?: string;
}

export interface Instructor {
  id: string;
  usuarioId: string;
  nombre: string;
  titulo: string;
  sedePrincipalId: string;
  sedesAutorizadas: string[];
  especialidades: string[];
  certificaciones: string[];
  tiposClase: ('Grupales' | 'Privadas' | 'Dúo' | 'Junior')[];
  precioBase: number;
  rating: number;
  resenasCount: number;
  disponibleHoy: boolean;
  proximaSlotTexto: string;
  verificado: boolean;
  avatarSeed: string;
  fotografiaUrl?: string;
  horariosDisponibles: string[];
}

export interface EvaluacionAlumno {
  id: string;
  claseId: string;
  instructorId: string;
  alumnoId: string;
  fecha: string;
  nivelTecnico: number; // 1-5
  comentarioAutorizado: string;
  compartidoConAlumno: boolean;
}

export interface ClaseProgramada {
  id: string;
  sedeId: string;
  canchaId: string;
  instructorId: string;
  titulo: string;
  tipo: 'Individual' | 'Pareja' | 'Grupal' | 'Junior';
  fecha: string;
  horaInicio: string;
  duracionMin: 60 | 90;
  precioPorCupo: number;
  cupoMax: number;
  alumnosIds: string[];
  asistenciaIds: string[];
  pagoConfirmadoIds?: string[];
  estado: 'Abierta' | 'Completa' | 'Finalizada' | 'Cancelada';
  evaluacionPromedio?: number;
}

export type PartidoTipo = 'Amistoso' | 'Competitivo' | 'Externo personal';

export interface PartidoCambioEntry {
  fecha: string;
  actor: string;
  detalle: string;
}

export interface PartidoOrganizado {
  id: string;
  titulo: string;
  tipo: PartidoTipo;
  sedeId: string;
  canchaId: string;
  fecha: string;
  horaInicio: string;
  duracionMin: number;
  modalidad: Modality;
  categoria?: RankingCategory;
  nivel: SkillLevel;
  origenReservaId?: string;
  soloLecturaExterno?: boolean;
  privadoExterno?: boolean;
  organizadorId?: string;
  organizadorNombre: string;
  organizadorTelefono: string;
  jugadores: { id: string; nombre: string; avatarSeed: string; telefono?: string }[];
  cupoMax: number;
  estado: 'Abierto' | 'Completo' | 'Jugado' | 'Cancelado';
  cambioHistorial?: PartidoCambioEntry[];
}

export type ResultadoEstado =
  | 'Borrador'
  | 'Pendiente'
  | 'Confirmado'
  | 'Disputado'
  | 'Anulado';

export interface ResultadoPartido {
  id: string;
  partidoId: string;
  sedeId: string;
  fecha: string;
  duracionMin?: number; // Solo si fue registrada explícitamente
  tipo: PartidoTipo;
  modalidad: Modality;
  categoria: RankingCategory;
  equipoAIds: string[];
  equipoBIds: string[];
  sets: string; // e.g. "6-4, 6-3"
  ganadorEquipo: 'A' | 'B';
  estado: ResultadoEstado;
  eloProcesado: boolean;
  eloDeltaAplicado?: number;
  confirmadoPorIds: string[];
  evidenciaTexto?: string;
  motivoDisputa?: string;
  resolucionMotivo?: string;
  creadoPorId: string;
  actualizadoEn: string;
}

export interface ConvocatoriaConReserva {
  id: string;
  titulo: string;
  sedeId: string;
  canchaId: string;
  reservaId: string;
  fecha: string;
  horaInicio: string;
  duracionMin: 60 | 90 | 120;
  modalidad: Modality;
  nivel: SkillLevel;
  organizadorId: string;
  organizadorNombre: string;
  participantesIds: string[];
  cupoMax: number;
  listaEsperaCupoIds: string[];
  estado: 'Abierta' | 'Cupo cerrado' | 'Cancelada';
  permiteMenores: boolean;
}

export interface PlanificacionGrupo {
  id: string;
  titulo: string;
  sedePreferidaId: string;
  creadorId: string;
  creadorNombre: string;
  modalidad: Modality;
  nivel: SkillLevel;
  opcionesPropuestas: {
    id: string;
    fecha: string;
    horaInicio: string;
    canchaSugeridaId?: string;
    votosUserIds: string[];
  }[];
  quorumRequerido: number;
  miembrosInteresadosIds: string[];
  estado: 'Planificando' | 'Quórum alcanzado' | 'Convertida a reserva' | 'Archivada';
  reservaConvertidaId?: string;
  permiteMenores: boolean;
}

export interface ReporteModeracion {
  id: string;
  sedeId: string;
  origen: 'Convocatoria' | 'Planificación' | 'Partido' | 'Jugador';
  referenciaId: string;
  reportadoPorId: string;
  usuarioReportadoId?: string;
  motivo: string;
  detalleAutorizado: string;
  involucraMenor?: boolean;
  estado: 'Abierto' | 'En revisión' | 'Resuelto' | 'Desestimado';
  accionTomada?: string;
  creadoEn: string;
}

export interface LogroConfig {
  id: string;
  codigo: string;
  nombre: string;
  tipoHito: 'Primera victoria' | 'Partidos jugados' | 'Actividad mensual';
  descripcion: string;
  umbral: number;
  activo: boolean;
  notificarAlAlcanzar: boolean;
  soloResultadosConfirmados: boolean;
}

export interface LogroIncidencia {
  id: string;
  sedeId: string;
  logroId: string;
  usuarioId: string;
  detalle: string;
  estado: 'Pendiente' | 'Resuelta' | 'Rechazada';
  resolucionNota?: string;
  creadaEn: string;
}

export interface AfiliacionClub {
  id: string;
  sedeId: string;
  clubNombre: string;
  cantidadCanchas: number;
  modalidad: 'Mensual' | 'Anual';
  importeAfiliacion: number;
  fechaRenovacion: string;
  estado: 'Activo' | 'Pendiente' | 'Vencido';
}

export interface IncidenciaMantenimiento {
  id: string;
  sedeId: string;
  canchaId: string;
  titulo: string;
  detalle: string;
  prioridad: 'Alta' | 'Media' | 'Baja';
  estado: 'Abierta' | 'Resuelta';
  creadaEn: string;
}

export interface Notificacion {
  id: string;
  usuarioId: string; // 'ALL' o id específico
  sedeId?: string;
  titulo: string;
  mensaje: string;
  categoria:
    | 'Reserva'
    | 'Espera'
    | 'Pago'
    | 'Clase'
    | 'Disputa'
    | 'Moderación'
    | 'Logro'
    | 'Partido'
    | 'Sistema';
  prioridad?: 'Alta' | 'Media' | 'Baja';
  estadoAtencion?: 'Pendiente' | 'En proceso' | 'Resuelta';
  asignadoA?: string;
  moduloDestino?: AdminModule;
  entidadId?: string;
  leida: boolean;
  fechaTexto: string;
}

export interface AuditoriaEntry {
  id: string;
  fecha: string;
  actor: string;
  rol: Role;
  accion: string;
  detalle: string;
  sedeId?: string;
}

export interface PoliticaClub {
  categoriasHabilitadas: RankingCategory[];
  horasCancelacionSinRecargo: number;
  plazoReclamacionEsperaMin: number;
  puntosVictoriaBase: number;
  maxSedesEssential: number;
  maxCanchasEssential: number;
  maxJugadoresEssential: number;
  notificacionesEsperaActivas: boolean;
  notificacionesResultadosActivas: boolean;
  notificacionesLogrosActivas: boolean;
  proteccionMenoresEstricta: boolean;
}

export interface AppState {
  currentUserId: string;
  activeSedeId: string;
  isAuthenticated: boolean;
  serviceFeePct: number;
  politicas: PoliticaClub;
  usuarios: Usuario[];
  organizaciones: Organizacion[];
  sedes: Sede[];
  canchas: Cancha[];
  reservas: Reserva[];
  bloqueos: BloqueoCancha[];
  listaEspera: ListaEsperaEntry[];
  instructores: Instructor[];
  clases: ClaseProgramada[];
  evaluaciones: EvaluacionAlumno[];
  partidos: PartidoOrganizado[];
  resultados: ResultadoPartido[];
  convocatorias: ConvocatoriaConReserva[];
  planificaciones: PlanificacionGrupo[];
  reportesModeracion: ReporteModeracion[];
  logros: LogroConfig[];
  logrosIncidencias: LogroIncidencia[];
  afiliaciones: AfiliacionClub[];
  incidencias: IncidenciaMantenimiento[];
  notificaciones: Notificacion[];
  auditoria: AuditoriaEntry[];
}

export type AdminModule =
  // Inicio
  | 'dashboard'
  // Operación
  | 'calendario'
  | 'instalaciones'
  | 'canchas'
  | 'espera'
  // Deportivo / Jugadores (correspondencia directa Mi Club E01-E12)
  | 'jugadores'
  | 'partidos'
  | 'resultados_ranking'
  | 'comunidad'
  | 'logros'
  // Clases e instructores
  | 'clases_instructores'
  // Finanzas y reportes
  | 'validacion_pagos'
  | 'reportes'
  // Atención y configuración
  | 'notificaciones'
  | 'configuracion';

export interface NavFilterIntent {
  estado?: string;
  tipo?: string;
  tab?: string;
  sedeId?: string;
  search?: string;
}

export interface SedeInput {
  nombre: string;
  tipo: 'Pública' | 'Privada';
  provincia: string;
  distrito: string;
  direccion: string;
  horarioApertura: string;
  horarioCierre: string;
  politicaCancelacionHoras: number;
  tarifaResidentePct?: number;
  imagenVariant?: Sede['imagenVariant'];
  fotografiaUrl?: string;
  amenidades?: string[];
  reglamento?: string;
  adminResponsable: string;
  adminEmail: string;
  telefonoWhatsapp: string;
  instruccionesPago: string;
  datosYappy: {
    nombreDirectorio: string;
    telefono: string;
  };
  datosBanco: {
    banco: string;
    tipoCuenta: 'Cuenta Corriente' | 'Cuenta de Ahorros';
    numeroCuenta: string;
    titular: string;
    ruc: string;
  };
}

export interface CanchaInput {
  sedeId: string;
  nombre: string;
  superficie: SurfaceType;
  iluminacion: boolean;
  techada: boolean;
  precioHora: number;
  precioNocturno?: number;
  capacidadMax: number;
  fotografiaUrl?: string;
}

export interface JugadorInput {
  nombre: string;
  email: string;
  telefono: string;
  provincia: string;
  distrito: string;
  categoria: RankingCategory;
  nivel: SkillLevel;
  esMenor?: boolean;
  tutorNombre?: string;
  tutorTelefono?: string;
}

export interface InstructorInput {
  nombre: string;
  email: string;
  telefono: string;
  titulo: string;
  sedePrincipalId: string;
  sedesAutorizadas: string[];
  especialidades: string[];
  certificaciones: string[];
  precioBase: number;
  horariosDisponibles: string[];
  fotografiaUrl?: string;
}
