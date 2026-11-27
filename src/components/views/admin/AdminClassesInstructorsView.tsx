import React, { useState } from 'react';
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Edit2,
  GraduationCap,
  MapPin,
  Plus,
  Search,
  Star,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { PlayerAvatar } from '../../VisualAssets';
import type { ClaseProgramada, Instructor, InstructorInput } from '../../../types/tennis';
import { formatHour12 } from '../../../utils/tennisLogic';

export const AdminClassesInstructorsView: React.FC = () => {
  const {
    state,
    activeSede,
    createClass,
    toggleClassAttendance,
    createInstructorFull,
    updateInstructorProfile,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'clases' | 'instructores'>('clases');

  // Class creation modal
  const [showCreateClassModal, setShowCreateClassModal] = useState(false);
  const [selectedClaseAlumnos, setSelectedClaseAlumnos] = useState<ClaseProgramada | null>(null);

  // Class form
  const [classCanchaId, setClassCanchaId] = useState(state.canchas[0]?.id || '');
  const [classInstructorId, setClassInstructorId] = useState(state.instructores[0]?.id || '');
  const [classTitulo, setClassTitulo] = useState('');
  const [classTipo, setClassTipo] = useState<ClaseProgramada['tipo']>('Grupal');
  const [classFecha, setClassFecha] = useState('2026-11-28');
  const [classHora, setClassHora] = useState('09:00');
  const [classDur, setClassDur] = useState<60 | 90>(60);
  const [classPrecio, setClassPrecio] = useState(25);
  const [classCupos, setClassCupos] = useState(6);
  const [classError, setClassError] = useState('');

  // Instructor creation modal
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
    certificaciones: ['ITF Nivel 1', 'Federación Panameña de Tenis'],
    precioBase: 35,
    horariosDisponibles: ['08:00', '10:00', '16:00', '18:00'],
    fotografiaUrl: '/assets/photos/instructores/instructor_01.webp',
  });

  const venueClasses = state.clases.filter(
    (c) => state.activeSedeId === 'ALL' || c.sedeId === activeSede.id
  );

  const venueInstructors = state.instructores.filter(
    (i) =>
      state.activeSedeId === 'ALL' ||
      i.sedesAutorizadas.includes(activeSede.id) ||
      i.sedePrincipalId === activeSede.id
  );

  const handleCreateClassSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setClassError('');
    if (!classTitulo.trim()) return;

    const res = createClass({
      sedeId: activeSede.id,
      canchaId: classCanchaId,
      instructorId: classInstructorId,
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
    createInstructorFull(instFormData);
    setShowCreateInstModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Clases e Instructores
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase">
              Módulo Unificado
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Programación de clínicas, asignación de canchas, control de asistencia y planta de instructores del club.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {activeTab === 'clases' ? (
            <button
              type="button"
              onClick={() => {
                setClassCanchaId(state.canchas.find((c) => c.sedeId === activeSede.id)?.id || '');
                setClassInstructorId(venueInstructors[0]?.id || '');
                setShowCreateClassModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Programar Clase</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setInstFormData({
                  nombre: '',
                  email: '',
                  telefono: '+507 6200-0000',
                  titulo: 'Coach ITF Nivel 1',
                  sedePrincipalId: activeSede.id,
                  sedesAutorizadas: [activeSede.id],
                  especialidades: ['Iniciación', 'Técnica'],
                  certificaciones: ['ITF Nivel 1', 'FPT'],
                  precioBase: 35,
                  horariosDisponibles: ['08:00', '10:00', '16:00', '18:00'],
                  fotografiaUrl: '/assets/photos/instructores/instructor_01.webp',
                });
                setShowCreateInstModal(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Registrar Instructor</span>
            </button>
          )}
        </div>
      </div>

      {/* Unified Tab Selector */}
      <div className="bg-white rounded-2xl p-1.5 border border-slate-200/80 shadow-xs flex items-center gap-1 w-fit">
        <button
          type="button"
          onClick={() => setActiveTab('clases')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            activeTab === 'clases'
              ? 'bg-[#18243E] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Clases y Clínicas ({venueClasses.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('instructores')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
            activeTab === 'instructores'
              ? 'bg-[#18243E] text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Planta de Instructores ({venueInstructors.length})</span>
        </button>
      </div>

      {/* Note about instructors mobile app */}
      <div className="p-3.5 rounded-2xl bg-slate-100 border border-slate-200 text-slate-700 text-xs flex items-center justify-between">
        <span className="font-medium">
          💡 <strong>Nota Operativa:</strong> Los instructores gestionan sus horarios y toman asistencia directamente desde el portal móvil simplificado de la aplicación de jugadores.
        </span>
      </div>

      {/* SUBTAB 1: CLASES */}
      {activeTab === 'clases' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {venueClasses.map((cl) => {
            const instructor = state.instructores.find((i) => i.id === cl.instructorId);
            const cancha = state.canchas.find((c) => c.id === cl.canchaId);
            const isFull = cl.alumnosIds.length >= cl.cupoMax;

            return (
              <div
                key={cl.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                        isFull
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {cl.tipo} · {isFull ? 'Completa' : 'Cupos Disponibles'}
                    </span>
                    <strong className="text-sm font-extrabold text-[#5E8210]">
                      B/. {cl.precioPorCupo.toFixed(2)} / cupo
                    </strong>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-[#18243E] leading-snug">
                      {cl.titulo}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-[#5E8210]" />
                      <span>Coach: {instructor?.nombre || 'Instructor asignado'}</span>
                    </p>
                  </div>

                  {/* Class Logistics */}
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Cancha:</span>
                      <strong className="text-slate-700">{cancha?.nombre || 'Cancha'}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Fecha y Hora:</span>
                      <strong className="text-slate-700">
                        {cl.fecha} · {formatHour12(cl.horaInicio)} ({cl.duracionMin}m)
                      </strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Cupos:</span>
                      <strong className="text-[#18243E]">
                        {cl.alumnosIds.length} / {cl.cupoMax} inscritos
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Class Actions */}
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setSelectedClaseAlumnos(cl)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#18243E] text-xs font-bold transition cursor-pointer"
                  >
                    <UserCheck className="w-3.5 h-3.5 text-slate-600" />
                    <span>Ver Alumnos y Asistencia</span>
                  </button>

                  <span className="text-[11px] font-bold text-slate-400">
                    {cl.asistenciaIds.length} asistencias
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* SUBTAB 2: INSTRUCTORES */}
      {activeTab === 'instructores' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {venueInstructors.map((inst) => (
            <div
              key={inst.id}
              className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={inst.fotografiaUrl || '/assets/photos/instructores/instructor_01.webp'}
                    alt={inst.nombre}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-200 shadow-2xs"
                  />
                  <div>
                    <h3 className="text-sm font-extrabold text-[#18243E]">{inst.nombre}</h3>
                    <p className="text-[11px] font-bold text-[#5E8210]">{inst.titulo}</p>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Tarifa base: B/. {inst.precioBase.toFixed(2)}/h
                    </span>
                  </div>
                </div>

                {/* Specialties & Certifications */}
                <div className="space-y-1.5 text-xs">
                  <div className="flex flex-wrap gap-1">
                    {inst.especialidades.map((esp) => (
                      <span
                        key={esp}
                        className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-semibold"
                      >
                        {esp}
                      </span>
                    ))}
                  </div>

                  <p className="text-[11px] text-slate-500 pt-1">
                    Certificaciones: {inst.certificaciones.join(', ')}
                  </p>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-[11px]">
                    <span className="font-bold text-slate-600 block mb-1">
                      Horarios Disponibles:
                    </span>
                    <span className="font-mono text-slate-700">
                      {inst.horariosDisponibles.join(' · ')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-700">
                  {inst.disponibleHoy ? '● Disponible hoy' : '○ Agenda completa hoy'}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setEditingInst(inst);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                  title="Editar Perfil"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: PROGRAMAR NUEVA CLASE                                              */}
      {/* ========================================================================= */}
      {showCreateClassModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-200 p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                Programar Nueva Clase o Clínica
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateClassModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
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
                <label className="font-bold text-slate-700 block mb-1">Título de la Clase</label>
                <input
                  type="text"
                  required
                  value={classTitulo}
                  onChange={(e) => setClassTitulo(e.target.value)}
                  placeholder="Ej. Clínica de Dobles y Estrategia Avanzada"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Instructor</label>
                  <select
                    value={classInstructorId}
                    onChange={(e) => setClassInstructorId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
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
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Hora Inicio</label>
                  <input
                    type="time"
                    required
                    value={classHora}
                    onChange={(e) => setClassHora(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Duración</label>
                  <select
                    value={classDur}
                    onChange={(e) => setClassDur(Number(e.target.value) as 60 | 90)}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    <option value={60}>60 min</option>
                    <option value={90}>90 min</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Precio por Cupo (B/.)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={classPrecio}
                    onChange={(e) => setClassPrecio(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cupo Máximo</label>
                  <input
                    type="number"
                    min="1"
                    max="12"
                    required
                    value={classCupos}
                    onChange={(e) => setClassCupos(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateClassModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold shadow-sm"
                >
                  Confirmar Clase
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: VER ALUMNOS Y CONTROL DE ASISTENCIA (Requirement 9)                 */}
      {/* ========================================================================= */}
      {selectedClaseAlumnos && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div>
                <h3 className="text-base font-extrabold text-[#1E2B45]">
                  Alumnos y Control de Asistencia
                </h3>
                <p className="text-xs text-slate-500">{selectedClaseAlumnos.titulo}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedClaseAlumnos(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <span className="font-bold text-slate-500 block uppercase text-[10px] tracking-wider">
                Lista de Alumnos Inscritos ({selectedClaseAlumnos.alumnosIds.length} /{' '}
                {selectedClaseAlumnos.cupoMax}):
              </span>

              {selectedClaseAlumnos.alumnosIds.length === 0 ? (
                <p className="py-4 text-center text-slate-400">
                  No hay alumnos inscritos en esta clase todavía.
                </p>
              ) : (
                selectedClaseAlumnos.alumnosIds.map((alumnoId) => {
                  const alumno = state.usuarios.find((u) => u.id === alumnoId) || {
                    id: alumnoId,
                    nombre: 'Alumno Inscrito',
                    email: '',
                    telefono: '+507 6000-0000',
                    avatarSeed: 'alumno',
                  };
                  const isPresent = selectedClaseAlumnos.asistenciaIds.includes(alumnoId);

                  return (
                    <div
                      key={alumnoId}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between"
                    >
                      <div className="flex items-center gap-2.5">
                        <PlayerAvatar
                          nombre={alumno.nombre}
                          seed={alumno.avatarSeed || 'alumno'}
                          size="sm"
                        />
                        <div>
                          <strong className="block text-[#18243E]">{alumno.nombre}</strong>
                          <span className="text-[10px] text-slate-400">{alumno.telefono}</span>
                        </div>
                      </div>

                      {/* Asistencia Toggle */}
                      <button
                        type="button"
                        onClick={() => {
                          toggleClassAttendance(selectedClaseAlumnos.id, alumnoId);
                          setSelectedClaseAlumnos((prev) => {
                            if (!prev) return null;
                            const exists = prev.asistenciaIds.includes(alumnoId);
                            return {
                              ...prev,
                              asistenciaIds: exists
                                ? prev.asistenciaIds.filter((id) => id !== alumnoId)
                                : [...prev.asistenciaIds, alumnoId],
                            };
                          });
                        }}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer ${
                          isPresent
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{isPresent ? 'Presente' : 'Marcar Presente'}</span>
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedClaseAlumnos(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: REGISTRAR / EDITAR INSTRUCTOR                                      */}
      {/* ========================================================================= */}
      {(showCreateInstModal || editingInst) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-extrabold text-[#1E2B45]">
                {editingInst ? 'Editar Instructor' : 'Registrar Nuevo Instructor'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateInstModal(false);
                  setEditingInst(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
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
                  placeholder="Ej. Martín Solís"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Título Profesional</label>
                  <input
                    type="text"
                    required
                    value={instFormData.titulo}
                    onChange={(e) => setInstFormData({ ...instFormData, titulo: e.target.value })}
                    placeholder="Coach ITF Nivel 1"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tarifa Base (B/./h)</label>
                  <input
                    type="number"
                    min="10"
                    required
                    value={instFormData.precioBase}
                    onChange={(e) =>
                      setInstFormData({ ...instFormData, precioBase: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Teléfono WhatsApp</label>
                <input
                  type="text"
                  required
                  value={instFormData.telefono}
                  onChange={(e) => setInstFormData({ ...instFormData, telefono: e.target.value })}
                  placeholder="+507 6200-0000"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateInstModal(false);
                    setEditingInst(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold shadow-sm"
                >
                  Guardar Instructor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
