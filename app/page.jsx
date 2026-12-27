'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';
import TiendaPublica from '@/components/TiendaPublica';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargarTienda = async () => {
      const [pRes, catRes] = await Promise.all([
        supabase.from('productos_venta').select('*').order('nombre', { ascending: true }),
        supabase.from('categorias_tienda').select('*').order('nombre', { ascending: true }),
      ]);
      if (pRes.data) setProductos(pRes.data);
      if (catRes.data) setCategorias(catRes.data);
      setCargando(false);
    };

    cargarTienda();
  }, []);

  if (cargando) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5]">
        <Loader2 className="w-6 h-6 animate-spin text-stone-700" />
      </div>
    );
  }

  return (
    <TiendaPublica
      productos={productos}
      categorias={categorias}
      onAbrirAdmin={() => router.push('/admin')}
    />
  );
}
