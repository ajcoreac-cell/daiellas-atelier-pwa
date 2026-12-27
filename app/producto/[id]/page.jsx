import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import { ArrowLeft, MessageCircle } from 'lucide-react';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }) {
  const { data: producto } = await supabase
    .from('productos_venta')
    .select('nombre, descripcion, imagen_url, precio_venta')
    .eq('id', params.id)
    .single();

  if (!producto) {
    return { title: 'Producto no encontrado | Daiellas' };
  }

  return {
    title: `${producto.nombre} | Daiellas`,
    description:
      producto.descripcion ||
      `C$ ${Number(producto.precio_venta || 0).toFixed(2)} — Disponible en Daiellas`,
    openGraph: {
      title: `${producto.nombre} | Daiellas`,
      description:
        producto.descripcion ||
        `C$ ${Number(producto.precio_venta || 0).toFixed(2)} — Disponible en Daiellas`,
      images: producto.imagen_url ? [producto.imagen_url] : [],
    },
  };
}

export default async function ProductoPage({ params }) {
  const { data: producto, error } = await supabase
    .from('productos_venta')
    .select('*')
    .eq('id', params.id)
    .single();

  if (error || !producto) {
    return (
      <div className="min-h-screen bg-[#faf8f5] flex items-center justify-center p-6">
        <div className="bg-white border border-stone-200 rounded-2xl p-8 max-w-md w-full text-center space-y-3 shadow-sm">
          <h1 className="text-lg font-bold text-stone-900">
            No se encontró el producto: {params.id}
          </h1>
          <p className="text-xs text-red-600">
            {error?.message || 'Sin resultados en la tabla productos_venta'}
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-700 hover:text-stone-900 pt-2"
          >
            <ArrowLeft className="w-4 h-4" /> Volver a la tienda
          </Link>
        </div>
      </div>
    );
  }

  const { data: configRows } = await supabase
    .from('config_contenido')
    .select('clave, valor')
    .eq('clave', 'whatsapp_numero');

  const whatsapp =
    (configRows && configRows[0]?.valor?.replace(/\D/g, '')) || '50500000000';

  const mensaje = encodeURIComponent(
    `Hola Daiellas, me interesa el producto: ${producto.nombre} (C$ ${Number(
      producto.precio_venta || 0
    ).toFixed(2)}).`
  );

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900">
      <div className="max-w-5xl mx-auto px-4 py-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 mb-6"
        >
          <ArrowLeft className="w-4 h-4" /> Volver a la tienda
        </Link>

        <div className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-2">
          <div className="aspect-[4/5] bg-stone-100 flex items-center justify-center overflow-hidden">
            {producto.imagen_url ? (
              <img
                src={producto.imagen_url}
                alt={producto.nombre}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-stone-400 text-sm">Sin imagen</span>
            )}
          </div>

          <div className="p-6 md:p-10 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              {producto.categoria && (
                <span className="inline-block text-xs uppercase tracking-widest font-semibold text-[#9A7B56]">
                  {producto.categoria}
                </span>
              )}

              <h1 className="text-3xl font-serif font-bold text-stone-900">
                {producto.nombre}
              </h1>

              <p className="text-2xl font-bold text-stone-900">
                C$ {Number(producto.precio_venta || 0).toFixed(2)}
              </p>

              <div className="flex flex-wrap gap-2 text-xs">
                {producto.talla && (
                  <span className="px-3 py-1 rounded-full bg-stone-100 border border-stone-200">
                    Talla: {producto.talla}
                  </span>
                )}
                {producto.color && (
                  <span className="px-3 py-1 rounded-full bg-stone-100 border border-stone-200">
                    Color: {producto.color}
                  </span>
                )}
                <span
                  className={`px-3 py-1 rounded-full font-semibold ${
                    Number(producto.stock) > 0
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-red-50 text-red-600'
                  }`}
                >
                  {Number(producto.stock) > 0
                    ? `${producto.stock} disponible(s)`
                    : 'Agotado'}
                </span>
              </div>

              {producto.descripcion && (
                <p className="text-sm text-stone-600 leading-relaxed pt-2">
                  {producto.descripcion}
                </p>
              )}
            </div>

            <a
              href={`https://wa.me/${whatsapp}?text=${mensaje}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-emerald-700 hover:bg-emerald-600 text-white font-semibold py-3.5 rounded-2xl flex items-center justify-center gap-2 transition"
            >
              <MessageCircle className="w-5 h-5" />
              Pedir por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
