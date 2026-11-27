import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit2,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Shield,
  Smartphone,
  Star,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import type { Sede, SedeInput } from '../../../types/tennis';

const PHOTO_OPTIONS = [
  { label: 'Club Privado Nocturno', url: '/assets/photos/privadas/privada_01.webp' },
  { label: 'Canchas Palmeras Costeras', url: '/assets/photos/privadas/privada_02.webp' },
  { label: 'Canchas Arcilla Roja', url: '/assets/photos/privadas/privada_03.webp' },
  { label: 'Complejo Techado Climatizado', url: '/assets/photos/privadas/privada_04.webp' },
  { label: 'Centro Deportivo Cinta Costera', url: '/assets/photos/publicas/publica_01.webp' },
  { label: 'Parque Deportivo Recreativo', url: '/assets/photos/publicas/publica_02.webp' },
];

export const AdminFacilitiesView: React.FC = () => {
  const { state, createSede, updateSede, deleteSede, switchSede, activeSede } = useApp();

  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSede, setEditingSede] = useState<Sede | null>(null);

  // Form states
  const [formData, setFormData] = useState<SedeInput>({
    nombre: '',
    tipo: 'Privada',
    provincia: 'Panamá',
    distrito: 'Ciudad de Panamá',
    direccion: '',
    horarioApertura: '06:00',
    horarioCierre: '22:00',
    politicaCancelacionHoras: 6,
    fotografiaUrl: '/assets/photos/privadas/privada_01.webp',
    adminResponsable: '',
    adminEmail: '',
    telefonoWhatsapp: '+507 6821-4490',
    instruccionesPago:
      'Enviar comprobante por Yappy al número oficial o adjuntar transferencia ACH para confirmación.',
    datosYappy: {
      nombreDirectorio: '@TenisSedeDemo',
      telefono: '+507 6821-4490',
    },
    datosBanco: {
      banco: 'Banco General',
      tipoCuenta: 'Cuenta Corriente',
      numeroCuenta: '03-72-01-098234-1',
      titular: 'Club de Tenis Demo S.A.',
      ruc: '155698234-2-2021',
    },
  });

  const filteredSedes = state.sedes.filter((s) => {
    if (
      search &&
      !s.nombre.toLowerCase().includes(search.toLowerCase()) &&
      !s.distrito.toLowerCase().includes(search.toLowerCase()) &&
      !s.adminResponsable.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const openEditModal = (sede: Sede) => {
    setEditingSede(sede);
    setFormData({
      nombre: sede.nombre,
      tipo: sede.tipo,
      provincia: sede.provincia,
      distrito: sede.distrito,
      direccion: sede.direccion,
      horarioApertura: sede.horarioApertura,
      horarioCierre: sede.horarioCierre,
      politicaCancelacionHoras: sede.politicaCancelacionHoras,
      fotografiaUrl: sede.fotografiaUrl || '/assets/photos/privadas/privada_01.webp',
      adminResponsable: sede.adminResponsable,
      adminEmail: sede.adminEmail,
      telefonoWhatsapp: sede.telefonoWhatsapp,
      instruccionesPago: sede.instruccionesPago,
      datosYappy: sede.datosYappy,
      datosBanco: sede.datosBanco,
    });
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nombre.trim()) return;
    createSede(formData);
    setShowCreateModal(false);
  };

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSede || !formData.nombre.trim()) return;
    updateSede(editingSede.id, formData);
    setEditingSede(null);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Sedes e Instalaciones
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase">
              {state.sedes.length} / 3 Participantes
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Configuración de clubes, administradores responsables, cuentas Yappy y datos bancarios para recepción directa de pagos.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormData({
              nombre: '',
              tipo: 'Privada',
              provincia: 'Panamá',
              distrito: 'Ciudad de Panamá',
              direccion: '',
              horarioApertura: '06:00',
              horarioCierre: '22:00',
              politicaCancelacionHoras: 6,
              fotografiaUrl: '/assets/photos/privadas/privada_01.webp',
              adminResponsable: 'Nuevo Administrador',
              adminEmail: 'admin@sede.pa',
              telefonoWhatsapp: '+507 6000-0000',
              instruccionesPago: 'Pagar con Yappy o ACH. Adjuntar número de comprobante.',
              datosYappy: { nombreDirectorio: '@NuevaSede', telefono: '+507 6000-0000' },
              datosBanco: {
                banco: 'Banco General',
                tipoCuenta: 'Cuenta Corriente',
                numeroCuenta: '03-00-00-000000-0',
                titular: 'Club Tenis S.A.',
                ruc: '1000000-1-2026',
              },
            });
            setShowCreateModal(true);
          }}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Agregar Sede Demostrativa</span>
        </button>
      </div>

      {/* Commercial Policy Note */}
      <div className="p-4 rounded-2xl bg-[#18243E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#ACD638] text-[#18243E] flex items-center justify-center font-extrabold shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">
              Autonomía de Cobro Directo por Sede (Essential 2K)
            </h4>
            <p className="text-[11px] text-slate-300">
              Cada instalación administra y recibe directamente el 100% de los pagos de sus reservas en sus cuentas Yappy y ACH sin intermediación de la plataforma.
            </p>
          </div>
        </div>
      </div>

      {/* Facilities Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {filteredSedes.map((sede) => {
          const courtsInSede = state.canchas.filter((c) => c.sedeId === sede.id);
          const isActiveSelected = sede.id === activeSede.id;

          return (
            <div
              key={sede.id}
              className={`bg-white rounded-3xl border overflow-hidden shadow-xs transition-all flex flex-col justify-between ${
                isActiveSelected ? 'border-[#ACD638] ring-2 ring-[#ACD638]/40' : 'border-slate-200'
              }`}
            >
              <div>
                {/* Photo Header */}
                <div className="h-44 w-full relative overflow-hidden bg-slate-900">
                  <img
                    src={sede.fotografiaUrl || '/assets/photos/privadas/privada_01.webp'}
                    alt={sede.nombre}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                  {/* Sede Type Pill */}
                  <div className="absolute top-3 left-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider backdrop-blur-xs ${
                        sede.tipo === 'Privada'
                          ? 'bg-[#18243E]/80 text-[#ACD638] border border-white/20'
                          : 'bg-emerald-800/80 text-white border border-white/20'
                      }`}
                    >
                      {sede.tipo}
                    </span>
                  </div>

                  {/* Active Indicator */}
                  {isActiveSelected && (
                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold shadow-sm flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Sede Activa
                      </span>
                    </div>
                  )}

                  {/* Bottom Text over photo */}
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-base font-extrabold leading-tight drop-shadow-sm truncate">
                      {sede.nombre}
                    </h3>
                    <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-[#ACD638] shrink-0" />
                      {sede.direccion}
                    </p>
                  </div>
                </div>

                {/* Details Body */}
                <div className="p-5 space-y-4 text-xs">
                  {/* Courts count and schedule */}
                  <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Canchas
                      </span>
                      <strong className="text-sm font-extrabold text-[#18243E]">
                        {courtsInSede.length} activas
                      </strong>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Horario
                      </span>
                      <strong className="text-sm font-extrabold text-[#18243E]">
                        {sede.horarioApertura} - {sede.horarioCierre}
                      </strong>
                    </div>
                  </div>

                  {/* Responsible Admin & WhatsApp */}
                  <div className="space-y-1.5 border-b border-slate-100 pb-3">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Administrador:</span>
                      <strong className="text-[#18243E]">{sede.adminResponsable}</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">WhatsApp Sede:</span>
                      <strong className="text-emerald-700 font-mono font-bold">
                        {sede.telefonoWhatsapp}
                      </strong>
                    </div>
                  </div>

                  {/* Direct Payment Configuration (Essential 2K Requirement 4) */}
                  <div className="space-y-2">
                    <span className="text-[10.5px] font-extrabold text-slate-400 uppercase tracking-wider block">
                      Datos Demostrativos de Cobro Directo
                    </span>

                    {/* Yappy Data */}
                    <div className="p-2.5 rounded-xl bg-[#FAFDF5] border border-[#ACD638]/40 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Smartphone className="w-4 h-4 text-[#5E8210]" />
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">
                            Directorio Yappy
                          </span>
                          <span className="font-extrabold text-[#2E4B0A]">
                            {sede.datosYappy?.nombreDirectorio || '@Sede'}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-600">
                        {sede.datosYappy?.telefono}
                      </span>
                    </div>

                    {/* Bank Data */}
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CreditCard className="w-4 h-4 text-[#273758]" />
                        <div>
                          <span className="text-[10px] text-slate-400 block font-bold">
                            {sede.datosBanco?.banco} · {sede.datosBanco?.tipoCuenta}
                          </span>
                          <span className="font-mono font-bold text-[#18243E] text-[11px]">
                            {sede.datosBanco?.numeroCuenta}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 max-w-[90px] truncate text-right">
                        {sede.datosBanco?.titular}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => switchSede(sede.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                    isActiveSelected
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                  }`}
                >
                  {isActiveSelected ? 'Sede Activa' : 'Seleccionar Sede'}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(sede)}
                    className="p-2 rounded-xl bg-white hover:bg-slate-200 text-slate-600 transition border border-slate-200 cursor-pointer"
                    title="Editar Sede"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {state.sedes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteSede(sede.id)}
                      className="p-2 rounded-xl bg-white hover:bg-rose-50 text-rose-500 transition border border-slate-200 cursor-pointer"
                      title="Eliminar Sede"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* MODAL: CREAR / EDITAR SEDE DEMOSTRATIVA                                   */}
      {/* ========================================================================= */}
      {(showCreateModal || editingSede) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-4 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <h3 className="text-sm font-extrabold uppercase tracking-wide">
                {editingSede ? 'Editar Sede e Instalación' : 'Crear Nueva Sede Demostrativa'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingSede(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={editingSede ? handleUpdateSubmit : handleCreateSubmit}
              className="p-6 overflow-y-auto space-y-4 text-xs"
            >
              {/* Basic Fields */}
              <div className="space-y-3">
                <h4 className="font-extrabold text-[#18243E] border-b border-slate-100 pb-1 text-xs uppercase tracking-wider">
                  Información de la Sede
                </h4>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Nombre de la Sede</label>
                  <input
                    type="text"
                    required
                    value={formData.nombre}
                    onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                    placeholder="Ej. Tenis Club Panamá - Costa del Este"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Tipo de Sede</label>
                    <select
                      value={formData.tipo}
                      onChange={(e) =>
                        setFormData({ ...formData, tipo: e.target.value as 'Pública' | 'Privada' })
                      }
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    >
                      <option value="Privada">Privada</option>
                      <option value="Pública">Pública / Municipal</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Provincia</label>
                    <select
                      value={formData.provincia}
                      onChange={(e) => setFormData({ ...formData, provincia: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    >
                      <option value="Panamá">Panamá</option>
                      <option value="Panamá Oeste">Panamá Oeste</option>
                      <option value="Chiriquí">Chiriquí</option>
                      <option value="Colón">Colón</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Ciudad / Distrito</label>
                    <input
                      type="text"
                      required
                      value={formData.distrito}
                      onChange={(e) => setFormData({ ...formData, distrito: e.target.value })}
                      placeholder="Ej. Costa del Este"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Dirección exacta</label>
                    <input
                      type="text"
                      required
                      value={formData.direccion}
                      onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                      placeholder="Ej. Av. Centenario"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>
                </div>

                {/* Fotografía selector */}
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Fotografía de la Instalación
                  </label>
                  <select
                    value={formData.fotografiaUrl}
                    onChange={(e) => setFormData({ ...formData, fotografiaUrl: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  >
                    {PHOTO_OPTIONS.map((opt) => (
                      <option key={opt.url} value={opt.url}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Horarios */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Horario Apertura</label>
                    <input
                      type="text"
                      value={formData.horarioApertura}
                      onChange={(e) => setFormData({ ...formData, horarioApertura: e.target.value })}
                      placeholder="06:00"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Horario Cierre</label>
                    <input
                      type="text"
                      value={formData.horarioCierre}
                      onChange={(e) => setFormData({ ...formData, horarioCierre: e.target.value })}
                      placeholder="22:00"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>
                </div>
              </div>

              {/* Responsable & WhatsApp */}
              <div className="space-y-3 pt-2">
                <h4 className="font-extrabold text-[#18243E] border-b border-slate-100 pb-1 text-xs uppercase tracking-wider">
                  Administrador y Contacto
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Administrador Responsable
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.adminResponsable}
                      onChange={(e) =>
                        setFormData({ ...formData, adminResponsable: e.target.value })
                      }
                      placeholder="Ej. Carlos Morales (Admin Sede)"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Teléfono WhatsApp
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.telefonoWhatsapp}
                      onChange={(e) =>
                        setFormData({ ...formData, telefonoWhatsapp: e.target.value })
                      }
                      placeholder="+507 6821-4490"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>
                </div>
              </div>

              {/* Datos de Cobro Directo (Requirement 4) */}
              <div className="space-y-3 pt-2">
                <h4 className="font-extrabold text-[#18243E] border-b border-slate-100 pb-1 text-xs uppercase tracking-wider">
                  Datos de Cobro Directo (Yappy y Banco)
                </h4>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    Instrucciones de Pago para el Jugador
                  </label>
                  <textarea
                    rows={2}
                    value={formData.instruccionesPago}
                    onChange={(e) =>
                      setFormData({ ...formData, instruccionesPago: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Directorio Comercial Yappy
                    </label>
                    <input
                      type="text"
                      value={formData.datosYappy.nombreDirectorio}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          datosYappy: { ...formData.datosYappy, nombreDirectorio: e.target.value },
                        })
                      }
                      placeholder="@TenisClubPanama"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Celular Demostrativo Yappy
                    </label>
                    <input
                      type="text"
                      value={formData.datosYappy.telefono}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          datosYappy: { ...formData.datosYappy, telefono: e.target.value },
                        })
                      }
                      placeholder="+507 6821-4490"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Entidad Bancaria</label>
                    <input
                      type="text"
                      value={formData.datosBanco.banco}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          datosBanco: { ...formData.datosBanco, banco: e.target.value },
                        })
                      }
                      placeholder="Banco General"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">No. de Cuenta Demo</label>
                    <input
                      type="text"
                      value={formData.datosBanco.numeroCuenta}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          datosBanco: { ...formData.datosBanco, numeroCuenta: e.target.value },
                        })
                      }
                      placeholder="03-72-01-098234-1"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Titular de la Cuenta</label>
                    <input
                      type="text"
                      value={formData.datosBanco.titular}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          datosBanco: { ...formData.datosBanco, titular: e.target.value },
                        })
                      }
                      placeholder="Tenis Club Panamá S.A."
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">RUC Ficticio</label>
                    <input
                      type="text"
                      value={formData.datosBanco.ruc}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          datosBanco: { ...formData.datosBanco, ruc: e.target.value },
                        })
                      }
                      placeholder="155698234-2-2021"
                      className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#1E2B45]"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingSede(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] font-extrabold text-xs shadow-sm"
                >
                  {editingSede ? 'Guardar Cambios' : 'Registrar Sede'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
