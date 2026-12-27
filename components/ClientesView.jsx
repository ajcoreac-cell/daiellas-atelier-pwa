'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Plus } from 'lucide-react';

export default function ClientesView({ clientes, recargar }) {
  const [form, setForm] = useState({ nombre: '', telefono: '', municipio: '', direccion: '' });

  const guardar = async (e) => {
    e.preventDefault();
    const id = `CLI-${Math.floor(1000 + Math.random() * 9000)}`;
    const { error } = await supabase.from('clientes').insert([{ id, ...form }]);
    if (!error) {
      setForm({ nombre: '', telefono: '', municipio: '', direccion: '' });
      recargar();
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold">Clientes</h2>
      <form
        onSubmit={guardar}
        className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-5 gap-3"
      >
        <input
          required
          placeholder="Nombre"
          value={form.nombre}
          onChange={(e) => setForm({ ...form, nombre: e.target.value })}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <input
          placeholder="Teléfono"
          value={form.telefono}
          onChange={(e) => setForm({ ...form, telefono: e.target.value })}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <input
          placeholder="Municipio"
          value={form.municipio}
          onChange={(e) => setForm({ ...form, municipio: e.target.value })}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <input
          placeholder="Dirección"
          value={form.direccion}
          onChange={(e) => setForm({ ...form, direccion: e.target.value })}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <button className="bg-stone-900 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Agregar
        </button>
      </form>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-stone-50 border-b border-stone-200 text-stone-600">
            <tr>
              <th className="p-3">ID</th>
              <th className="p-3">Nombre</th>
              <th className="p-3">Teléfono</th>
              <th className="p-3">Municipio</th>
              <th className="p-3">Dirección</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {clientes.map((c) => (
              <tr key={c.id}>
                <td className="p-3 font-mono text-xs text-stone-500">{c.id}</td>
                <td className="p-3 font-medium">{c.nombre}</td>
                <td className="p-3">{c.telefono}</td>
                <td className="p-3">{c.municipio}</td>
                <td className="p-3">{c.direccion}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
