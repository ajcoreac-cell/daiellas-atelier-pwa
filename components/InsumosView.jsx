'use client';

import React, { useState, useMemo } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Plus, X, Search, Pencil, Trash2 } from 'lucide-react';

const CATEGORIAS_INSUMOS = [
  'Telas y fibras',
  'Hilos y cintas',
  'Avíos funcionales',
  'Abalorios',
];

const BADGE_CATEGORIA = {
  'Telas y fibras': 'bg-sky-50 text-sky-700 border-sky-200',
  'Hilos y cintas': 'bg-violet-50 text-violet-700 border-violet-200',
  'Avíos funcionales': 'bg-stone-100 text-stone-700 border-stone-300',
  Abalorios: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function InsumosView({ insumos, recargar }) {
  const [busqueda, setBusqueda] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('Todas');
  const [filtroProveedor, setFiltroProveedor] = useState('Todos');
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({
    nombre: '',
    categoria: '',
    unidad: '',
    costo_unitario: '',
    proveedor: '',
  });

  const proveedores = useMemo(() => {
    const set = new Set();
    insumos.forEach((i) => {
      if (i.proveedor && i.proveedor.trim()) set.add(i.proveedor.trim());
    });
    return ['Todos', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [insumos]);

  const insumosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return insumos
      .filter((i) => {
        const cat = i.categoria || 'Telas y fibras';
        const coincideCat = filtroCategoria === 'Todas' || cat === filtroCategoria;
        const coincideProv =
          filtroProveedor === 'Todos' ||
          (i.proveedor || '').trim().toLowerCase() === filtroProveedor.toLowerCase();
        const coincideBusq =
          !q ||
          (i.nombre || '').toLowerCase().includes(q) ||
          (i.proveedor || '').toLowerCase().includes(q);
        return coincideCat && coincideProv && coincideBusq;
      })
      .sort((a, b) => (a.nombre || '').localeCompare(b.nombre || ''));
  }, [insumos, busqueda, filtroCategoria, filtroProveedor]);

  const abrirNuevo = () => {
    setEditId(null);
    setForm({ nombre: '', categoria: '', unidad: '', costo_unitario: '', proveedor: '' });
    setMostrarForm(true);
  };

  const abrirEdicion = (ins) => {
    setEditId(ins.id);
    setForm({
      nombre: ins.nombre || '',
      categoria: ins.categoria || 'Telas y fibras',
      unidad: ins.unidad || 'Yardas',
      costo_unitario: ins.costo_unitario ?? '',
      proveedor: ins.proveedor || '',
    });
    setMostrarForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const guardar = async (e) => {
    e.preventDefault();
    const datos = {
      nombre: form.nombre.trim(),
      categoria: form.categoria,
      unidad: form.unidad,
      costo_unitario: Number(form.costo_unitario) || 0,
      proveedor: form.proveedor.trim() || null,
    };

    if (editId) {
      const { error } = await supabase.from('insumos').update(datos).eq('id', editId);
      if (!error) {
        setEditId(null);
        setMostrarForm(false);
        recargar();
      }
    } else {
      const id = `INS-${Math.floor(1000 + Math.random() * 9000)}`;
      const { error } = await supabase.from('insumos').insert([{ id, ...datos }]);
      if (!error) {
        setForm({ nombre: '', categoria: '', unidad: '', costo_unitario: '', proveedor: '' });
        setMostrarForm(false);
        recargar();
      }
    }
  };

  const eliminar = async (id) => {
    if (!window.confirm('¿Eliminar este insumo?')) return;
    await supabase.from('insumos').delete().eq('id', id);
    recargar();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold">Insumos</h2>
          <p className="text-xs text-stone-500">
            {insumosFiltrados.length} de {insumos.length} materiales (orden A–Z)
          </p>
        </div>
        <button
          onClick={() => (mostrarForm ? setMostrarForm(false) : abrirNuevo())}
          className="bg-stone-900 hover:bg-stone-800 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center gap-1.5"
        >
          {mostrarForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {mostrarForm ? 'Cerrar' : 'Nuevo insumo'}
        </button>
      </div>

      {mostrarForm && (
        <form
          onSubmit={guardar}
          className="bg-white p-5 rounded-2xl border-2 border-stone-200 grid grid-cols-1 md:grid-cols-6 gap-3 shadow-sm"
        >
          <input
            required
            placeholder="Nombre del material"
            value={form.nombre}
            onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-2"
          />
          <select
            required
            value={form.categoria}
            onChange={(e) => setForm({ ...form, categoria: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="">Categoría...</option>
            {CATEGORIAS_INSUMOS.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <select
            required
            value={form.unidad}
            onChange={(e) => setForm({ ...form, unidad: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
          >
            <option value="">Unidad...</option>
            <option value="Yardas">Yardas</option>
            <option value="Metros">Metros</option>
            <option value="Unidades">Unidades</option>
            <option value="Conos">Conos</option>
          </select>
          <input
            required
            type="number"
            step="0.01"
            placeholder="Costo (C$)"
            value={form.costo_unitario}
            onChange={(e) => setForm({ ...form, costo_unitario: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
          />
          <input
            placeholder="Proveedor"
            value={form.proveedor}
            onChange={(e) => setForm({ ...form, proveedor: e.target.value })}
            className="px-3 py-2 border border-stone-300 rounded-xl text-sm md:col-span-4"
          />
          <button className="bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl px-4 py-2 text-sm font-medium md:col-span-2">
            {editId ? 'Actualizar insumo' : 'Guardar insumo'}
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {['Todas', ...CATEGORIAS_INSUMOS].map((cat) => (
          <button
            key={cat}
            onClick={() => setFiltroCategoria(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition ${
              filtroCategoria === cat
                ? 'bg-stone-900 text-white border-stone-900'
                : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="bg-white p-3.5 rounded-2xl border border-stone-200 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buscar material o proveedor..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-stone-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-stone-800"
          />
        </div>
        <select
          value={filtroProveedor}
          onChange={(e) => setFiltroProveedor(e.target.value)}
          className="px-3 py-2 border border-stone-200 rounded-xl text-sm bg-stone-50 font-medium md:w-56"
        >
          {proveedores.map((p) => (
            <option key={p} value={p}>
              {p === 'Todos' ? 'Todos los proveedores' : p}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {insumosFiltrados.map((i) => {
          const cat = i.categoria || 'Telas y fibras';
          const badge = BADGE_CATEGORIA[cat] || BADGE_CATEGORIA['Telas y fibras'];
          return (
            <div
              key={i.id}
              className="bg-white rounded-2xl border border-stone-200 p-4 hover:border-stone-400 transition shadow-sm flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className={`inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full border mb-1.5 ${badge}`}
                  >
                    {cat}
                  </span>
                  <h3 className="font-semibold text-stone-900 truncate">{i.nombre}</h3>
                  <p className="text-xs text-stone-500 mt-0.5 truncate">
                    {i.proveedor || 'Sin proveedor'}
                  </p>
                </div>
                <span className="shrink-0 text-[11px] font-medium px-2 py-0.5 rounded-full bg-stone-100 text-stone-600">
                  {i.unidad}
                </span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                <span className="text-lg font-bold text-stone-900">
                  C$ {Number(i.costo_unitario || 0).toFixed(2)}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => abrirEdicion(i)}
                    title="Editar"
                    className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100 hover:text-stone-900"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => eliminar(i.id)}
                    title="Eliminar"
                    className="p-1.5 rounded-lg text-stone-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
