'use client';

import React, { useEffect, useState, useMemo } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabaseClient';
import EditorContenidoView from '@/components/EditorContenidoView';
import OrganizarWebView from '@/components/OrganizarWebView';
import MedidasView from '@/components/MedidasView';
import CotizarView from '@/components/CotizarView';
import HistorialReportesView from '@/components/HistorialReportesView';
import VentasView from '@/components/VentasView';
import InventarioView from '@/components/InventarioView';
import CitasView from '@/components/CitasView';
import ClientesView from '@/components/ClientesView';
import InsumosView from '@/components/InsumosView';
import {
  LayoutDashboard,
  Users,
  Scissors,
  FileText,
  ShoppingBag,
  Calendar,
  Ruler,
  PlusCircle,
  LogOut,
  Loader2,
  Menu,
  X,
  Pencil,
  Eye,
  Bell,
  TrendingUp,
  ArrowLeft,
  Globe,
} from 'lucide-react';

function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim().toLowerCase(),
      password,
    });
    if (error) setError(error.message);
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#faf8f5] p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-stone-200 p-8">
        <Link
          href="/"
          className="text-xs text-stone-500 hover:text-stone-900 flex items-center gap-1 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Volver a la tienda
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-3xl font-serif font-bold text-stone-900 tracking-[0.18em]">
            DAIELLAS
          </h1>
          <p className="text-xs uppercase tracking-[0.2em] text-[#9A7B56] mt-1">
            Panel Privado
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Correo electrónico
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@daiellas.com"
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-800"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stone-700 mb-1">
              Contraseña
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-800"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg p-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-900 hover:bg-stone-800 text-white font-medium py-2.5 rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Iniciar sesión
          </button>
        </form>
      </div>
    </div>
  );
}

export default function AdminPage() {
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [insumos, setInsumos] = useState([]);
  const [cotizaciones, setCotizaciones] = useState([]);
  const [citas, setCitas] = useState([]);
  const [ventas, setVentas] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  const cargarDatos = async () => {
    if (!session) return;
    setLoadingData(true);
    const [pRes, catRes, cRes, iRes, cotRes, citRes, vRes] = await Promise.all([
      supabase.from('productos_venta').select('*').order('nombre', { ascending: true }),
      supabase.from('categorias_tienda').select('*').order('nombre', { ascending: true }),
      supabase.from('clientes').select('*').order('nombre', { ascending: true }),
      supabase.from('insumos').select('*').order('nombre', { ascending: true }),
      supabase.from('cotizaciones').select('*').order('cliente', { ascending: true }),
      supabase.from('citas').select('*').order('nombre_cliente', { ascending: true }),
      supabase.from('ventas').select('*').order('fecha', { ascending: false }),
    ]);

    if (pRes.data) setProductos(pRes.data);
    if (catRes.data) setCategorias(catRes.data);
    if (cRes.data) setClientes(cRes.data);
    if (iRes.data) setInsumos(iRes.data);
    if (cotRes.data) setCotizaciones(cotRes.data);
    if (citRes.data) setCitas(citRes.data);
    if (vRes.data) setVentas(vRes.data);
    setLoadingData(false);
  };

  useEffect(() => {
    cargarDatos();
  }, [session]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf8f5]">
        <Loader2 className="w-6 h-6 animate-spin text-stone-700" />
      </div>
    );
  }

  if (!session) return <LoginScreen />;

  const navItems = [
    { id: 'dashboard', label: 'Inicio', icon: LayoutDashboard },
    { id: 'ventas', label: 'Ventas', icon: TrendingUp },
    { id: 'inventario', label: 'Inventario & Tienda', icon: ShoppingBag },
    { id: 'organizar-web', label: 'Organizar Web', icon: Globe },
    { id: 'contenido', label: 'Textos e Imágenes', icon: Pencil },
    { id: 'cotizar', label: 'Nueva Cotización', icon: PlusCircle },
    { id: 'cotizaciones', label: 'Historial y Reportes', icon: FileText },
    { id: 'medidas', label: 'Medidas', icon: Ruler },
    { id: 'citas', label: 'Calendario / Citas', icon: Calendar },
    { id: 'clientes', label: 'Clientes', icon: Users },
    { id: 'insumos', label: 'Insumos', icon: Scissors },
  ];

  return (
    <div className="min-h-screen bg-[#faf8f5] text-stone-900 flex flex-col md:flex-row">
      {/* Header móvil */}
      <header className="md:hidden flex items-center justify-between bg-stone-900 text-white px-4 py-3 sticky top-0 z-30 print:hidden">
        <span className="font-serif text-xl font-bold tracking-[0.15em]">DAIELLAS</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label="Abrir menú">
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Fondo oscuro en móvil */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden print:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar flotante en móvil, fijo en PC */}
      <aside
        className={`${
          mobileMenuOpen ? 'fixed inset-y-0 left-0 z-50 flex' : 'hidden'
        } md:static md:flex md:flex-col flex-col w-64 max-w-[82vw] bg-stone-900 text-stone-100 md:min-h-screen p-4 shrink-0 shadow-2xl md:shadow-none print:hidden`}
      >
        <div className="flex items-center justify-between mb-6 px-2 pt-2">
          <div>
            <h1 className="font-serif text-2xl font-bold tracking-[0.15em] text-white">
              DAIELLAS
            </h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-[#C8AE8B]">
              Panel de Control
            </p>
          </div>
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden text-stone-400 hover:text-white p-1"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <Link
          href="/"
          onClick={() => setMobileMenuOpen(false)}
          className="mb-4 w-full py-2 px-3 rounded-xl text-xs font-semibold bg-[#9A7B56] hover:bg-[#8A6D4A] text-white flex items-center justify-center gap-1.5 transition"
        >
          <Eye className="w-3.5 h-3.5" /> Ver Tienda Pública
        </Link>

        <nav className="space-y-1 flex-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? 'bg-white text-stone-900'
                    : 'text-stone-300 hover:bg-stone-800 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          onClick={() => supabase.auth.signOut()}
          className="mt-6 flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm text-stone-400 hover:bg-stone-800 hover:text-white transition"
        >
          <LogOut className="w-4 h-4" />
          Cerrar sesión
        </button>
      </aside>

      {/* Contenido principal */}
      <main className="flex-1 p-4 md:p-8 max-w-6xl w-full mx-auto">
        {loadingData && (
          <div className="flex items-center gap-2 text-xs text-stone-500 mb-4 print:hidden">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Sincronizando con Supabase...
          </div>
        )}

        {activeTab === 'dashboard' && (
          <DashboardResumen
            clientes={clientes}
            cotizaciones={cotizaciones}
            productos={productos}
            ventas={ventas}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'ventas' && (
          <VentasView
            ventas={ventas}
            productos={productos}
            cotizaciones={cotizaciones}
            recargar={cargarDatos}
          />
        )}
        {activeTab === 'inventario' && (
          <InventarioView
            productos={productos}
            categorias={categorias}
            insumos={insumos}
            recargar={cargarDatos}
          />
        )}
        {activeTab === 'organizar-web' && <OrganizarWebView />}
        {activeTab === 'contenido' && <EditorContenidoView />}
        {activeTab === 'cotizar' && (
          <CotizarView clientes={clientes} insumos={insumos} recargar={cargarDatos} />
        )}
        {activeTab === 'cotizaciones' && (
          <HistorialReportesView
            cotizaciones={cotizaciones}
            clientes={clientes}
            recargar={cargarDatos}
          />
        )}
        {activeTab === 'medidas' && <MedidasView clientes={clientes} />}
        {activeTab === 'citas' && (
          <CitasView citas={citas} clientes={clientes} recargar={cargarDatos} />
        )}
        {activeTab === 'clientes' && (
          <ClientesView clientes={clientes} recargar={cargarDatos} />
        )}
        {activeTab === 'insumos' && (
          <InsumosView insumos={insumos} recargar={cargarDatos} />
        )}
      </main>
    </div>
  );
}

function DashboardResumen({ clientes, cotizaciones, productos, ventas, onNavigate }) {
  const mesStr = new Date().toISOString().slice(0, 7);

  const ventasTiendaMes = ventas
    .filter((v) => String(v.fecha || '').slice(0, 7) === mesStr)
    .reduce((a, v) => a + (Number(v.total_venta) || 0), 0);

  const gananciaTiendaMes = ventas
    .filter((v) => String(v.fecha || '').slice(0, 7) === mesStr)
    .reduce((a, v) => a + (Number(v.ganancia_neta) || 0), 0);

  const cotizacionesCobradasMes = cotizaciones.filter(
    (c) =>
      (c.estado || '').toLowerCase() === 'cobrado' &&
      String(c.fecha || '').slice(0, 7) === mesStr
  );

  const ventasMes =
    ventasTiendaMes +
    cotizacionesCobradasMes.reduce((a, c) => a + (Number(c.total_venta) || 0), 0);

  const gananciaMes =
    gananciaTiendaMes +
    cotizacionesCobradasMes.reduce((a, c) => a + (Number(c.ganancia_local) || 0), 0);

  const productosEnStock = productos.filter(
    (p) =>
      Number(p.stock) > 0 && (p.categoria || '').toLowerCase() !== 'servicio'
  ).length;

  const cards = [
    { label: 'Ventas del mes', value: `C$ ${ventasMes.toFixed(0)}`, tab: 'ventas' },
    { label: 'Ganancia del mes', value: `C$ ${gananciaMes.toFixed(0)}`, tab: 'ventas' },
    {
      label: 'Productos en stock',
      value: productosEnStock,
      tab: 'inventario',
    },
    { label: 'Cotizaciones', value: cotizaciones.length, tab: 'cotizaciones' },
    { label: 'Clientes', value: clientes.length, tab: 'clientes' },
  ];

  const recordatorios = useMemo(() => {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return cotizaciones
      .filter((c) => {
        const est = (c.estado || '').toLowerCase();
        if (est === 'cobrado' || est === 'cancelada' || !c.fecha_entrega) return false;
        const entrega = new Date(`${c.fecha_entrega}T00:00:00`);
        return Math.ceil((entrega - hoy) / (1000 * 60 * 60 * 24)) <= 5;
      })
      .map((c) => {
        const entrega = new Date(`${c.fecha_entrega}T00:00:00`);
        return { ...c, dias: Math.ceil((entrega - hoy) / (1000 * 60 * 60 * 24)) };
      })
      .sort((a, b) => a.dias - b.dias);
  }, [cotizaciones]);

  return (
    <div>
      <h2 className="text-2xl font-serif font-bold mb-6">Resumen de Daiellas</h2>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {cards.map((c) => (
          <button
            key={c.label}
            onClick={() => onNavigate(c.tab)}
            className="bg-white border border-stone-200 rounded-2xl p-5 text-left hover:border-[#9A7B56] transition shadow-sm"
          >
            <p className="text-xs text-stone-500">{c.label}</p>
            <p className="text-2xl font-bold mt-2 text-stone-900">{c.value}</p>
          </button>
        ))}
      </div>

      {recordatorios.length > 0 && (
        <div className="mt-6 bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold text-amber-900 text-sm flex items-center gap-1.5">
              <Bell className="w-4 h-4" />
              Recordatorios de Entrega ({recordatorios.length})
            </h3>
            <button
              onClick={() => onNavigate('cotizaciones')}
              className="text-xs font-semibold text-amber-800 hover:underline"
            >
              Ver historial
            </button>
          </div>
          {recordatorios.map((r) => (
            <div
              key={r.id_cotizacion}
              className="bg-white rounded-xl border border-amber-100 p-3 flex flex-wrap items-center justify-between gap-2 text-sm"
            >
              <div>
                <span className="font-semibold text-stone-900">{r.cliente}</span>
                <span className="text-stone-500 text-xs ml-2">
                  {r.etapa_produccion || 'Gestión y compras'}
                </span>
              </div>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  r.dias <= 0 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-800'
                }`}
              >
                {r.dias < 0
                  ? `Vencida (${r.fecha_entrega})`
                  : r.dias === 0
                  ? '¡Entrega HOY!'
                  : `En ${r.dias} día${r.dias === 1 ? '' : 's'} (${r.fecha_entrega})`}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
