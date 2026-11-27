import React, { useState } from 'react';
import {
  BarChart3,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  Filter,
  Layers,
  MapPin,
  Printer,
  Table,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const AdminReportsView: React.FC = () => {
  const { state, showToast } = useApp();

  const [datePeriod, setDatePeriod] = useState<'HOY' | 'SEMANA' | 'MES' | 'TODO'>('MES');
  const [selectedSedeId, setSelectedSedeId] = useState<string>('ALL');

  // Filtered reservations based strictly on period & sede
  const filteredReservas = state.reservas.filter((r) => {
    if (selectedSedeId !== 'ALL' && r.sedeId !== selectedSedeId) return false;

    if (datePeriod === 'HOY') {
      return r.fecha === '2026-11-27';
    } else if (datePeriod === 'SEMANA') {
      return r.fecha >= '2026-11-27' && r.fecha <= '2026-12-03';
    } else if (datePeriod === 'MES') {
      return r.fecha.startsWith('2026-11') || r.fecha.startsWith('2026-12');
    }
    return true;
  });

  // 1. Total reservas por período
  const totalReservasPeriodo = filteredReservas.length;

  // 2. Ingresos confirmados (suma real de totalPagado de pagos aprobados)
  const ingresosConfirmadosTotal = filteredReservas
    .filter((r) => r.pagoEstado === 'Aprobado')
    .reduce((sum, r) => sum + r.totalPagado, 0);

  // 3. Pagos pendientes de validación
  const reservasPendientes = filteredReservas.filter(
    (r) => r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente'
  );
  const totalMontoPendiente = reservasPendientes.reduce((sum, r) => sum + r.totalPagado, 0);

  // 4. Ocupación de canchas
  const relevantCanchas = state.canchas.filter(
    (c) => selectedSedeId === 'ALL' || c.sedeId === selectedSedeId
  );
  const totalSlotsCapacity = Math.max(1, relevantCanchas.length * 10);
  const confirmedOrPendingSlots = filteredReservas.filter(
    (r) => r.estado === 'Confirmada' || r.estado === 'Pendiente de validación'
  ).length;
  const promedioOcupacion = Math.min(
    100,
    Math.round((confirmedOrPendingSlots / totalSlotsCapacity) * 100)
  );

  // Breakdown by Sede
  const sedesReport = state.sedes.map((s) => {
    const sedeReservas = filteredReservas.filter((r) => r.sedeId === s.id);
    const confirmadas = sedeReservas.filter((r) => r.pagoEstado === 'Aprobado');
    const ingresos = confirmadas.reduce((sum, r) => sum + r.totalPagado, 0);
    const canchasCount = state.canchas.filter((c) => c.sedeId === s.id).length;
    const pendientes = sedeReservas.filter(
      (r) => r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente'
    );

    return {
      sede: s,
      totalReservas: sedeReservas.length,
      confirmadasCount: confirmadas.length,
      pendientesCount: pendientes.length,
      ingresosConfirmados: ingresos,
      canchasCount,
    };
  });

  // Export CSV
  const handleExportCSV = () => {
    const headers = [
      'Sede',
      'Canchas',
      'TotalReservasPeriodo',
      'ReservasConfirmadas',
      'ReservasPendientes',
      'IngresosConfirmados_Balboas',
    ];
    const rows = sedesReport.map((sr) => [
      `"${sr.sede.nombre}"`,
      sr.canchasCount,
      sr.totalReservas,
      sr.confirmadasCount,
      sr.pendientesCount,
      sr.ingresosConfirmados.toFixed(2),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `reporte_essential_2k_${datePeriod.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Reporte CSV exportado exitosamente');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
              Ingresos y Reportes
            </h1>
            <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-800 text-[10px] font-extrabold uppercase">
              Essential 2K
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Métricas básicas de reservas por período, ingresos confirmados por sede y ocupación deportiva.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#18243E] text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-600" />
            <span>Descargar CSV</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#18243E] text-xs font-bold transition shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Period Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
          {[
            { id: 'HOY', label: 'Hoy (27 Nov)' },
            { id: 'SEMANA', label: 'Esta Semana' },
            { id: 'MES', label: 'Mes en Curso (Nov-Dic)' },
            { id: 'TODO', label: 'Todo el Historial' },
          ].map((period) => (
            <button
              key={period.id}
              type="button"
              onClick={() => setDatePeriod(period.id as any)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                datePeriod === period.id
                  ? 'bg-[#18243E] text-white shadow-xs'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>

        {/* Sede Selector */}
        <div className="flex items-center gap-2">
          <select
            value={selectedSedeId}
            onChange={(e) => setSelectedSedeId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45] focus:outline-none focus:ring-2 focus:ring-[#ACD638]"
          >
            <option value="ALL">Todas las Sedes ({state.sedes.length})</option>
            {state.sedes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4 BASIC REQUIRED REPORT METRICS (Strictly Calculated from Demo State) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Reservas por período */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              Reservas en el Período
            </span>
            <Calendar className="w-4 h-4 text-[#273758]" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tabular-nums">
            {totalReservasPeriodo}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Turnos agendados en este filtro
          </div>
        </div>

        {/* 2. Ingresos confirmados */}
        <div className="bg-white rounded-2xl p-5 border border-emerald-200 shadow-xs bg-[#FAFDF5]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-[#2E4B0A] uppercase tracking-wide">
              Ingresos Confirmados
            </span>
            <DollarSign className="w-4 h-4 text-[#5E8210]" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tabular-nums">
            B/. {ingresosConfirmadosTotal.toFixed(2)}
          </div>
          <div className="text-[11px] text-emerald-700 font-bold mt-1">
            Validado en cuentas de los clubes
          </div>
        </div>

        {/* 3. Ocupación de canchas */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">
              Ocupación de Canchas
            </span>
            <TrendingUp className="w-4 h-4 text-[#273758]" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1E2B45] tabular-nums">
            {promedioOcupacion}%
          </div>
          <div className="text-[11px] text-slate-400 mt-1">
            Slots ocupados vs. capacidad
          </div>
        </div>

        {/* 4. Pagos pendientes de validación */}
        <div className="bg-white rounded-2xl p-5 border border-amber-300 shadow-xs bg-amber-50/25">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-amber-800 uppercase tracking-wide">
              Pagos por Validar
            </span>
            <Clock className="w-4 h-4 text-amber-700" />
          </div>
          <div className="mt-2 text-2xl sm:text-3xl font-extrabold text-amber-900 tabular-nums">
            {reservasPendientes.length}
          </div>
          <div className="text-[11px] text-amber-700 font-semibold mt-1">
            B/. {totalMontoPendiente.toFixed(2)} por ingresar
          </div>
        </div>
      </div>

      {/* TABLE: INGRESOS CONFIRMADOS POR SEDE */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-[#1E2B45] flex items-center gap-2">
              <Table className="w-4 h-4 text-[#5E8210]" />
              <span>Desglose de Ingresos Confirmados por Sede</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Cada sede recibe directamente sus pagos sin retenciones de la plataforma.
            </p>
          </div>
          <span className="text-xs font-extrabold text-[#5E8210]">
            Total: B/. {ingresosConfirmadosTotal.toFixed(2)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase">
                <th className="py-2.5">Sede / Instalación</th>
                <th className="py-2.5">Tipo</th>
                <th className="py-2.5 text-center">Canchas</th>
                <th className="py-2.5 text-center">Turnos Agendados</th>
                <th className="py-2.5 text-center">Pagos Validados</th>
                <th className="py-2.5 text-center">Pagos en Revisión</th>
                <th className="py-2.5 text-right">Recaudación Confirmada</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {sedesReport.map((sr) => (
                <tr key={sr.sede.id} className="hover:bg-slate-50 transition">
                  <td className="py-3 font-extrabold text-[#18243E]">{sr.sede.nombre}</td>
                  <td className="py-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        sr.sede.tipo === 'Privada'
                          ? 'bg-[#18243E]/10 text-[#18243E]'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {sr.sede.tipo}
                    </span>
                  </td>
                  <td className="py-3 text-center">{sr.canchasCount}</td>
                  <td className="py-3 text-center">{sr.totalReservas}</td>
                  <td className="py-3 text-center text-emerald-700 font-bold">
                    {sr.confirmadasCount}
                  </td>
                  <td className="py-3 text-center text-amber-700 font-bold">
                    {sr.pendientesCount}
                  </td>
                  <td className="py-3 text-right font-extrabold text-[#18243E] tabular-nums text-sm">
                    B/. {sr.ingresosConfirmados.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* TABLE: OCUPACIÓN DE CANCHAS */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-[#1E2B45] flex items-center gap-2">
              <Trophy className="w-4 h-4 text-[#5E8210]" />
              <span>Ocupación de Canchas en el Período</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Turnos confirmados y en proceso por cancha
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase">
                <th className="py-2.5">Cancha</th>
                <th className="py-2.5">Sede</th>
                <th className="py-2.5">Superficie</th>
                <th className="py-2.5 text-center">Tarifa Base</th>
                <th className="py-2.5 text-center">Turnos en Período</th>
                <th className="py-2.5 text-right">Estado Actual</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {relevantCanchas.map((cancha) => {
                const sede = state.sedes.find((s) => s.id === cancha.sedeId);
                const courtBookings = filteredReservas.filter((r) => r.canchaId === cancha.id);

                return (
                  <tr key={cancha.id} className="hover:bg-slate-50 transition">
                    <td className="py-3 font-extrabold text-[#18243E]">{cancha.nombre}</td>
                    <td className="py-3 text-slate-600">{sede?.nombre || 'Sede'}</td>
                    <td className="py-3 text-slate-600">{cancha.superficie}</td>
                    <td className="py-3 text-center font-bold text-[#5E8210]">
                      B/. {cancha.precioHora.toFixed(2)}/h
                    </td>
                    <td className="py-3 text-center font-bold">{courtBookings.length} turnos</td>
                    <td className="py-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          cancha.estado === 'Disponible'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {cancha.estado}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
