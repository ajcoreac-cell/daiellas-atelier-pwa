'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { X, MessageCircle, Search, Lock } from 'lucide-react';
import { useContenido } from '@/lib/useContenido';
import BloquesDinamicos from './BloquesDinamicos';

export default function TiendaPublica({ productos = [], categorias = [], onAbrirAdmin }) {
  const { contenido } = useContenido();
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');

  const whatsappNumero = (contenido?.whatsapp_numero || '50500000000').replace(/\D/g, '');
  const nombreTienda = contenido?.tienda_nombre || 'DAIELLAS';
  const subtituloTienda = contenido?.tienda_subtitulo || 'Atelier & Boutique';

  const productosVisibles = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      if (p.visible_tienda === false) return false;
      const coincideCat =
        categoriaActiva === 'Todas' || (p.categoria || '') === categoriaActiva;
      const coincideBusq =
        !q ||
        (p.nombre || '').toLowerCase().includes(q) ||
        (p.categoria || '').toLowerCase().includes(q) ||
        (p.descripcion || '').toLowerCase().includes(q);
      return coincideCat && coincideBusq;
    });
  }, [productos, busqueda, categoriaActiva]);

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-30 bg-[#faf8f5]/90 backdrop-blur border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="min-w-0">
            <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-[0.18em] text-stone-900 truncate">
              {nombreTienda}
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#9A7B56] truncate">
              {subtituloTienda}
            </p>
          </Link>

          <div className="flex items-center gap-2">
            {onAbrirAdmin ? (
              <button
                onClick={onAbrirAdmin}
                className="p-2 rounded-full text-stone-500 hover:bg-stone-200/70 hover:text-stone-900 transition"
                title="Panel Privado"
              >
                <Lock className="w-4 h-4" />
              </button>
            ) : (
              <Link
                href="/admin"
                className="p-2 rounded-full text-stone-500 hover:bg-stone-200/70 hover:text-stone-900 transition"
                title="Panel Privado"
              >
                <Lock className="w-4 h-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Bloques dinámicos administrables */}
      <BloquesDinamicos contenido={contenido} />

      {/* Catálogo de productos */}
      <main id="catalogo" className="max-w-6xl w-full mx-auto px-4 py-10 flex-1 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-serif font-bold text-stone-900">
              {contenido?.catalogo_titulo || 'Catálogo'}
            </h2>
            <p className="text-xs text-stone-500">
              {productosVisibles.length} artículo{productosVisibles.length === 1 ? '' : 's'} disponible{productosVisibles.length === 1 ? '' : 's'}
            </p>
          </div>

          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Buscar prenda o categoría..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full pl-9 pr-8 py-2 bg-white border border-stone-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-stone-800"
            />
            {busqueda && (
              <button
                onClick={() => setBusqueda('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Filtros de categoría */}
        {categorias.length > 0 && (
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setCategoriaActiva('Todas')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
                categoriaActiva === 'Todas'
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
              }`}
            >
              Todas
            </button>
            {categorias.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategoriaActiva(c.nombre)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
                  categoriaActiva === c.nombre
                    ? 'bg-stone-900 text-white border-stone-900'
                    : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
                }`}
              >
                {c.nombre}
              </button>
            ))}
          </div>
        )}

        {/* Cuadrícula de productos con enlace individual */}
        {productosVisibles.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {productosVisibles.map((p) => (
              <Link
                key={p.id}
                href={`/producto/${p.id}`}
                className="group bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-md hover:border-[#9A7B56] transition flex flex-col"
              >
                <div className="aspect-[3/4] bg-stone-100 overflow-hidden relative">
                  {p.imagen_url ? (
                    <img
                      src={p.imagen_url}
                      alt={p.nombre}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400 text-xs">
                      Sin imagen
                    </div>
                  )}
                  {Number(p.stock) <= 0 && (
                    <span className="absolute top-2.5 left-2.5 bg-red-600/90 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase">
                      Agotado
                    </span>
                  )}
                </div>

                <div className="p-3.5 flex flex-col flex-1 justify-between gap-2">
                  <div>
                    {p.categoria && (
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-[#9A7B56]">
                        {p.categoria}
                      </p>
                    )}
                    <h3 className="font-semibold text-stone-900 text-sm sm:text-base line-clamp-2 mt-0.5">
                      {p.nombre}
                    </h3>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-stone-100">
                    <span className="font-bold text-stone-900 text-sm sm:text-base">
                      C$ {Number(p.precio_venta || 0).toFixed(2)}
                    </span>
                    <span className="text-[11px] font-medium text-stone-500 group-hover:text-stone-900">
                      Ver →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center text-sm text-stone-500">
            No se encontraron artículos con ese filtro.
          </div>
        )}
      </main>

      {/* Botón flotante de WhatsApp */}
      <a
        href={`https://wa.me/${whatsappNumero}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-5 right-5 z-40 bg-emerald-700 hover:bg-emerald-600 text-white p-3.5 rounded-full shadow-lg transition flex items-center justify-center"
        aria-label="Contactar por WhatsApp"
      >
        <MessageCircle className="w-6 h-6" />
      </a>
    </div>
  );
}
