'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { PROCESOS_COSTURA } from '@/lib/constants';
import { Plus, X, Trash2, Loader2, Tag, Eye, Pencil } from 'lucide-react';

export default function InventarioView({ productos, categorias, insumos, recargar }) {
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState(null);
  const [verProducto, setVerProducto] = useState(null);
  const [nuevaCat, setNuevaCat] = useState('');
  const [subiendoFoto, setSubiendoFoto] = useState(false);

  const formVacio = {
    nombre: '',
    categoria: '',
    talla: '',
    color: '',
    stock: '',
    precio_venta: '',
    imagen_url: '',
    descripcion: '',
    visible_tienda: true,
  };

  const [form, setForm] = useState(formVacio);
  const [idInsumo, setIdInsumo] = useState('');
  const [cantInsumo, setCantInsumo] = useState('');
  const [recetaInsumos, setRecetaInsumos] = useState([]);
  const [horasMO, setHorasMO] = useState({});

  const insumoSel = insumos.find((i) => i.id === idInsumo);

  const limpiarFormulario = () => {
    setForm(formVacio);
    setRecetaInsumos([]);
    setHorasMO({});
    setIdInsumo('');
    setCantInsumo('');
    setEditandoId(null);
    setMostrarForm(false);
  };

  const iniciarEdicion = (p) => {
    setEditandoId(p.id);
    setForm({
      nombre: p.nombre || '',
      categoria: p.categoria || '',
      talla: p.talla || '',
      color: p.color || '',
      stock: p.stock ?? '',
      precio_venta: p.precio_venta ?? '',
      imagen_url: p.imagen_url || '',
      descripcion: p.descripcion || '',
      visible_tienda: p.visible_tienda !== false,
    });
    setRecetaInsumos(Array.isArray(p.insumos_receta) ? p.insumos_receta : []);

    const mapaHoras = {};
    if (Array.isArray(p.mano_obra_receta)) {
      p.mano_obra_receta.forEach((m) => {
        if (m.id) mapaHoras[m.id] = m.horas ?? '';
      });
    }
    setHorasMO(mapaHoras);
    setMostrarForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const subirFotoProducto = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSubiendoFoto(true);
    const ext = file.name.split('.').pop();
    const nombreArchivo = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from('productos')
      .upload(nombreArchivo, file, { upsert: true });

    if (error) {
      setSubiendoFoto(false);
      alert('Error al subir la foto: ' + error.message);
      return;
    }

    const { data } = supabase.storage.from('productos').getPublicUrl(nombreArchivo);
    setForm((prev) => ({ ...prev, imagen_url: data.publicUrl }));
    setSubiendoFoto(false);
  };

  const agregarCategoria = async (e) => {
    e.preventDefault();
    const nombre = nuevaCat.trim();
    if (!nombre) return;
    const { error } = await supabase.from('categorias_tienda').insert([{ nombre }]);
    if (error) {
      alert('No se pudo agregar: ' + error.message);
    } else {
      setNuevaCat('');
      recargar();
    }
  };

  const eliminarCategoria = async (id, nombre) => {
    if (!window.confirm(`¿Eliminar la categoría "${nombre}"?`)) return;
    await supabase.from('categorias_tienda').delete().eq('id', id);
    recargar();
  };

  const agregarInsumoReceta = () => {
    if (!insumoSel) return;
    const cant = parseFloat(cantInsumo);
    if (isNaN(cant) || cant <= 0) return;
    const costoUnit = Number(insumoSel.costo_unitario) || 0;
    setRecetaInsumos([
      ...recetaInsumos,
      {
        id: insumoSel.id,
        nombre: insumoSel.nombre,
        unidad: insumoSel.unidad,
        cantidad: cant,
        costo_unitario: costoUnit,
        subtotal: cant * costoUnit,
      },
    ]);
    setIdInsumo('');
    setCantInsumo('');
  };

  const quitarInsumoReceta = (idx) => {
    setRecetaInsumos(recetaInsumos.filter((_, i) => i !== idx));
  };

  const costoMateriales = recetaInsumos.reduce((acc, it) => acc + (Number(it.subtotal) || 0), 0);
  const recetaMO = PROCESOS_COSTURA.map((p) => {
    const h = parseFloat(horasMO[p.id]) || 0;
    return {
      id: p.id,
      proceso: p.nombre,
      tarifa_hora: p.tarifa,
      horas: h,
      subtotal: h * p.tarifa,
    };
  }).filter((m) => m.horas > 0);
  const costoManoObra = recetaMO.reduce((acc, m) => acc + m.subtotal, 0);
  const costoElaboracion = costoMateriales + costoManoObra;
  const margenMOSugerido = costoManoObra * 0.5;
  const precioSugerido = costoMateriales + costoManoObra + margenMOSugerido;
  const precioVentaNum = parseFloat(form.precio_venta) || 0;
  const gananciaEst = precioVentaNum - costoElaboracion;

  const guardar = async (e) => {
    e.preventDefault();
    const datos = {
      nombre: form.nombre.trim(),
      categoria: form.categoria.trim() || null,
      talla: form.talla.trim() || null,
      color: form.color.trim() || null,
      stock: Number(form.stock) || 0,
      costo_materiales: costoMateriales,
      costo_mano_obra: costoManoObra,
      precio_venta: precioVentaNum,
      imagen_url: form.imagen_url.trim() || null,
      descripcion: form.descripcion.trim() || null,
      visible_tienda: form.visible_tienda,
      insumos_receta: recetaInsumos,
      mano_obra_receta: recetaMO,
    };

    let error;
    if (editandoId) {
      const res = await supabase
        .from('productos_venta')
        .update(datos)
        .eq('id', editandoId);
      error = res.error;
    } else {
      const id = `PRD-${Math.floor(1000 + Math.random() * 9000)}`;
      const res = await supabase.from('productos_venta').insert([{ id, ...datos }]);
      error = res.error;
    }

    if (!error) {
      limpiarFormulario();
      recargar();
    } else {
      alert('Error al guardar: ' + error.message);
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar este producto del inventario?')) return;
    await supabase.from('productos_venta').delete().eq('id', id);
    recargar();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold">Inventario &amp; Tienda</h2>
          <p className="text-xs text-stone-500">
            Administra tus categorías dinámicas y los productos visibles para clientes
          </p>
        </div>
        <button
          onClick={() => {
            if (mostrarForm) {
              limpiarFormulario();
            } else {
              setEditandoId(null);
              setForm(formVacio);
              setRecetaInsumos([]);
              setHorasMO({});
              setMostrarForm(true);
            }
          }}
          className="bg-stone-900 hover:bg-stone-800 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center gap-1.5"
        >
          {mostrarForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {mostrarForm ? 'Cerrar' : 'Nuevo producto'}
        </button>
      </div>

      {/* Gestor de Categorías Dinámicas */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
          <Tag className="w-3.5 h-3.5" /> Categorías de la Tienda (Ropa, Accesorios, etc.)
        </div>
        <form onSubmit={agregarCategoria} className="flex gap-2">
          <input
            placeholder="Nueva categoría (ej. Bolsos, Aretes, Vestidos)..."
            value={nuevaCat}
            onChange={(e) => setNuevaCat(e.target.value)}
            className="flex-1 px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
          <button className="bg-stone-800 hover:bg-stone-700 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> Agregar
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {categorias.map((c) => (
            <span
              key={c.id}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-stone-100 text-stone-800 border border-stone-200"
            >
              {c.nombre}
              <button
                onClick={() => eliminarCategoria(c.id, c.nombre)}
                className="text-stone-400 hover:text-red-600"
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>
      </div>

      {mostrarForm && (
        <form
          onSubmit={guardar}
          className="bg-white p-5 rounded-2xl border-2 border-stone-200 space-y-5 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-stone-100 pb-2">
            <h3 className="font-serif font-bold text-lg text-stone-900">
              {editandoId ? `Editando producto (${editandoId})` : 'Nuevo producto'}
            </h3>
            {editandoId && (
              <button
                type="button"
                onClick={limpiarFormulario}
                className="text-xs text-stone-500 hover:text-stone-900 underline"
              >
                Cancelar edición
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            <input
              required
              placeholder="Nombre del producto"
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-2"
            />
            <select
              value={form.categoria}
              onChange={(e) => setForm({ ...form, categoria: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            >
              <option value="">Categoría...</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.nombre}>
                  {c.nombre}
                </option>
              ))}
              {form.categoria === 'Servicio' && <option value="Servicio">Servicio</option>}
            </select>
            <input
              placeholder="Talla (opcional)"
              value={form.talla}
              onChange={(e) => setForm({ ...form, talla: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              placeholder="Color"
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              type="number"
              min="0"
              placeholder="Stock"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />
            <input
              required
              type="number"
              step="0.01"
              min="0"
              placeholder="Precio de venta (C$)"
              value={form.precio_venta}
              onChange={(e) => setForm({ ...form, precio_venta: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
            />

            <div className="md:col-span-3 flex flex-wrap items-center gap-3">
              <label className="cursor-pointer bg-stone-100 hover:bg-stone-200 border border-stone-300 text-stone-800 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition">
                {subiendoFoto ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
                {subiendoFoto ? 'Subiendo...' : form.imagen_url ? 'Cambiar foto' : 'Subir foto'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={subirFotoProducto}
                  className="hidden"
                />
              </label>

              {form.imagen_url && (
                <div className="flex items-center gap-2">
                  <img
                    src={form.imagen_url}
                    alt="Vista previa"
                    className="w-10 h-10 object-cover rounded-lg border border-stone-200"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, imagen_url: '' }))}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Quitar
                  </button>
                </div>
              )}
            </div>

            <input
              placeholder="Descripción corta para la tienda (opcional)"
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
              className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-4"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-stone-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.visible_tienda}
                onChange={(e) => setForm({ ...form, visible_tienda: e.target.checked })}
              />
              Visible en tienda
            </label>
          </div>

          <div className="space-y-2.5 border-t border-stone-200 pt-4">
            <h3 className="text-xs font-bold uppercase text-stone-500">
              Insumos utilizados (opcional)
            </h3>
            <div className="flex flex-col md:flex-row gap-2">
              <select
                value={idInsumo}
                onChange={(e) => setIdInsumo(e.target.value)}
                className="flex-1 px-3 py-2 border border-stone-300 rounded-xl text-sm"
              >
                <option value="">Seleccionar insumo...</option>
                {insumos.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.nombre} - C$ {Number(i.costo_unitario).toFixed(2)} / {i.unidad}
                  </option>
                ))}
              </select>
              <input
                type="number"
                step="0.01"
                min="0"
                placeholder={insumoSel ? `Cantidad (${insumoSel.unidad})` : 'Cantidad'}
                value={cantInsumo}
                onChange={(e) => setCantInsumo(e.target.value)}
                className="md:w-44 px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
              <button
                type="button"
                onClick={agregarInsumoReceta}
                className="bg-stone-700 hover:bg-stone-600 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center justify-center gap-1"
              >
                <Plus className="w-4 h-4" /> Añadir
              </button>
            </div>

            {recetaInsumos.length > 0 && (
              <div className="border border-stone-200 rounded-xl overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead className="bg-stone-50 border-b border-stone-200">
                    <tr>
                      <th className="p-2">Insumo</th>
                      <th className="p-2">Cantidad</th>
                      <th className="p-2 text-right">Subtotal</th>
                      <th className="p-2 w-10"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {recetaInsumos.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-2 font-medium">{it.nombre}</td>
                        <td className="p-2">
                          {it.cantidad} {it.unidad}
                        </td>
                        <td className="p-2 text-right">
                          C$ {Number(it.subtotal || 0).toFixed(2)}
                        </td>
                        <td className="p-2 text-right">
                          <button
                            type="button"
                            onClick={() => quitarInsumoReceta(idx)}
                            className="text-stone-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="space-y-2.5 border-t border-stone-200 pt-4">
            <h3 className="text-xs font-bold uppercase text-stone-500">
              Mano de obra (horas por etapa, opcional)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-2.5">
              {PROCESOS_COSTURA.map((p) => (
                <div key={p.id} className="border border-stone-200 rounded-xl p-2.5 bg-stone-50">
                  <p className="text-xs font-semibold text-stone-800 truncate">{p.nombre}</p>
                  <p className="text-[11px] text-stone-500 mb-1">C$ {p.tarifa.toFixed(2)}/hr</p>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Horas"
                    value={horasMO[p.id] ?? ''}
                    onChange={(e) => setHorasMO({ ...horasMO, [p.id]: e.target.value })}
                    className="w-full px-2 py-1 border border-stone-300 rounded-lg text-xs bg-white"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-stone-50 border-l-4 border-stone-900 p-4 rounded-xl space-y-3 text-sm">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <p className="text-xs text-stone-500">Materiales</p>
                <p className="font-bold">C$ {costoMateriales.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Mano de obra</p>
                <p className="font-bold">C$ {costoManoObra.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Costo elaboración</p>
                <p className="font-bold text-stone-900">C$ {costoElaboracion.toFixed(2)}</p>
              </div>
              <div>
                <p className="text-xs text-stone-500">Ganancia estimada</p>
                <p className={`font-bold ${gananciaEst >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  C$ {gananciaEst.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-stone-500">
                  Precio sugerido (+50% sobre mano de obra)
                </p>
                <p className="text-base font-bold text-[#9A7B56]">
                  C$ {precioSugerido.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    precio_venta: precioSugerido.toFixed(2),
                  }))
                }
                className="px-3 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold"
              >
                Usar precio sugerido
              </button>
            </div>
          </div>

          <button className="w-full bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl px-4 py-2.5 text-sm font-semibold">
            {editandoId ? 'Actualizar producto' : 'Guardar producto'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {productos.map((p) => (
          <div
            key={p.id}
            className="bg-white rounded-2xl border border-stone-200 p-4 shadow-sm flex flex-col justify-between gap-3"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold text-stone-900">{p.nombre}</h3>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    Number(p.stock) > 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  Stock: {p.stock}
                </span>
              </div>
              <p className="text-xs text-stone-500 mt-0.5">
                {[p.categoria, p.talla && `Talla ${p.talla}`, p.color].filter(Boolean).join(' · ')}
              </p>
              <div className="mt-3 pt-2 border-t border-stone-100 space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="text-stone-500">Costo elaboración:</span>
                  <span className="font-medium">C$ {Number(p.costo_total || 0).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Precio de venta:</span>
                  <span className="font-bold text-stone-900">
                    C$ {Number(p.precio_venta || 0).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-stone-500">Ganancia:</span>
                  <span className="font-semibold text-emerald-700">
                    C$ {Number(p.ganancia_estimada || 0).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-stone-100">
              <button
                onClick={() => setVerProducto(p)}
                className="text-xs font-semibold text-stone-800 hover:underline flex items-center gap-1"
              >
                <Eye className="w-3.5 h-3.5" /> Ver receta
              </button>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => iniciarEdicion(p)}
                  className="text-xs font-semibold text-stone-700 hover:text-stone-900 flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-stone-100"
                  title="Editar producto"
                >
                  <Pencil className="w-3.5 h-3.5" /> Editar
                </button>
                <button
                  onClick={() => eliminar(p.id)}
                  className="text-stone-400 hover:text-red-600 p-1"
                  title="Eliminar producto"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal Ver Receta */}
      {verProducto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto p-5 space-y-4 shadow-xl">
            <div className="flex items-start justify-between border-b border-stone-200 pb-2">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900">
                  {verProducto.nombre}
                </h3>
                <p className="text-xs text-stone-500">{verProducto.id}</p>
              </div>
              <button
                onClick={() => setVerProducto(null)}
                className="text-stone-400 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-stone-500">Insumos</p>
              {Array.isArray(verProducto.insumos_receta) && verProducto.insumos_receta.length > 0 ? (
                <ul className="text-xs space-y-1">
                  {verProducto.insumos_receta.map((it, i) => (
                    <li key={i} className="flex justify-between border-b border-stone-100 pb-1">
                      <span>
                        {it.nombre} ({it.cantidad} {it.unidad})
                      </span>
                      <span className="font-semibold">
                        C$ {Number(it.subtotal || 0).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-stone-400">Sin insumos registrados.</p>
              )}
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold uppercase text-stone-500">Mano de obra</p>
              {Array.isArray(verProducto.mano_obra_receta) && verProducto.mano_obra_receta.length > 0 ? (
                <ul className="text-xs space-y-1">
                  {verProducto.mano_obra_receta.map((m, i) => (
                    <li key={i} className="flex justify-between border-b border-stone-100 pb-1">
                      <span>
                        {m.proceso} ({m.horas} hrs)
                      </span>
                      <span className="font-semibold">
                        C$ {Number(m.subtotal || 0).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-stone-400">Sin mano de obra registrada.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}