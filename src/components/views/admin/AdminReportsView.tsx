import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  DollarSign,
  Download,
  Lock,
  Printer,
  Table,
  TrendingUp,
  Trophy,
  Users,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';
import { computeRetentionMetrics, formatUSD } from '../../../utils/tennisLogic';

export const AdminReportsView: React.FC = () => {
  const { state, currentUser, activeSede, showToast } = useApp();

  const [datePeriod, setDatePeriod] = useState<'HOY' | 'SEMANA' | 'MES' | 'TODO'>('TODO');
  const [selectedSedeId, setSelectedSedeId] = useState<string>(
    currentUser.rol === 'superadmin' || currentUser.rol === 'finanzas' ? 'ALL' : activeSede.id
  );

  const effectiveSede =
    currentUser.rol === 'superadmin' || currentUser.rol === 'finanzas'
      ? selectedSedeId
      : activeSede.id;

  const filteredReservas = state.reservas.filter((r) => {
    if (effectiveSede !== 'ALL' && r.sedeId !== effectiveSede) return false;
    if (datePeriod === 'HOY') return r.fecha === '2026-11-27';
    if (datePeriod === 'SEMANA') return r.fecha >= '2026-11-27' && r.fecha <= '2026-12-03';
    if (datePeriod === 'MES') return r.fecha.startsWith('2026-11') || r.fecha.startsWith('2026-12');
    return true;
  });

  const totalReservasPeriodo = filteredReservas.length;
  const ingresosConfirmadosTotal = filteredReservas
    .filter((r) => r.pagoEstado === 'Aprobado')
    .reduce((sum, r) => sum + r.totalPagado, 0);

  const reservasPendientes = filteredReservas.filter(
    (r) => r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente'
  );
  const totalMontoPendiente = reservasPendientes.reduce((sum, r) => sum + r.totalPagado, 0);

  const relevantCanchas = state.canchas.filter(
    (c) => effectiveSede === 'ALL' || c.sedeId === effectiveSede
  );
  const totalSlotsCapacity = Math.max(1, relevantCanchas.length * 10);
  const confirmedOrPendingSlots = filteredReservas.filter(
    (r) => r.estado === 'Confirmada' || r.estado === 'Pendiente de validación'
  ).length;
  const promedioOcupacion = Math.min(
    100,
    Math.round((confirmedOrPendingSlots / totalSlotsCapacity) * 100)
  );

  // Real retention excluding test accounts ('Prueba')
  const retention = computeRetentionMetrics(
    state.usuarios,
    state.reservas
  );

  const sedesReport = state.sedes
    .filter((s) => effectiveSede === 'ALL' || s.id === effectiveSede)
    .map((s) => {
      const sedeReservas = filteredReservas.filter((r) => r.sedeId === s.id);
      const confirmadas = sedeReservas.filter((r) => r.pagoEstado === 'Aprobado');
      const ingresos = confirmadas.reduce((sum, r) => sum + r.totalPagado, 0);
      const canchasCount = state.canchas.filter((c) => c.sedeId === s.id).length;
      const pendientes = sedeReservas.filter(
        (r) => r.estado === 'Pendiente de validación' || r.pagoEstado === 'Pendiente'
      );
      const partidosConfirmados = state.resultados.filter(
        (res) => res.sedeId === s.id && res.estado === 'Confirmado'
      ).length;
      const clasesSede = state.clases.filter((cl) => cl.sedeId === s.id).length;

      return {
        sede: s,
        totalReservas: sedeReservas.length,
        confirmadasCount: confirmadas.length,
        pendientesCount: pendientes.length,
        ingresosConfirmados: ingresos,
        canchasCount,
        partidosConfirmados,
        clasesSede,
      };
    });

  const handleExportCSV = () => {
    const headers = [
      'Sede',
      'Canchas',
      'TotalReservasPeriodo',
      'ReservasConfirmadas',
      'ReservasPendientes',
      'PartidosConfirmados',
      'Clases',
      'IngresosConfirmados_USD',
    ];
    const rows = sedesReport.map((sr) => [
      `"${sr.sede.nombre}"`,
      sr.canchasCount,
      sr.totalReservas,
      sr.confirmadasCount,
      sr.pendientesCount,
      sr.partidosConfirmados,
      sr.clasesSede,
      sr.ingresosConfirmados.toFixed(2),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute(
      'download',
      `reporte_essential_usd_${datePeriod.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Reporte CSV en USD exportado');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-3xl font-extrabold text-[#1E2B45] tracking-tight">
            Ingresos, Actividad y Retención (USD)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Ingresos validados por sede, ocupación de canchas, actividad deportiva y retención real sin cuentas de prueba.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#18243E] text-xs font-bold cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>CSV (USD)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-[#18243E] text-xs font-bold cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir</span>
          </button>
        </div>
      </div>

      {currentUser.rol === 'finanzas' && (
        <div className="p-3 rounded-2xl bg-slate-100 border border-slate-200 text-xs text-slate-700 flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#273758] shrink-0" />
          <span>
            Perfil de Finanzas: acceso restringido a ingresos, tasas y métricas agregadas sin notas deportivas privadas.
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {[
            { id: 'HOY', label: 'Hoy (27 Nov)' },
            { id: 'SEMANA', label: '7 días' },
            { id: 'MES', label: 'Mes (Nov-Dic)' },
            { id: 'TODO', label: 'Todo' },
          ].map((period) => (
            <button
              key={period.id}
              type="button"
              onClick={() => setDatePeriod(period.id as 'HOY' | 'SEMANA' | 'MES' | 'TODO')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                datePeriod === period.id
                  ? 'bg-[#18243E] text-white'
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              {period.label}
            </button>
          ))}
        </div>

        {(currentUser.rol === 'superadmin' || currentUser.rol === 'finanzas') && (
          <select
            value={selectedSedeId}
            onChange={(e) => setSelectedSedeId(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-[#1E2B45]"
          >
            <option value="ALL">Todas las Sedes ({state.sedes.length})</option>
            {state.sedes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nombre}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Reservas</span>
            <Calendar className="w-4 h-4 text-[#273758]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {totalReservasPeriodo}
          </div>
          <span className="text-[11px] text-slate-400">Turnos en período</span>
        </div>

        <div className="rounded-2xl p-4 border border-emerald-200 bg-[#FAFDF5]">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#2E4B0A] uppercase">Confirmados</span>
            <DollarSign className="w-4 h-4 text-[#5E8210]" />
          </div>
          <div className="mt-2 text-xl sm:text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {formatUSD(ingresosConfirmadosTotal, false)}
          </div>
          <span className="text-[11px] text-emerald-700 font-bold">USD directo en sedes</span>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Ocupación</span>
            <TrendingUp className="w-4 h-4 text-[#273758]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {promedioOcupacion}%
          </div>
          <span className="text-[11px] text-slate-400">Capacidad de canchas</span>
        </div>

        <div className="rounded-2xl p-4 border border-amber-300 bg-amber-50/25">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-800 uppercase">Por Validar</span>
            <Clock className="w-4 h-4 text-amber-700" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-amber-900 tabular-nums">
            {reservasPendientes.length}
          </div>
          <span className="text-[11px] text-amber-700 font-semibold tabular-nums">
            {formatUSD(totalMontoPendiente)}
          </span>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white rounded-2xl p-4 border border-slate-200">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase">Retención Real</span>
            <Users className="w-4 h-4 text-[#5E8210]" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#1E2B45] tabular-nums">
            {retention.retencionPct}%
          </div>
          <span className="text-[11px] text-slate-500">
            {retention.jugadoresRecurrentes}/{retention.jugadoresReales} recurrentes (sin QA)
          </span>
        </div>
      </div>

      {/* Table: Sede Breakdown */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <div>
            <h3 className="text-base font-extrabold text-[#1E2B45] flex items-center gap-2">
              <Table className="w-4 h-4 text-[#5E8210]" />
              <span>Ingresos y Actividad Deportiva por Sede</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Cobro directo sin intermediación financiera en USD
            </p>
          </div>
          <span className="text-xs font-extrabold text-[#5E8210] tabular-nums">
            Total: {formatUSD(ingresosConfirmadosTotal)}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase">
                <th className="py-2.5">Sede</th>
                <th className="py-2.5 text-center">Canchas</th>
                <th className="py-2.5 text-center">Reservas</th>
                <th className="py-2.5 text-center">Partidos Conf.</th>
                <th className="py-2.5 text-center">Clases</th>
                <th className="py-2.5 text-right">Recaudación USD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {sedesReport.map((sr) => (
                <tr key={sr.sede.id} className="hover:bg-slate-50">
                  <td className="py-3 font-extrabold text-[#18243E]">{sr.sede.nombre}</td>
                  <td className="py-3 text-center tabular-nums">{sr.canchasCount}</td>
                  <td className="py-3 text-center tabular-nums">{sr.totalReservas}</td>
                  <td className="py-3 text-center tabular-nums">{sr.partidosConfirmados}</td>
                  <td className="py-3 text-center tabular-nums">{sr.clasesSede}</td>
                  <td className="py-3 text-right font-extrabold text-[#18243E] tabular-nums text-sm">
                    {formatUSD(sr.ingresosConfirmados)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Table: Courts */}
      <div className="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-slate-100">
          <h3 className="text-base font-extrabold text-[#1E2B45] flex items-center gap-2">
            <Trophy className="w-4 h-4 text-[#5E8210]" />
            <span>Uso por Cancha en el Período</span>
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-bold text-slate-400 uppercase">
                <th className="py-2.5">Cancha</th>
                <th className="py-2.5">Sede</th>
                <th className="py-2.5 text-center">Tarifa USD</th>
                <th className="py-2.5 text-center">Turnos</th>
                <th className="py-2.5 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {relevantCanchas.map((cancha) => {
                const sede = state.sedes.find((s) => s.id === cancha.sedeId);
                const courtBookings = filteredReservas.filter((r) => r.canchaId === cancha.id);
                return (
                  <tr key={cancha.id} className="hover:bg-slate-50">
                    <td className="py-3 font-extrabold text-[#18243E]">{cancha.nombre}</td>
                    <td className="py-3 text-slate-600">{sede?.nombre}</td>
                    <td className="py-3 text-center font-bold text-[#5E8210] tabular-nums">
                      {formatUSD(cancha.precioHora, false)}/h
                    </td>
                    <td className="py-3 text-center font-bold tabular-nums">
                      {courtBookings.length}
                    </td>
                    <td className="py-3 text-right">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-extrabold ${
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
