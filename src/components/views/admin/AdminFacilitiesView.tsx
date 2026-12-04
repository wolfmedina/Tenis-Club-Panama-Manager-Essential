import React, { useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Edit2,
  MapPin,
  Plus,
  Search,
  Shield,
  Smartphone,
  Trash2,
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
  const { state, currentUser, createSede, updateSede, deleteSede, switchSede, activeSede } = useApp();

  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingSede, setEditingSede] = useState<Sede | null>(null);
  const canManageOrgs = currentUser.rol === 'superadmin';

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

  const visibleSedes = state.sedes.filter((s) => {
    if (!canManageOrgs && currentUser.autorizadoSedes && !currentUser.autorizadoSedes.includes(s.id)) {
      return false;
    }
    if (
      search &&
      !s.nombre.toLowerCase().includes(search.toLowerCase()) &&
      !s.distrito.toLowerCase().includes(search.toLowerCase()) &&
      !s.adminResponsable.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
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
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Sedes e Instalaciones
            </h1>
            <span className="px-2.5 py-0.5 rounded-md bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase tabular-nums">
              {state.sedes.length} / {state.politicas.maxSedesEssential} Sedes
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Organizaciones, responsables por sede, cuentas Yappy y transferencia bancaria directa en USD.
          </p>
        </div>

        {canManageOrgs && (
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
                instruccionesPago: 'Pagar en USD con Yappy o ACH. Adjuntar número de comprobante.',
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
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ACD638] hover:bg-[#9ec82f] text-[#16223B] text-xs font-extrabold shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Agregar Sede</span>
          </button>
        )}
      </div>

      {/* Filter & Policy Strip */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="p-4 rounded-2xl bg-[#18243E] text-white flex items-center gap-3 flex-1">
          <div className="w-9 h-9 rounded-xl bg-[#ACD638] text-[#18243E] flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-white">Autonomía de Cobro Directo en USD</h4>
            <p className="text-[11px] text-slate-300">
              Cada sede recibe directamente el 100% de sus reservas vía Yappy o ACH sin monedero ni retención central.
            </p>
          </div>
        </div>

        <div className="relative md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar sede o distrito..."
            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-[#1E2B45]"
          />
        </div>
      </div>

      {/* Facilities Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {visibleSedes.map((sede) => {
          const courtsInSede = state.canchas.filter((c) => c.sedeId === sede.id);
          const org = state.organizaciones.find((o) => o.id === sede.organizacionId);
          const isActiveSelected = sede.id === activeSede.id;

          return (
            <div
              key={sede.id}
              className={`bg-white rounded-3xl border overflow-hidden shadow-xs flex flex-col justify-between ${
                isActiveSelected ? 'border-[#ACD638] ring-2 ring-[#ACD638]/40' : 'border-slate-200'
              }`}
            >
              <div>
                <div className="h-44 w-full relative overflow-hidden bg-slate-900">
                  <img
                    src={sede.fotografiaUrl || '/assets/photos/privadas/privada_01.webp'}
                    alt={sede.nombre}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

                  <div className="absolute top-3 left-3">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        sede.tipo === 'Privada'
                          ? 'bg-[#18243E]/85 text-[#ACD638]'
                          : 'bg-emerald-800/85 text-white'
                      }`}
                    >
                      {sede.tipo}
                    </span>
                  </div>

                  {isActiveSelected && (
                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-0.5 rounded bg-[#ACD638] text-[#16223B] text-[10px] font-extrabold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        Sede Activa
                      </span>
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="text-base font-extrabold leading-tight truncate">{sede.nombre}</h3>
                    <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-0.5 truncate">
                      <MapPin className="w-3 h-3 text-[#ACD638] shrink-0" />
                      {sede.direccion}
                    </p>
                  </div>
                </div>

                <div className="p-5 space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-bold block">
                        Canchas
                      </span>
                      <strong className="text-sm font-extrabold text-[#18243E] tabular-nums">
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

                  <div className="space-y-1.5 border-b border-slate-100 pb-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Organización:</span>
                      <strong className="text-[#18243E] truncate">{org?.nombre || 'Club Demo'}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">Responsable:</span>
                      <strong className="text-[#18243E] truncate">{sede.adminResponsable}</strong>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-slate-500">WhatsApp Sede:</span>
                      <strong className="text-emerald-700 font-mono">{sede.telefonoWhatsapp}</strong>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
                      Cuentas de Cobro Directo (Demo)
                    </span>
                    <div className="p-2.5 rounded-xl bg-[#FAFDF5] border border-[#ACD638]/40 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <Smartphone className="w-4 h-4 text-[#5E8210] shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[10px] text-slate-400 block font-bold">Yappy</span>
                          <span className="font-extrabold text-[#2E4B0A] truncate block">
                            {sede.datosYappy?.nombreDirectorio || '@Sede'}
                          </span>
                        </div>
                      </div>
                      <span className="text-[11px] font-mono text-slate-600 shrink-0">
                        {sede.datosYappy?.telefono}
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <CreditCard className="w-4 h-4 text-[#273758] shrink-0" />
                        <div className="min-w-0">
                          <span className="text-[10px] text-slate-400 block font-bold truncate">
                            {sede.datosBanco?.banco} · {sede.datosBanco?.tipoCuenta}
                          </span>
                          <span className="font-mono font-bold text-[#18243E] text-[11px]">
                            {sede.datosBanco?.numeroCuenta}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => switchSede(sede.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    isActiveSelected
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-white hover:bg-slate-200 text-slate-700 border border-slate-200'
                  }`}
                >
                  {isActiveSelected ? 'Sede Activa' : 'Seleccionar'}
                </button>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditModal(sede)}
                    className="p-2 rounded-xl bg-white hover:bg-slate-200 text-slate-600 border border-slate-200 cursor-pointer"
                    title="Editar Sede"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {canManageOrgs && state.sedes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => deleteSede(sede.id)}
                      className="p-2 rounded-xl bg-white hover:bg-rose-50 text-rose-500 border border-slate-200 cursor-pointer"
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

      {/* Create / Edit Sede Modal */}
      {(showCreateModal || editingSede) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 sm:p-4 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full max-w-[95vw] shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 bg-[#18243E] text-white flex items-center justify-between shrink-0">
              <h3 className="text-sm font-extrabold uppercase tracking-wide">
                {editingSede ? 'Editar Sede' : 'Crear Nueva Sede'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowCreateModal(false);
                  setEditingSede(null);
                }}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={editingSede ? handleUpdateSubmit : handleCreateSubmit}
              className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs"
            >
              <div>
                <label className="font-bold text-slate-700 block mb-1">Nombre</label>
                <input
                  type="text"
                  required
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tipo</label>
                  <select
                    value={formData.tipo}
                    onChange={(e) =>
                      setFormData({ ...formData, tipo: e.target.value as 'Pública' | 'Privada' })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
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
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Dirección</label>
                  <input
                    type="text"
                    required
                    value={formData.direccion}
                    onChange={(e) => setFormData({ ...formData, direccion: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Fotografía</label>
                <select
                  value={formData.fotografiaUrl}
                  onChange={(e) => setFormData({ ...formData, fotografiaUrl: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  {PHOTO_OPTIONS.map((opt) => (
                    <option key={opt.url} value={opt.url}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Responsable</label>
                  <input
                    type="text"
                    required
                    value={formData.adminResponsable}
                    onChange={(e) => setFormData({ ...formData, adminResponsable: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">WhatsApp Sede</label>
                  <input
                    type="text"
                    required
                    value={formData.telefonoWhatsapp}
                    onChange={(e) => setFormData({ ...formData, telefonoWhatsapp: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Directorio Yappy</label>
                  <input
                    type="text"
                    value={formData.datosYappy.nombreDirectorio}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        datosYappy: { ...formData.datosYappy, nombreDirectorio: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cuenta Bancaria Demo</label>
                  <input
                    type="text"
                    value={formData.datosBanco.numeroCuenta}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        datosBanco: { ...formData.datosBanco, numeroCuenta: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false);
                    setEditingSede(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-bold cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#ACD638] text-[#16223B] font-extrabold cursor-pointer"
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
