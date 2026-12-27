'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { X, MessageCircle, Search, Lock } from 'lucide-react';
import { useContenido } from '@/lib/useContenido';
import BloquesDinamicos from './BloquesDinamicos';

export default function TiendaPublica({ productos = [], categorias = [], onAbrirAdmin }) {
  const { contenido } = useContenido();
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');

  const whatsappNumero = (contenido?.whatsapp_numero || '50500000000').replace(/\D/g, '');
  const nombreTienda = contenido?.tienda_nombre || 'DAIELLAS';
  const subtituloTienda = contenido?.tienda_subtitulo || 'ATELIER & BOUTIQUE';

  // Textos del encabezado principal (editables desde Supabase o con los valores por defecto)
  const heroEtiqueta = contenido?.hero_etiqueta || 'COLECCIÓN DISPONIBLE';
  const heroTitulo =
    contenido?.hero_titulo || 'Piezas atemporales y accesorios seleccionados';
  const heroDescripcion =
    contenido?.hero_descripcion ||
    'Explora nuestras prendas y accesorios disponibles para entrega inmediata. Toca una pieza para ver sus detalles o realizar tu pedido por WhatsApp.';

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
        (p.color || '').toLowerCase().includes(q) ||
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

      {/* Sección Hero centrada (como tu diseño anterior) */}
      <section className="max-w-3xl mx-auto px-4 pt-12 pb-6 text-center space-y-4">
        <p className="text-[11px] uppercase tracking-[0.22em] font-semibold text-[#9A7B56]">
          {heroEtiqueta}
        </p>

        <h2 className="font-serif text-3xl sm:text-5xl font-bold text-stone-900 leading-tight">
          {heroTitulo}
        </h2>

        <p className="text-sm sm:text-base text-stone-500 max-w-xl mx-auto leading-relaxed">
          {heroDescripcion}
        </p>

        {/* Buscador centrado */}
        <div className="relative max-w-md mx-auto pt-3">
          <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 mt-1.5" />
          <input
            type="text"
            placeholder="Buscar prenda, accesorio o color..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-10 pr-9 py-2.5 bg-white border border-stone-200 rounded-full text-sm text-center focus:outline-none focus:ring-2 focus:ring-stone-800 shadow-sm"
          />
          {busqueda && (
            <button
              onClick={() => setBusqueda('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 mt-1.5 text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filtros de categoría centrados */}
        {categorias.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
            <button
              onClick={() => setCategoriaActiva('Todas')}
              className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-wider font-semibold border transition ${
                categoriaActiva === 'Todas'
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-600 border-stone-200 hover:border-stone-400'
              }`}
            >
              Todo
            </button>
            {categorias.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategoriaActiva(c.nombre)}
                className={`px-4 py-1.5 rounded-full text-[11px] uppercase tracking-wider font-semibold border transition ${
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
      </section>

      {/* Catálogo de productos con enlace individual */}
      <main id="catalogo" className="max-w-6xl w-full mx-auto px-4 pb-12 pt-4 flex-1">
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
          <div className="bg-white border border-stone-200 rounded-2xl p-10 text-center space-y-1">
            <p className="text-sm font-medium text-stone-800">
              No hay piezas disponibles en esta categoría
            </p>
            <p className="text-xs text-stone-500">
              Prueba seleccionando &ldquo;Todo&rdquo; o contáctanos para un diseño a medida.
            </p>
          </div>
        )}
      </main>

      {/* Bloques dinámicos administrables */}
      <BloquesDinamicos contenido={contenido} />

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
