'use client';

import React, { useState, useMemo } from 'react';
import { supabase } from '@/lib/supabaseClient';
import {
  Loader2,
  Trash2,
  ShoppingBag,
  Scissors,
  Wrench,
  Pencil,
  Save,
  X,
} from 'lucide-react';

export default function VentasView({
  ventas = [],
  productos = [],
  cotizaciones = [],
  recargar,
}) {
  const [modoRegistro, setModoRegistro] = useState('articulo');
  const [idProd, setIdProd] = useState('');

  const [nombreServicio, setNombreServicio] = useState('');
  const [tarifaServicio, setTarifaServicio] = useState('');
  const [idServicioSel, setIdServicioSel] = useState('');

  const [cantidad, setCantidad] = useState(1);
  const [cliente, setCliente] = useState('');
  const [guardando, setGuardando] = useState(false);

  const [filtroRubro, setFiltroRubro] = useState('todos');

  // Edición de servicio fijo guardado
  const [servicioEditando, setServicioEditando] = useState(null);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);

  const prodSel = productos.find((p) => p.id === idProd);

  const serviciosGuardados = useMemo(
    () =>
      productos
        .filter((p) => (p.categoria || '').toLowerCase() === 'servicio')
        .sort((a, b) =>
          (a.nombre || '').localeCompare(b.nombre || '', 'es', { sensitivity: 'base' })
        ),
    [productos]
  );

  const registrarVenta = async (e) => {
    e.preventDefault();
    const cant = Math.max(1, parseInt(cantidad, 10) || 1);

    if (modoRegistro === 'articulo') {
      if (!prodSel) return;
      if (cant > Number(prodSel.stock)) {
        alert(`Solo hay ${prodSel.stock} unidad(es) en stock.`);
        return;
      }

      const precioUnit = Number(prodSel.precio_venta) || 0;
      const costoUnit = Number(prodSel.costo_total) || 0;
      const total = precioUnit * cant;
      const ganancia = (precioUnit - costoUnit) * cant;

      setGuardando(true);
      const { error: errV } = await supabase.from('ventas').insert([
        {
          id_producto: prodSel.id,
          nombre_producto: prodSel.nombre,
          categoria: prodSel.categoria || 'Artículo',
          cantidad: cant,
          precio_unitario: precioUnit,
          costo_unitario: costoUnit,
          total_venta: total,
          ganancia_neta: ganancia,
          cliente: cliente.trim() || null,
        },
      ]);

      if (errV) {
        setGuardando(false);
        alert('Error al registrar venta: ' + errV.message);
        return;
      }

      await supabase
        .from('productos_venta')
        .update({ stock: Math.max(0, Number(prodSel.stock) - cant) })
        .eq('id', prodSel.id);

      setIdProd('');
    } else {
      const nom = nombreServicio.trim();
      const precioUnit = Number(tarifaServicio) || 0;
      if (!nom || precioUnit <= 0) {
        alert('Escribe el nombre del servicio y una tarifa mayor a 0.');
        return;
      }
      const total = precioUnit * cant;

      setGuardando(true);
      const { error: errS } = await supabase.from('ventas').insert([
        {
          id_producto: idServicioSel || null,
          nombre_producto: nom,
          categoria: 'Servicio',
          cantidad: cant,
          precio_unitario: precioUnit,
          costo_unitario: 0,
          total_venta: total,
          ganancia_neta: total,
          cliente: cliente.trim() || null,
        },
      ]);

      if (errS) {
        setGuardando(false);
        alert('Error al registrar servicio: ' + errS.message);
        return;
      }

      setIdServicioSel('');
      setNombreServicio('');
      setTarifaServicio('');
    }

    setCantidad(1);
    setCliente('');
    setGuardando(false);
    recargar();
  };

  const guardarEdicionServicio = async (e) => {
    e.preventDefault();
    if (!servicioEditando) return;
    setGuardandoEdicion(true);
    const { error } = await supabase
      .from('productos_venta')
      .update({
        nombre: servicioEditando.nombre.trim(),
        precio_venta: Number(servicioEditando.precio_venta) || 0,
        costo_total: Number(servicioEditando.costo_total) || 0,
        visible_tienda: false,
      })
      .eq('id', servicioEditando.id);

    setGuardandoEdicion(false);
    if (error) {
      alert('Error al actualizar el servicio: ' + error.message);
    } else {
      setServicioEditando(null);
      recargar();
    }
  };

  const eliminarServicioGuardado = async (srv) => {
    if (!window.confirm(`¿Eliminar el servicio fijo "${srv.nombre}"?`)) return;
    await supabase.from('productos_venta').delete().eq('id', srv.id);
    if (idServicioSel === srv.id) {
      setIdServicioSel('');
      setNombreServicio('');
      setTarifaServicio('');
    }
    recargar();
  };

  const eliminarVenta = async (id) => {
    if (!window.confirm('¿Eliminar este registro de venta? (No devuelve el stock automáticamente)')) {
      return;
    }
    await supabase.from('ventas').delete().eq('id', id);
    recargar();
  };

  const registrosUnificados = useMemo(() => {
    const listaVentas = (ventas || []).map((v) => {
      const esServicio = (v.categoria || '').toLowerCase() === 'servicio';
      return {
        uid: `v-${v.id}`,
        idOriginal: v.id,
        origen: 'ventas',
        rubro: esServicio ? 'servicio' : 'articulo',
        etiquetaRubro: esServicio ? 'Servicio' : 'Artículo',
        fecha: v.fecha,
        concepto: v.nombre_producto,
        subtexto: v.categoria || '',
        cliente: v.cliente || '—',
        cantidad: v.cantidad || 1,
        total: Number(v.total_venta) || 0,
        ganancia: Number(v.ganancia_neta) || 0,
      };
    });

    const listaMedida = (cotizaciones || [])
      .filter((c) => (c.estado || '').toLowerCase() === 'cobrado')
      .map((c) => ({
        uid: `c-${c.id_cotizacion}`,
        idOriginal: c.id_cotizacion,
        origen: 'cotizaciones',
        rubro: 'medida',
        etiquetaRubro: 'A medida',
        fecha: c.fecha,
        concepto: `Pedido ${c.id_cotizacion}`,
        subtexto: 'Confección / Atelier',
        cliente: c.cliente || '—',
        cantidad: 1,
        total: Number(c.total_venta) || 0,
        ganancia: Number(c.ganancia_local) || 0,
      }));

    return [...listaVentas, ...listaMedida].sort(
      (a, b) => new Date(b.fecha || 0) - new Date(a.fecha || 0)
    );
  }, [ventas, cotizaciones]);

  const registrosFiltrados = useMemo(() => {
    if (filtroRubro === 'todos') return registrosUnificados;
    return registrosUnificados.filter((r) => r.rubro === filtroRubro);
  }, [registrosUnificados, filtroRubro]);

  const totalGeneral = registrosFiltrados.reduce((a, r) => a + r.total, 0);
  const gananciaGeneral = registrosFiltrados.reduce((a, r) => a + r.ganancia, 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold">Ventas e Ingresos</h2>
        <p className="text-xs text-stone-500">
          Registra artículos de tienda, servicios de tarifa fija (ocultos de la web) y consulta tus prendas a medida cobradas.
        </p>
      </div>

      {/* Selector de tipo de registro */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setModoRegistro('articulo')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
            modoRegistro === 'articulo'
              ? 'bg-stone-900 text-white border-stone-900'
              : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" /> Venta de Artículo (Tienda)
        </button>
        <button
          type="button"
          onClick={() => setModoRegistro('servicio')}
          className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-1.5 transition ${
            modoRegistro === 'servicio'
              ? 'bg-sky-700 text-white border-sky-700'
              : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" /> Servicio (Tarifa fija)
        </button>
      </div>

      {/* Formulario dinámico */}
      <form
        onSubmit={registrarVenta}
        className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        {modoRegistro === 'articulo' ? (
          <select
            required
            value={idProd}
            onChange={(e) => setIdProd(e.target.value)}
            className="md:col-span-2 px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="">Seleccionar producto en stock...</option>
            {productos
              .filter(
                (p) =>
                  Number(p.stock) > 0 &&
                  (p.categoria || '').toLowerCase() !== 'servicio'
              )
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} ({p.stock} disp.) — C$ {Number(p.precio_venta).toFixed(2)}
                </option>
              ))}
          </select>
        ) : (
          <>
            <select
              value={idServicioSel}
              onChange={(e) => {
                const val = e.target.value;
                setIdServicioSel(val);
                const srv = serviciosGuardados.find((s) => s.id === val);
                if (srv) {
                  setNombreServicio(srv.nombre);
                  setTarifaServicio(String(Number(srv.precio_venta || 0)));
                }
              }}
              className="md:col-span-2 px-3 py-2 border border-sky-300 bg-sky-50/40 rounded-xl text-sm"
            >
              <option value="">Elegir servicio guardado...</option>
              {serviciosGuardados.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.nombre} — C$ {Number(s.precio_venta).toFixed(2)}
                </option>
              ))}
            </select>
            <input
              required
              placeholder="Servicio (ej. Ruedo, Insignias)"
              value={nombreServicio}
              onChange={(e) => setNombreServicio(e.target.value)}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              required
              type="number"
              min="0.01"
              step="0.01"
              placeholder="Tarifa fija (C$)"
              value={tarifaServicio}
              onChange={(e) => setTarifaServicio(e.target.value)}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
          </>
        )}

        <input
          type="number"
          min="1"
          max={modoRegistro === 'articulo' && prodSel ? prodSel.stock : 999}
          value={cantidad}
          onChange={(e) => setCantidad(e.target.value)}
          placeholder="Cant."
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <input
          placeholder="Cliente (opcional)"
          value={cliente}
          onChange={(e) => setCliente(e.target.value)}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <button
          disabled={guardando}
          className="bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl px-4 py-2 text-sm font-semibold flex items-center justify-center gap-1.5"
        >
          {guardando && <Loader2 className="w-4 h-4 animate-spin" />}
          {modoRegistro === 'articulo' ? 'Registrar Venta' : 'Registrar Servicio'}
        </button>
      </form>

      {/* Catálogo de Servicios Fijos (editable, oculto de la web cliente) */}
      {modoRegistro === 'servicio' && (
        <div className="bg-white border border-sky-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-sky-900">
              Servicios Guardados (Tarifa fija · Solo uso interno)
            </h3>
            <span className="text-[11px] text-stone-500">
              {serviciosGuardados.length} servicio{serviciosGuardados.length === 1 ? '' : 's'}
            </span>
          </div>

          {serviciosGuardados.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {serviciosGuardados.map((s) => (
                <div
                  key={s.id}
                  className="flex items-center justify-between gap-2 p-3 rounded-xl border border-stone-200 bg-stone-50 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-stone-900 truncate">{s.nombre}</p>
                    <p className="text-xs font-bold text-sky-700">
                      C$ {Number(s.precio_venta || 0).toFixed(2)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        setServicioEditando({
                          id: s.id,
                          nombre: s.nombre,
                          precio_venta: s.precio_venta,
                          costo_total: s.costo_total || 0,
                        })
                      }
                      className="p-1.5 text-stone-600 hover:text-sky-700 hover:bg-sky-50 rounded-lg"
                      title="Editar servicio"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => eliminarServicioGuardado(s)}
                      className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg"
                      title="Eliminar servicio"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-stone-500">
              Aún no hay servicios guardados. Créalos desde <strong>Nueva Cotización → Servicio (Tarifa Fija)</strong>.
            </p>
          )}
        </div>
      )}

      {/* Totales */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <p className="text-xs text-stone-500">Total vendido (filtro actual)</p>
          <p className="text-2xl font-bold text-stone-900 mt-1">
            C$ {totalGeneral.toFixed(2)}
          </p>
        </div>
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4">
          <p className="text-xs text-emerald-800">Ganancia neta acumulada</p>
          <p className="text-2xl font-bold text-emerald-800 mt-1">
            C$ {gananciaGeneral.toFixed(2)}
          </p>
        </div>
      </div>

      {/* Pestañas de filtro por rubro */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'todos', label: 'Todo' },
          { id: 'articulo', label: 'Artículos' },
          { id: 'servicio', label: 'Servicios' },
          { id: 'medida', label: 'Prendas a medida' },
        ].map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFiltroRubro(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
              filtroRubro === f.id
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Tabla unificada */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
            <tr>
              <th className="p-3">Fecha</th>
              <th className="p-3">Rubro</th>
              <th className="p-3">Concepto / Producto</th>
              <th className="p-3">Cliente</th>
              <th className="p-3 text-center">Cant.</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-right">Ganancia</th>
              <th className="p-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {registrosFiltrados.map((r) => (
              <tr key={r.uid}>
                <td className="p-3 text-xs text-stone-500">
                  {r.fecha ? new Date(r.fecha).toLocaleDateString('es-NI') : '—'}
                </td>
                <td className="p-3">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      r.rubro === 'medida'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : r.rubro === 'servicio'
                        ? 'bg-sky-50 text-sky-800 border border-sky-200'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {r.rubro === 'medida' && <Scissors className="w-3 h-3" />}
                    {r.etiquetaRubro}
                  </span>
                </td>
                <td className="p-3 font-medium">
                  {r.concepto}
                  {r.subtexto && (
                    <span className="block text-[11px] text-stone-400">{r.subtexto}</span>
                  )}
                </td>
                <td className="p-3 text-xs">{r.cliente}</td>
                <td className="p-3 text-center">{r.cantidad}</td>
                <td className="p-3 text-right font-semibold">
                  C$ {r.total.toFixed(2)}
                </td>
                <td className="p-3 text-right font-semibold text-emerald-700">
                  C$ {r.ganancia.toFixed(2)}
                </td>
                <td className="p-3 text-right">
                  {r.origen === 'ventas' && (
                    <button
                      onClick={() => eliminarVenta(r.idOriginal)}
                      className="text-stone-400 hover:text-red-600"
                      title="Eliminar registro"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
            {registrosFiltrados.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-stone-500 text-sm">
                  Aún no hay registros en esta categoría.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal para editar un servicio fijo */}
      {servicioEditando && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form
            onSubmit={guardarEdicionServicio}
            className="bg-white rounded-2xl w-full max-w-md p-5 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 pb-2">
              <h3 className="font-serif font-bold text-lg text-stone-900">
                Editar Servicio Fijo
              </h3>
              <button
                type="button"
                onClick={() => setServicioEditando(null)}
                className="text-stone-400 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Nombre del servicio
              </label>
              <input
                required
                value={servicioEditando.nombre}
                onChange={(e) =>
                  setServicioEditando({ ...servicioEditando, nombre: e.target.value })
                }
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Tarifa fija (C$)
                </label>
                <input
                  required
                  type="number"
                  step="0.01"
                  min="0"
                  value={servicioEditando.precio_venta}
                  onChange={(e) =>
                    setServicioEditando({
                      ...servicioEditando,
                      precio_venta: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Costo base (C$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={servicioEditando.costo_total}
                  onChange={(e) =>
                    setServicioEditando({
                      ...servicioEditando,
                      costo_total: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setServicioEditando(null)}
                className="px-4 py-2 rounded-xl text-sm border border-stone-300 text-stone-700"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardandoEdicion}
                className="bg-sky-700 hover:bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1.5 disabled:opacity-60"
              >
                {guardandoEdicion ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Guardar cambios
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
