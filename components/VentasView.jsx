'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Loader2, Trash2 } from 'lucide-react';

export default function VentasView({ ventas, productos, recargar }) {
  const [idProd, setIdProd] = useState('');
  const [cantidad, setCantidad] = useState(1);
  const [cliente, setCliente] = useState('');
  const [guardando, setGuardando] = useState(false);

  const prodSel = productos.find((p) => p.id === idProd);

  const registrarVenta = async (e) => {
    e.preventDefault();
    if (!prodSel) return;
    const cant = Math.max(1, parseInt(cantidad, 10) || 1);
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
        categoria: prodSel.categoria || null,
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
    setCantidad(1);
    setCliente('');
    setGuardando(false);
    recargar();
  };

  const eliminarVenta = async (id) => {
    if (!window.confirm('¿Eliminar este registro de venta? (No devuelve el stock automáticamente)')) return;
    await supabase.from('ventas').delete().eq('id', id);
    recargar();
  };

  const totalGeneral = ventas.reduce((a, v) => a + (Number(v.total_venta) || 0), 0);
  const gananciaGeneral = ventas.reduce((a, v) => a + (Number(v.ganancia_neta) || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-serif font-bold">Ventas de Tienda</h2>
        <p className="text-xs text-stone-500">
          Al registrar una venta se descuenta automáticamente del stock de la vitrina
        </p>
      </div>

      <form
        onSubmit={registrarVenta}
        className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        <select
          required
          value={idProd}
          onChange={(e) => setIdProd(e.target.value)}
          className="md:col-span-2 px-3 py-2 border border-stone-300 rounded-xl text-sm"
        >
          <option value="">Seleccionar producto en stock...</option>
          {productos
            .filter((p) => Number(p.stock) > 0)
            .map((p) => (
              <option key={p.id} value={p.id}>
                {p.nombre} ({p.stock} disp.) — C$ {Number(p.precio_venta).toFixed(2)}
              </option>
            ))}
        </select>
        <input
          type="number"
          min="1"
          max={prodSel ? prodSel.stock : 999}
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
          Registrar Venta
        </button>
      </form>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white border border-stone-200 rounded-2xl p-4">
          <p className="text-xs text-stone-500">Total vendido</p>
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

      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
            <tr>
              <th className="p-3">Fecha</th>
              <th className="p-3">Producto</th>
              <th className="p-3">Cliente</th>
              <th className="p-3 text-center">Cant.</th>
              <th className="p-3 text-right">Total</th>
              <th className="p-3 text-right">Ganancia</th>
              <th className="p-3 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {ventas.map((v) => (
              <tr key={v.id}>
                <td className="p-3 text-xs text-stone-500">
                  {new Date(v.fecha).toLocaleDateString('es-NI')}
                </td>
                <td className="p-3 font-medium">
                  {v.nombre_producto}
                  {v.categoria && (
                    <span className="block text-[11px] text-stone-400">{v.categoria}</span>
                  )}
                </td>
                <td className="p-3 text-xs">{v.cliente || '—'}</td>
                <td className="p-3 text-center">{v.cantidad}</td>
                <td className="p-3 text-right font-semibold">
                  C$ {Number(v.total_venta || 0).toFixed(2)}
                </td>
                <td className="p-3 text-right font-semibold text-emerald-700">
                  C$ {Number(v.ganancia_neta || 0).toFixed(2)}
                </td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => eliminarVenta(v.id)}
                    className="text-stone-400 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
            {ventas.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-stone-500 text-sm">
                  Aún no hay ventas registradas.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
