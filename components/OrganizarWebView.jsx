'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabaseClient';
import {
  Save,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Layout,
  Scissors,
  Store,
  Globe,
} from 'lucide-react';

const CAMPOS_INICIALES = {
  // Identidad y Footer
  tienda_nombre: 'DAIELLAS',
  tienda_subtitulo: 'ATELIER & BOUTIQUE',
  whatsapp_numero: '50500000000',
  footer_frase: 'Diseño, confección y piezas seleccionadas en Nicaragua.',

  // Portada (Hero)
  hero_imagen: '',
  hero_etiqueta: 'NUEVA COLECCIÓN',
  hero_titulo: 'Piezas atemporales hechas con intención',
  hero_boton: 'DESCUBRIR LA COLECCIÓN',

  // Sección y Página "A Medida"
  medida_imagen: '',
  medida_titulo: 'A medida',
  medida_texto:
    'Cada prenda es pensada y confeccionada para adaptarse a tu silueta. Agenda una cita o escríbenos por WhatsApp para crear una pieza única.',
  medida_boton: 'DESCUBRIR A MEDIDA',
  paso1_titulo: 'Consulta inicial',
  paso1_texto:
    'Cuéntanos tu idea, la ocasión y comparte referencias o inspiración por WhatsApp o en el atelier.',
  paso2_titulo: 'Toma de medidas y telas',
  paso2_texto:
    'Definimos tus medidas exactas, la caída de la tela y te enviamos la cotización detallada.',
  paso3_titulo: 'Confección y pruebas',
  paso3_texto:
    'Patronamos, cortamos y confeccionamos tu pieza realizando los ajustes necesarios.',
  paso4_titulo: 'Entrega final',
  paso4_texto:
    'Recibes tu prenda planchada, lista para lucir, en la fecha acordada.',
  guia_medidas_texto:
    'Al contactarnos te indicamos cómo tomar contorno de busto, cintura, cadera y largos según la prenda que deseas elaborar. También puedes agendar tu toma de medidas directamente en el atelier.',

  // Página "El Atelier"
  atelier_imagen: '',
  atelier_titulo: 'El Atelier',
  atelier_texto:
    'Nuestro taller nace del amor por los detalles, los acabados limpios y la confección local dedicada. Cada pieza es trabajada con cuidado para que se sienta tan bien como se ve.',
  atelier_ubicacion: 'Nicaragua · Atención previa cita',
  atelier_horario: 'Lunes a sábado · 9:00 a.m. – 5:00 p.m.',
};

export default function OrganizarWebView() {
  const [form, setForm] = useState(CAMPOS_INICIALES);
  const [tabActiva, setTabActiva] = useState('portada');
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState(null);

  useEffect(() => {
    cargarConfiguracion();
  }, []);

  const cargarConfiguracion = async () => {
    setCargando(true);
    try {
      const { data, error } = await supabase
        .from('config_contenido')
        .select('clave, valor');

      if (error) throw error;

      const mapa = { ...CAMPOS_INICIALES };
      (data || []).forEach((row) => {
        if (row.clave && row.valor !== null && row.valor !== undefined) {
          mapa[row.clave] = row.valor;
        }
      });
      setForm(mapa);
    } catch (err) {
      console.error('Error cargando config_contenido:', err);
      setMensaje({
        tipo: 'error',
        texto: 'No se pudo cargar la configuración web desde Supabase.',
      });
    } finally {
      setCargando(false);
    }
  };

  const actualizarCampo = (clave, valor) => {
    setForm((prev) => ({ ...prev, [clave]: valor }));
  };

  const guardarCambios = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setMensaje(null);

    try {
      const filas = Object.entries(form).map(([clave, valor]) => ({
        clave,
        valor: String(valor ?? ''),
      }));

      const { error } = await supabase
        .from('config_contenido')
        .upsert(filas, { onConflict: 'clave' });

      if (error) throw error;

      setMensaje({
        tipo: 'exito',
        texto: 'Cambios guardados. Ya se reflejan en la tienda pública.',
      });
    } catch (err) {
      console.error('Error guardando config_contenido:', err);
      setMensaje({
        tipo: 'error',
        texto: 'Error al guardar: ' + (err.message || 'verifica la tabla config_contenido.'),
      });
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-stone-500 gap-2">
        <Loader2 className="w-4 h-4 animate-spin" /> Cargando configuración web...
      </div>
    );
  }

  return (
    <form onSubmit={guardarCambios} className="space-y-6">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-serif font-bold text-stone-900">
            Organizar Web
          </h2>
          <p className="text-xs text-stone-500">
            Edita las fotos, textos, pasos y horarios de tu portada y subpáginas editoriales.
          </p>
        </div>

        <button
          type="submit"
          disabled={guardando}
          className="bg-stone-900 hover:bg-stone-800 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 self-start sm:self-auto"
        >
          {guardando ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          Guardar cambios
        </button>
      </div>

      {mensaje && (
        <div
          className={`flex items-center gap-2 p-3 rounded-xl text-sm border ${
            mensaje.tipo === 'exito'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          {mensaje.tipo === 'exito' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{mensaje.texto}</span>
        </div>
      )}

      {/* Sub-pestañas */}
      <div className="flex flex-wrap gap-2 border-b border-stone-200 pb-3">
        {[
          { id: 'portada', label: 'Portada', icon: Layout },
          { id: 'medida', label: 'Página A Medida', icon: Scissors },
          { id: 'atelier', label: 'El Atelier', icon: Store },
          { id: 'general', label: 'Identidad y Contacto', icon: Globe },
        ].map((t) => {
          const Icon = t.icon;
          const activa = tabActiva === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTabActiva(t.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition ${
                activa
                  ? 'bg-stone-900 text-white border-stone-900'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-stone-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Contenido de cada pestaña */}
      {tabActiva === 'portada' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
          <h3 className="font-serif font-bold text-lg text-stone-900">
            Hero Principal (Foto a pantalla completa)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  URL de la foto principal (Hero)
                </label>
                <input
                  type="url"
                  value={form.hero_imagen}
                  onChange={(e) => actualizarCampo('hero_imagen', e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Etiqueta superior pequeña
                </label>
                <input
                  value={form.hero_etiqueta}
                  onChange={(e) => actualizarCampo('hero_etiqueta', e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Título principal (serif)
                </label>
                <input
                  value={form.hero_titulo}
                  onChange={(e) => actualizarCampo('hero_titulo', e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Texto del botón
                </label>
                <input
                  value={form.hero_boton}
                  onChange={(e) => actualizarCampo('hero_boton', e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="flex flex-col items-center justify-center bg-stone-50 border border-dashed border-stone-300 rounded-xl p-3">
              {form.hero_imagen ? (
                <img
                  src={form.hero_imagen}
                  alt="Vista previa Hero"
                  className="w-full h-64 object-cover rounded-lg"
                />
              ) : (
                <p className="text-xs text-stone-400 text-center px-4">
                  Pega una URL de imagen para ver la vista previa. Si lo dejas vacío, se
                  usará la foto de tu primer producto publicado.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {tabActiva === 'medida' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-5">
          <h3 className="font-serif font-bold text-lg text-stone-900">
            Sección y Página &ldquo;A medida&rdquo;
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  URL de la foto principal (/a-medida)
                </label>
                <input
                  type="url"
                  value={form.medida_imagen}
                  onChange={(e) => actualizarCampo('medida_imagen', e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Título
                </label>
                <input
                  value={form.medida_titulo}
                  onChange={(e) => actualizarCampo('medida_titulo', e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Texto del botón en portada
                </label>
                <input
                  value={form.medida_boton}
                  onChange={(e) => actualizarCampo('medida_boton', e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Párrafo de introducción
              </label>
              <textarea
                rows={6}
                value={form.medida_texto}
                onChange={(e) => actualizarCampo('medida_texto', e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm resize-none"
              />
            </div>
          </div>

          {/* 4 pasos */}
          <div className="border-t border-stone-100 pt-4 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
              Pasos de &ldquo;¿Cómo funciona?&rdquo;
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((n) => (
                <div
                  key={n}
                  className="p-3.5 rounded-xl bg-stone-50 border border-stone-200 space-y-2"
                >
                  <p className="text-xs font-serif font-bold text-[#9A7B56]">
                    Paso 0{n}
                  </p>
                  <input
                    value={form[`paso${n}_titulo`]}
                    onChange={(e) =>
                      actualizarCampo(`paso${n}_titulo`, e.target.value)
                    }
                    placeholder={`Título paso ${n}`}
                    className="w-full px-3 py-1.5 border border-stone-300 rounded-lg text-sm bg-white"
                  />
                  <textarea
                    rows={2}
                    value={form[`paso${n}_texto`]}
                    onChange={(e) =>
                      actualizarCampo(`paso${n}_texto`, e.target.value)
                    }
                    placeholder={`Descripción paso ${n}`}
                    className="w-full px-3 py-1.5 border border-stone-300 rounded-lg text-xs bg-white resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Guía de medidas */}
          <div className="border-t border-stone-100 pt-4">
            <label className="block text-xs font-semibold text-stone-600 mb-1">
              Texto de Guía de medidas
            </label>
            <textarea
              rows={3}
              value={form.guia_medidas_texto}
              onChange={(e) =>
                actualizarCampo('guia_medidas_texto', e.target.value)
              }
              className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm resize-none"
            />
          </div>
        </div>
      )}

      {tabActiva === 'atelier' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
          <h3 className="font-serif font-bold text-lg text-stone-900">
            Página &ldquo;El Atelier&rdquo;
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  URL de la foto del Atelier
                </label>
                <input
                  type="url"
                  value={form.atelier_imagen}
                  onChange={(e) => actualizarCampo('atelier_imagen', e.target.value)}
                  placeholder="https://..."
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Título
                </label>
                <input
                  value={form.atelier_titulo}
                  onChange={(e) => actualizarCampo('atelier_titulo', e.target.value)}
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Ubicación
                </label>
                <input
                  value={form.atelier_ubicacion}
                  onChange={(e) =>
                    actualizarCampo('atelier_ubicacion', e.target.value)
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-600 mb-1">
                  Horario de atención
                </label>
                <input
                  value={form.atelier_horario}
                  onChange={(e) =>
                    actualizarCampo('atelier_horario', e.target.value)
                  }
                  className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
                />
              </div>
            </div>

            <div className="space-y-3">
              <label className="block text-xs font-semibold text-stone-600">
                Historia / Descripción del Atelier
              </label>
              <textarea
                rows={5}
                value={form.atelier_texto}
                onChange={(e) => actualizarCampo('atelier_texto', e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm resize-none"
              />

              {form.atelier_imagen && (
                <img
                  src={form.atelier_imagen}
                  alt="Vista previa Atelier"
                  className="w-full h-44 object-cover rounded-lg border border-stone-200"
                />
              )}
            </div>
          </div>
        </div>
      )}

      {tabActiva === 'general' && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 space-y-4">
          <h3 className="font-serif font-bold text-lg text-stone-900">
            Identidad de Marca y Contacto
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Nombre de la tienda
              </label>
              <input
                value={form.tienda_nombre}
                onChange={(e) => actualizarCampo('tienda_nombre', e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Subtítulo debajo del logo
              </label>
              <input
                value={form.tienda_subtitulo}
                onChange={(e) => actualizarCampo('tienda_subtitulo', e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Número de WhatsApp (con código de país, sin +)
              </label>
              <input
                value={form.whatsapp_numero}
                onChange={(e) => actualizarCampo('whatsapp_numero', e.target.value)}
                placeholder="50588888888"
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-600 mb-1">
                Frase de cierre (Footer)
              </label>
              <input
                value={form.footer_frase}
                onChange={(e) => actualizarCampo('footer_frase', e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </form>
  );
}
