import React, { useState } from 'react';
import {
  CheckCircle2,
  Edit2,
  GraduationCap,
  Lock,
  MessageSquarePlus,
  Plus,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { ClaseProgramada, Instructor, InstructorInput } from '../../../types/tennis';
import { formatHour12, formatUSD } from '../../../utils/tennisLogic';

export const AdminClassesInstructorsView: React.FC = () => {
  const {
    state,
    currentUser,
    activeSede,
    canSeeSportsNotes,
    createClass,
    toggleClassAttendance,
    addStudentEvaluation,
    createInstructorFull,
    updateInstructorProfile,
  } = useApp();

  const isInstructorRole = currentUser.rol === 'instructor';
  const ownInstructor = isInstructorRole
    ? state.instructores.find((i) => i.usuarioId === currentUser.id)
    : undefined;

  const [activeTab, setActiveTab] = useState<'clases' | 'instructores'>('clases');
  const [showCreateClassModal, setShowCreateClassModal] = useState(false);
  const [selectedClaseAlumnos, setSelectedClaseAlumnos] = useState<ClaseProgramada | null>(null);

  // Evaluation form inside student modal
  const [evalAlumnoId, setEvalAlumnoId] = useState<string>('');
  const [evalNivel, setEvalNivel] = useState<number>(4);
  const [evalComment, setEvalComment] = useState<string>('');
  const [evalShared, setEvalShared] = useState<boolean>(true);

  const [classCanchaId, setClassCanchaId] = useState(state.canchas[0]?.id || '');
  const [classInstructorId, setClassInstructorId] = useState(
    ownInstructor?.id || state.instructores[0]?.id || ''
  );
  const [classTitulo, setClassTitulo] = useState('');
  const [classTipo, setClassTipo] = useState<ClaseProgramada['tipo']>('Grupal');
  const [classFecha, setClassFecha] = useState('2026-11-28');
  const [classHora, setClassHora] = useState('09:00');
  const [classDur, setClassDur] = useState<60 | 90>(60);
  const [classPrecio, setClassPrecio] = useState(25);
  const [classCupos, setClassCupos] = useState(6);
  const [classError, setClassError] = useState('');

  const [showCreateInstModal, setShowCreateInstModal] = useState(false);
  const [editingInst, setEditingInst] = useState<Instructor | null>(null);
  const [instFormData, setInstFormData] = useState<InstructorInput>({
    nombre: '',
    email: '',
    telefono: '+507 6200-0000',
    titulo: 'Coach ITF Nivel 1',
    sedePrincipalId: activeSede.id,
    sedesAutorizadas: [activeSede.id],
    especialidades: ['Iniciación', 'Técnica', 'Adultos'],
    certificaciones: ['ITF Nivel 1'],
    precioBase: 35,
    horariosDisponibles: ['08:00', '10:00', '16:00', '18:00'],
    fotografiaUrl: '/assets/photos/instructores/instructor_01.webp',
  });

  // Strict RBAC scope for instructor role
  const venueClasses = state.clases.filter((c) => {
    if (isInstructorRole && ownInstructor) {
      return c.instructorId === ownInstructor.id;
    }
    return currentUser.rol === 'superadmin' || c.sedeId === activeSede.id;
  });

  const venueInstructors = state.instructores.filter((i) => {
    if (isInstructorRole && ownInstructor) {
      return i.id === ownInstructor.id;
    }
    return (
      currentUser.rol === 'superadmin' ||
      i.sedesAutorizadas.includes(activeSede.id) ||
      i.sedePrincipalId === activeSede.id
    );
  });

  const liveSelectedClass = selectedClaseAlumnos
    ? state.clases.find((c) => c.id === selectedClaseAlumnos.id) || selectedClaseAlumnos
    : null;

  const handleCreateClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClassError('');
    if (!classTitulo.trim()) return;

    const res = createClass({
      sedeId: activeSede.id,
      canchaId: classCanchaId,
      instructorId: ownInstructor?.id || classInstructorId,
      titulo: classTitulo.trim(),
      tipo: classTipo,
      fecha: classFecha,
      horaInicio: classHora,
      duracionMin: classDur,
      precioPorCupo: classPrecio,
      cupoMax: classCupos,
    });

    if (res.ok) {
      setShowCreateClassModal(false);
      setClassTitulo('');
    } else {
      setClassError(res.error || 'No fue posible agendar la clase');
    }
  };

  const handleCreateInstSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!instFormData.nombre.trim()) return;
    if (editingInst) {
      updateInstructorProfile(editingInst.id, {
        nombre: instFormData.nombre,
        titulo: instFormData.titulo,
        precioBase: instFormData.precioBase,
      });
      setEditingInst(null);
    } else {
      createInstructorFull(instFormData);
      setShowCreateInstModal(false);
    }
  };

  const handleEvaluationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveSelectedClass || !evalAlumnoId || !evalComment.trim()) return;
    addStudentEvaluation({
      claseId: liveSelectedClass.id,
      instructorId: liveSelectedClass.instructorId,
      alumnoId: evalAlumnoId,
      nivelTecnico: evalNivel,
      comentarioAutorizado: evalComment.trim(),
      compartidoConAlumno: evalShared,
    });
    setEvalComment('');
    setEvalAlumnoId('');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Clases, Instructores y Seguimiento
            </h1>
            {isInstructorRole && (
              <span className="px-2.5 py-0.5 rounded bg-[#18243E] text-[#ACD638] text-[10px] font-extrabold uppercase">
                Vista Instructor Propia
              </span>
            )}
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Cruce real de disponibilidad de cancha + instructor, asistencia, evaluaciones autorizadas y metas compartidas expresamente.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {activeTab === 'clases' ? (
            <button
              type="button"
              onClick={() => {
                setClassCanchaId(state.canchas.find((c) => c.sedeId === activeSede.id)?.id || '');
                setClassInstructorId(ownInstructor?.id || venueInstructors[0]?.id || '');
                setClassError('');
                setShowCreateClassModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Programar Clase</span>
            </button>
          ) : (
            !isInstructorRole && (
              <button
                type="button"
                onClick={() => {
                  setEditingInst(null);
                  setInstFormData({
                    nombre: '',
                    email: '',
                    telefono: '+507 6200-0000',
                    titulo: 'Coach ITF Nivel 1',
                    sedePrincipalId: activeSede.id,
                    sedesAutorizadas: [activeSede.id],
                    especialidades: ['Iniciación', 'Técnica'],
                    certificaciones: ['ITF Nivel 1'],
                    precioBase: 35,
                    horariosDisponibles: ['08:00', '10:00', '16:00', '18:00'],
                    fotografiaUrl: '/assets/photos/instructores/instructor_01.webp',
                  });
                  setShowCreateInstModal(true);
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Registrar Instructor</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs flex items-center gap-1 w-fit text-xs font-extrabold">
        <button
          type="button"
          onClick={() => setActiveTab('clases')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl cursor-pointer ${
            activeTab === 'clases' ? 'bg-[#18243E] text-white' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Clases ({venueClasses.length})</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('instructores')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl cursor-pointer ${
            activeTab === 'instructores'
              ? 'bg-[#18243E] text-white'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Instructores ({venueInstructors.length})</span>
        </button>
      </div>

      {/* Privacy Notice */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 text-xs flex items-center gap-2">
        <Lock className="w-4 h-4 text-[#273758] shrink-0" />
        <span>
          <strong>Privacidad de metas:</strong> El seguimiento técnico muestra únicamente objetivos que el alumno marcó como <em>compartido expresamente</em> con su instructor.
        </span>
      </div>

      {activeTab === 'clases' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {venueClasses.map((cl) => {
            const instructor = state.instructores.find((i) => i.id === cl.instructorId);
            const cancha = state.canchas.find((c) => c.id === cl.canchaId);
            const isFull = cl.alumnosIds.length >= cl.cupoMax;

            return (
              <div
                key={cl.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 text-xs"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        isFull ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {cl.tipo} · {isFull ? 'Completa' : 'Abierta'}
                    </span>
                    <strong className="text-sm font-extrabold text-[#5E8210] tabular-nums">
                      {formatUSD(cl.precioPorCupo, false)} / cupo
                    </strong>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#18243E] leading-snug">
                      {cl.titulo}
                    </h3>
                    <p className="text-slate-500 mt-1 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-[#5E8210]" />
                      <span>Coach: {instructor?.nombre || 'Asignado'}</span>
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Cancha:</span>
                      <strong className="text-slate-700">{cancha?.nombre || 'Cancha'}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Horario:</span>
                      <strong className="text-slate-700">
                        {cl.fecha} · {formatHour12(cl.horaInicio)} ({cl.duracionMin}m)
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Inscritos:</span>
                      <strong className="text-[#18243E] tabular-nums">
                        {cl.alumnosIds.length} / {cl.cupoMax}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedClaseAlumnos(cl);
                      setEvalAlumnoId('');
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#18243E] text-white text-xs font-bold cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-[#ACD638]" />
                    <span>Alumnos y Seguimiento</span>
                  </button>

                  <span className="text-[11px] font-bold text-slate-400 tabular-nums">
                    {cl.asistenciaIds.length} asistencias
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {venueInstructors.map((inst) => (
            <div
              key={inst.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4 text-xs"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={inst.fotografiaUrl || '/assets/photos/instructores/instructor_01.webp'}
                    alt={inst.nombre}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-200"
                  />
                  <div>
                    <h3 className="text-sm font-extrabold text-[#18243E]">{inst.nombre}</h3>
                    <p className="text-[11px] font-bold text-[#5E8210]">{inst.titulo}</p>
                    <span className="text-[10px] text-slate-500 block mt-0.5 tabular-nums">
                      Tarifa base: {formatUSD(inst.precioBase, false)}/h
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1">
                    {inst.especialidades.map((esp) => (
                      <span
                        key={esp}
                        className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 text-[10px] font-semibold"
                      >
                        {esp}
                      </span>
                    ))}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Certificaciones: {inst.certificaciones.join(', ')}
                  </p>
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px]">
                    <span className="font-bold text-slate-600 block mb-1">Horarios:</span>
                    <span className="font-mono text-slate-700">
                      {inst.horariosDisponibles.join(' · ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-700">
                  {inst.disponibleHoy ? 'Disponible hoy' : 'Agenda completa hoy'}
                </span>
                {!isInstructorRole && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingInst(inst);
                      setInstFormData({
                        nombre: inst.nombre,
                        email: '',
                        telefono: '+507 6200-0000',
                        titulo: inst.titulo,
                        sedePrincipalId: inst.sedePrincipalId,
                        sedesAutorizadas: inst.sedesAutorizadas,
                        especialidades: inst.especialidades,
                        certificaciones: inst.certificaciones,
                        precioBase: inst.precioBase,
                        horariosDisponibles: inst.horariosDisponibles,
                        fotografiaUrl: inst.fotografiaUrl,
                      });
                    }}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Program Class Modal */}
      {showCreateClassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Programar Clase (Cancha + Instructor)
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateClassModal(false)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {classError && (
              <p className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-bold">
                {classError}
              </p>
            )}
            <form onSubmit={handleCreateClassSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título</label>
                <input
                  type="text"
                  required
                  value={classTitulo}
                  onChange={(e) => setClassTitulo(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Instructor</label>
                  <select
                    value={classInstructorId}
                    disabled={isInstructorRole}
                    onChange={(e) => setClassInstructorId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    {venueInstructors.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cancha</label>
                  <select
                    value={classCanchaId}
                    onChange={(e) => setClassCanchaId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    {state.canchas
                      .filter((c) => c.sedeId === activeSede.id)
                      .map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nombre}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fecha</label>
                  <input
                    type="date"
                    required
                    value={classFecha}
                    onChange={(e) => setClassFecha(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hora</label>
                  <input
                    type="time"
                    required
                    value={classHora}
                    onChange={(e) => setClassHora(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Duración</label>
                  <select
                    value={classDur}
                    onChange={(e) => setClassDur(Number(e.target.value) as 60 | 90)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value={60}>60 min</option>
                    <option value={90}>90 min</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tipo</label>
                  <select
                    value={classTipo}
                    onChange={(e) => setClassTipo(e.target.value as ClaseProgramada['tipo'])}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  >
                    <option value="Grupal">Grupal</option>
                    <option value="Individual">Individual</option>
                    <option value="Pareja">Pareja</option>
                    <option value="Junior">Junior</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cupo (USD)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={classPrecio}
                    onChange={(e) => setClassPrecio(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cupos Max</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={classCupos}
                    onChange={(e) => setClassCupos(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateClassModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  Confirmar Clase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Students, Attendance & Expressly Shared Goals Modal */}
      {liveSelectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Asistencia y Seguimiento Autorizado
                </h3>
                <p className="text-xs text-slate-500">{liveSelectedClass.titulo}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClaseAlumnos(null)}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5">
              {liveSelectedClass.alumnosIds.length === 0 ? (
                <p className="py-4 text-center text-slate-400">
                  No hay alumnos inscritos en esta clase todavía.
                </p>
              ) : (
                liveSelectedClass.alumnosIds.map((alumnoId) => {
                  const alumno = state.usuarios.find((u) => u.id === alumnoId);
                  if (!alumno) return null;
                  const isPresent = liveSelectedClass.asistenciaIds.includes(alumnoId);
                  const sharedGoals = (alumno.objetivosCompartidos || []).filter(
                    (g) => g.compartidoExpresamente && g.instructorId === liveSelectedClass.instructorId
                  );
                  const evals = state.evaluaciones.filter(
                    (ev) => ev.alumnoId === alumnoId && ev.claseId === liveSelectedClass.id
                  );

                  return (
                    <div
                      key={alumnoId}
                      className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <PlayerAvatar nombre={alumno.nombre} seed={alumno.avatarSeed} size="sm" />
                          <div>
                            <strong className="block text-[#18243E]">{alumno.nombre}</strong>
                            <span className="text-[10px] text-slate-500">
                              {alumno.categoria} · {alumno.nivel}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleClassAttendance(liveSelectedClass.id, alumnoId)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer ${
                              isPresent
                                ? 'bg-emerald-600 text-white'
                                : 'bg-slate-200 text-slate-700'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>{isPresent ? 'Presente' : 'Asistencia'}</span>
                          </button>

                          {canSeeSportsNotes && (
                            <button
                              type="button"
                              onClick={() => setEvalAlumnoId(alumnoId)}
                              className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-[#18243E] font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <MessageSquarePlus className="w-3.5 h-3.5" />
                              <span>Evaluar</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {sharedGoals.length > 0 && (
                        <div className="p-2 rounded-xl bg-[#FAFDF5] border border-[#ACD638]/50 text-[11px] text-[#2E4B0A]">
                          <strong>Objetivo compartido por el alumno:</strong>{' '}
                          {sharedGoals.map((g) => g.titulo).join(' · ')}
                        </div>
                      )}

                      {canSeeSportsNotes && evals.length > 0 && (
                        <div className="space-y-1">
                          {evals.map((ev) => (
                            <div
                              key={ev.id}
                              className="p-2 rounded-xl bg-white border border-slate-200 text-[11px] text-slate-600"
                            >
                              <strong>Evaluación ({ev.nivelTecnico}/5):</strong>{' '}
                              {ev.comentarioAutorizado}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {evalAlumnoId && canSeeSportsNotes && (
              <form
                onSubmit={handleEvaluationSubmit}
                className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <strong className="text-[#18243E]">
                    Nueva evaluación técnica para{' '}
                    {state.usuarios.find((u) => u.id === evalAlumnoId)?.nombre}
                  </strong>
                  <button
                    type="button"
                    onClick={() => setEvalAlumnoId('')}
                    className="text-slate-400 cursor-pointer"
                  >
                    Cerrar
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Nivel técnico (1-5)</label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={evalNivel}
                      onChange={(e) => setEvalNivel(Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs"
                    />
                  </div>
                  <div className="flex items-end pb-1">
                    <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
                      <input
                        type="checkbox"
                        checked={evalShared}
                        onChange={(e) => setEvalShared(e.target.checked)}
                        className="accent-[#ACD638]"
                      />
                      <span>Visible al alumno</span>
                    </label>
                  </div>
                </div>
                <textarea
                  required
                  rows={2}
                  value={evalComment}
                  onChange={(e) => setEvalComment(e.target.value)}
                  placeholder="Observación técnica constructiva..."
                  className="w-full px-3 py-2 rounded-xl bg-white border border-slate-200 text-xs"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  Guardar Evaluación
                </button>
              </form>
            )}

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedClaseAlumnos(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Instructor Create / Edit Modal */}
      {(showCreateInstModal || editingInst) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-md w-full max-w-[95vw] shadow-2xl border border-slate-200 p-5 sm:p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                {editingInst ? 'Editar Instructor' : 'Registrar Instructor'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateInstModal(false);
                  setEditingInst(null);
                }}
                className="p-1 text-slate-400 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateInstSubmit} className="space-y-3">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre Completo</label>
                <input
                  type="text"
                  required
                  value={instFormData.nombre}
                  onChange={(e) => setInstFormData({ ...instFormData, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Título</label>
                  <input
                    type="text"
                    required
                    value={instFormData.titulo}
                    onChange={(e) => setInstFormData({ ...instFormData, titulo: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tarifa Base (USD/h)</label>
                  <input
                    type="number"
                    min="10"
                    required
                    value={instFormData.precioBase}
                    onChange={(e) =>
                      setInstFormData({ ...instFormData, precioBase: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateInstModal(false);
                    setEditingInst(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
