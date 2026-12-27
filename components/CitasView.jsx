'use client';

import React, { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';
import { Plus, Trash2 } from 'lucide-react';

export default function CitasView({ citas, clientes, recargar }) {
  const [form, setForm] = useState({
    id_cliente: '',
    nombre_cliente: '',
    tipo_cita: 'Toma de medidas',
    fecha_inicio: '',
    notas: '',
  });

  const handleClienteChange = (id) => {
    const cli = clientes.find((c) => c.id === id);
    setForm({ ...form, id_cliente: id, nombre_cliente: cli ? cli.nombre : '' });
  };

  const guardar = async (e) => {
    e.preventDefault();
    const { error } = await supabase.from('citas').insert([
      {
        id_cliente: form.id_cliente || null,
        nombre_cliente: form.nombre_cliente,
        tipo_cita: form.tipo_cita,
        fecha_inicio: new Date(form.fecha_inicio).toISOString(),
        notas: form.notas,
      },
    ]);
    if (!error) {
      setForm({
        id_cliente: '',
        nombre_cliente: '',
        tipo_cita: 'Toma de medidas',
        fecha_inicio: '',
        notas: '',
      });
      recargar();
    }
  };

  const eliminar = async (id) => {
    await supabase.from('citas').delete().eq('id', id);
    recargar();
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-serif font-bold">Calendario de Citas a Medida</h2>
      <form
        onSubmit={guardar}
        className="bg-white p-5 rounded-2xl border border-stone-200 grid grid-cols-1 md:grid-cols-4 gap-3"
      >
        <select
          value={form.id_cliente}
          onChange={(e) => handleClienteChange(e.target.value)}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        >
          <option value="">Seleccionar cliente...</option>
          {clientes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <input
          required
          placeholder="Nombre del cliente"
          value={form.nombre_cliente}
          onChange={(e) => setForm({ ...form, nombre_cliente: e.target.value })}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <select
          value={form.tipo_cita}
          onChange={(e) => setForm({ ...form, tipo_cita: e.target.value })}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        >
          <option value="Toma de medidas">Toma de medidas</option>
          <option value="Tallaje/Prueba">Tallaje / Prueba</option>
          <option value="Entrega">Entrega</option>
          <option value="Asesoría">Asesoría</option>
        </select>
        <input
          required
          type="datetime-local"
          value={form.fecha_inicio}
          onChange={(e) => setForm({ ...form, fecha_inicio: e.target.value })}
          className="px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <input
          placeholder="Notas (ej. vestido de novia, traer tacones)"
          value={form.notas}
          onChange={(e) => setForm({ ...form, notas: e.target.value })}
          className="md:col-span-3 px-3 py-2 border border-stone-300 rounded-xl text-sm"
        />
        <button className="bg-stone-900 text-white rounded-xl px-4 py-2 text-sm font-medium flex items-center justify-center gap-1.5">
          <Plus className="w-4 h-4" /> Agendar cita
        </button>
      </form>

      <div className="space-y-3">
        {citas.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-stone-200 rounded-2xl p-4 flex items-center justify-between gap-4"
          >
            <div>
              <p className="font-semibold text-stone-900">
                {c.nombre_cliente} ·{' '}
                <span className="text-stone-500 font-normal">{c.tipo_cita}</span>
              </p>
              <p className="text-sm text-stone-600">
                {new Date(c.fecha_inicio).toLocaleString('es-NI', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </p>
              {c.notas && <p className="text-xs text-stone-500 mt-1">{c.notas}</p>}
            </div>
            <button onClick={() => eliminar(c.id)} className="text-stone-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
        {citas.length === 0 && (
          <p className="text-sm text-stone-500 bg-white border border-stone-200 rounded-2xl p-6 text-center">
            No hay citas agendadas todavía.
          </p>
        )}
      </div>
    </div>
  );
}
