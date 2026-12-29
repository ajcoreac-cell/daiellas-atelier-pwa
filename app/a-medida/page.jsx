'use client';

import React from 'react';
import Link from 'next/link';
import { useContenido } from '@/lib/useContenido';
import { ArrowLeft, MessageCircle, Ruler } from 'lucide-react';

export default function AMedidaPage() {
  const { contenido } = useContenido();

  const nombreTienda = contenido?.tienda_nombre || 'DAIELLAS';
  const whatsappNumero = (contenido?.whatsapp_numero || '50500000000').replace(/\D/g, '');
  const heroImg = contenido?.medida_imagen || contenido?.hero_imagen || '';

  const titulo = contenido?.medida_titulo || 'A medida';
  const intro =
    contenido?.medida_texto ||
    'Creamos prendas pensadas exclusivamente para ti. Desde la selección de la tela hasta la última puntada, acompañamos todo el proceso para lograr un ajuste impecable.';

  const pasos = [
    {
      num: '01',
      titulo: contenido?.paso1_titulo || 'Consulta inicial',
      texto:
        contenido?.paso1_texto ||
        'Cuéntanos tu idea, la ocasión y comparte referencias o inspiración por WhatsApp o en el atelier.',
    },
    {
      num: '02',
      titulo: contenido?.paso2_titulo || 'Toma de medidas y telas',
      texto:
        contenido?.paso2_texto ||
        'Definimos tus medidas exactas, la caída de la tela y te enviamos la cotización detallada.',
    },
    {
      num: '03',
      titulo: contenido?.paso3_titulo || 'Confección y pruebas',
      texto:
        contenido?.paso3_texto ||
        'Patronamos, cortamos y confeccionamos tu pieza realizando los ajustes necesarios.',
    },
    {
      num: '04',
      titulo: contenido?.paso4_titulo || 'Entrega final',
      texto:
        contenido?.paso4_texto ||
        'Recibes tu prenda planchada, lista para lucir, en la fecha acordada.',
    },
  ];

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

      {/* Hero editorial */}
      <section className="relative h-[48vh] min-h-[320px] bg-stone-200 overflow-hidden flex items-end justify-center">
        {heroImg && (
          <img
            src={heroImg}
            alt={titulo}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />
        <div className="relative z-10 text-center text-white px-6 pb-10">
          <p className="text-[11px] uppercase tracking-[0.24em] text-stone-200">
            Confección Personalizada
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal mt-2">{titulo}</h1>
        </div>
      </section>

      {/* Intro */}
      <section className="max-w-2xl mx-auto px-6 py-14 text-center space-y-4">
        <p className="text-sm sm:text-base text-stone-600 leading-relaxed">{intro}</p>
      </section>

      {/* ¿Cómo funciona? */}
      <section className="max-w-5xl w-full mx-auto px-6 pb-16">
        <h2 className="font-serif text-3xl text-center font-normal mb-10">
          ¿Cómo funciona?
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {pasos.map((p) => (
            <div key={p.num} className="border-t border-stone-300 pt-4 space-y-2">
              <span className="font-serif text-2xl text-[#9A7B56]">{p.num}</span>
              <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-stone-900">
                {p.titulo}
              </h3>
              <p className="text-xs text-stone-600 leading-relaxed">{p.texto}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Guía de medidas */}
      <section className="bg-[#f4f1ec] border-y border-stone-200 py-14 px-6">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <Ruler className="w-6 h-6 mx-auto text-[#9A7B56]" strokeWidth={1.5} />
          <h2 className="font-serif text-2xl sm:text-3xl font-normal">
            Guía de medidas
          </h2>
          <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
            {contenido?.guia_medidas_texto ||
              'Al contactarnos te indicamos cómo tomar contorno de busto, cintura, cadera y largos según la prenda que deseas elaborar. También puedes agendar tu toma de medidas directamente en el atelier.'}
          </p>
        </div>
      </section>

      {/* CTA final */}
      <section className="max-w-xl mx-auto px-6 py-16 text-center space-y-5">
        <h2 className="font-serif text-2xl sm:text-3xl font-normal">
          ¿Tienes una idea en mente?
        </h2>
        <a
          href={`https://wa.me/${whatsappNumero}?text=${encodeURIComponent(
            'Hola, me gustaría cotizar una prenda a medida.'
          )}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 bg-stone-950 hover:bg-stone-800 text-white text-[11px] uppercase tracking-[0.2em] px-8 py-4 transition"
        >
          <MessageCircle className="w-4 h-4" strokeWidth={1.5} /> Contactar por WhatsApp
        </a>
      </section>
    </div>
  );
}
