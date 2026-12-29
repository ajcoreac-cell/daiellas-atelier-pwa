'use client';

import React from 'react';
import Link from 'next/link';
import { useContenido } from '@/lib/useContenido';
import { ArrowLeft, MessageCircle, MapPin, Clock } from 'lucide-react';

export default function AtelierPage() {
  const { contenido } = useContenido();

  const nombreTienda = contenido?.tienda_nombre || 'DAIELLAS';
  const whatsappNumero = (contenido?.whatsapp_numero || '50500000000').replace(/\D/g, '');
  const atelierImagen = contenido?.atelier_imagen || '';
  const atelierTitulo = contenido?.atelier_titulo || 'El Atelier';
  const atelierTexto =
    contenido?.atelier_texto ||
    'Nuestro taller nace del amor por los detalles, los acabados limpios y la confección local dedicada. Cada pieza es trabajada con cuidado para que se sienta tan bien como se ve.';
  const ubicacion = contenido?.atelier_ubicacion || 'Nicaragua · Atención previa cita';
  const horario = contenido?.atelier_horario || 'Lunes a sábado · 9:00 a.m. – 5:00 p.m.';

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col">
      <header className="sticky top-0 z-40 bg-[#faf8f5]/95 backdrop-blur border-b border-stone-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-xs uppercase tracking-[0.16em] text-stone-700 hover:text-stone-900"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={1.5} /> Volver
          </Link>
          <Link
            href="/"
            className="font-serif text-lg sm:text-xl tracking-[0.22em] font-semibold"
          >
            {nombreTienda}
          </Link>
          <a
            href={`https://wa.me/${whatsappNumero}`}
            target="_blank"
            rel="noopener noreferrer"
            className="p-1.5 text-stone-800 hover:text-emerald-700"
            aria-label="WhatsApp"
          >
            <MessageCircle className="w-5 h-5" strokeWidth={1.5} />
          </a>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-2 gap-10 items-center flex-1">
        <div className="aspect-[4/5] bg-stone-200 overflow-hidden">
          {atelierImagen ? (
            <img
              src={atelierImagen}
              alt={atelierTitulo}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs text-stone-400">
              Foto del Atelier
            </div>
          )}
        </div>

        <div className="space-y-6">
          <p className="text-[11px] uppercase tracking-[0.24em] text-[#9A7B56]">
            {nombreTienda}
          </p>
          <h1 className="font-serif text-4xl font-normal">{atelierTitulo}</h1>
          <p className="text-sm text-stone-600 leading-relaxed">{atelierTexto}</p>

          <div className="border-t border-stone-200 pt-6 space-y-3 text-xs text-stone-700">
            <p className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-[#9A7B56]" strokeWidth={1.5} /> {ubicacion}
            </p>
            <p className="flex items-center gap-2.5">
              <Clock className="w-4 h-4 text-[#9A7B56]" strokeWidth={1.5} /> {horario}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              href="/a-medida"
              className="bg-stone-950 hover:bg-stone-800 text-white text-[11px] uppercase tracking-[0.2em] px-6 py-3.5 transition"
            >
              Ver proceso a medida
            </Link>
            <a
              href={`https://wa.me/${whatsappNumero}`}
              target="_blank"
              rel="noopener noreferrer"
              className="border border-stone-900 text-stone-900 hover:bg-stone-900 hover:text-white text-[11px] uppercase tracking-[0.2em] px-6 py-3.5 transition"
            >
              Escribir por WhatsApp
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
