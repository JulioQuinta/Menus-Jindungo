import React, { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy load components to reduce initial bundle size (critical for slow 4G)
const LoginPage = lazy(() => import('./LoginPage'));
const Register = lazy(() => import('./pages/Register'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const SuperAdminDashboard = lazy(() => import('./pages/SuperAdminDashboard'));
const LandingPage = lazy(() => import('./components/LandingPage'));
const PublicMenu = lazy(() => import('./pages/PublicMenu'));
const UpdatePassword = lazy(() => import('./pages/UpdatePassword'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Explorar = lazy(() => import('./pages/Explorar'));
const MotoboyDashboard = lazy(() => import('./pages/MotoboyDashboard'));
const QuemSomos = lazy(() => import('./pages/QuemSomos'));
const OrderTrackerPage = lazy(() => import('./pages/OrderTrackerPage'));

const ROUTE_SEO = {
    '/': {
        title: 'Menús Jindungo | Menu Digital QR, KDS Cozinha e Facturação AGT em Angola',
        description: 'Menús Jindungo é a plataforma angolana inteligente para restaurantes, cafés, esplanadas e pastelarias: Menu Digital QR Code na mesa, Ecrã KDS na cozinha, Terminal do Garçom por PIN, Rastreio Take-Away/Delivery GPS e Facturação Electrónica Certificada AGT (FE/305/AGT/2026).'
    },
    '/explorar': {
        title: 'Explorar Restaurantes e Menus Digitais em Angola | Menús Jindungo',
        description: 'Descubra restaurantes, esplanadas, cafés e pastelarias em Angola com Menu Digital QR Code activo na plataforma Menús Jindungo. Consulte pratos, preços e peça facilmente.'
    },
    '/quem-somos': {
        title: 'Quem Somos | Menús Jindungo — Software de Restauração em Angola',
        description: 'Conheça a história e a missão da Menús Jindungo, a plataforma angolana de tecnologia para restauração com Menu Digital QR, Cozinha KDS e Facturação Certificada AGT (FE/305/AGT/2026).'
    },
    '/sobre': {
        title: 'Quem Somos | Menús Jindungo — Software de Restauração em Angola',
        description: 'Conheça a história e a missão da Menús Jindungo, a plataforma angolana de tecnologia para restauração com Menu Digital QR, Cozinha KDS e Facturação Certificada AGT (FE/305/AGT/2026).'
    },
    '/register': {
        title: 'Criar Conta de Restaurante | Menús Jindungo',
        description: 'Registe o seu restaurante, café, pastelaria ou esplanada na Menús Jindungo e comece a usar Menu Digital QR, Cozinha KDS e Facturação Electrónica AGT em Angola.'
    },
    '/login': {
        title: 'Entrar no Painel | Menús Jindungo',
        description: 'Aceda ao painel de gestão do seu restaurante na Menús Jindungo: pedidos em tempo real, cozinha KDS, caixa POS e facturação AGT.'
    }
};

const RouteMetaUpdater = () => {
    const location = useLocation();

    useEffect(() => {
        const cleanPath = location.pathname === '/sobre' ? '/quem-somos' : location.pathname;
        const seo = ROUTE_SEO[location.pathname];

        if (seo) {
            document.title = seo.title;
            const metaDesc = document.querySelector('meta[name="description"]');
            if (metaDesc) {
                metaDesc.setAttribute('content', seo.description);
            }
        }

        // Set self-referencing canonical URL per route so Google indexes subpages independently
        const canonicalHref = `https://menusjindungo.ao${cleanPath === '/' ? '/' : cleanPath}`;
        let canonical = document.querySelector('link[rel="canonical"]');
        if (!canonical) {
            canonical = document.createElement('link');
            canonical.setAttribute('rel', 'canonical');
            document.head.appendChild(canonical);
        }
        canonical.setAttribute('href', canonicalHref);
    }, [location.pathname]);

    return null;
};

// Enhanced Loading Fallback (Better UX for slow networks)
const PageLoader = () => (
    <div className="min-h-screen bg-[#0A0A0A] flex flex-col items-center justify-center p-4">
        <div className="relative w-24 h-24 mb-8">
            <div className="absolute inset-0 border-4 border-[#D4AF37]/20 rounded-full animate-ping"></div>
            <div className="absolute inset-2 border-4 border-[#D4AF37]/40 rounded-full animate-spin shadow-[0_0_15px_rgba(212,175,55,0.5)]"></div>
            <div className="absolute inset-4 bg-[#D4AF37] rounded-full animate-pulse flex items-center justify-center">
                <span className="text-black font-serif font-black text-xl">J</span>
            </div>
        </div>
        <p className="text-[#D4AF37] font-serif font-bold text-sm tracking-[0.2em] uppercase animate-pulse">A Carregar o Sistema...</p>
    </div>
);

const Router = () => {
    return (
        <Suspense fallback={<PageLoader />}>
            <RouteMetaUpdater />
            <Routes>
                {/* Public Routes */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/explorar" element={<Explorar />} />
                <Route path="/quem-somos" element={<QuemSomos />} />
                <Route path="/sobre" element={<QuemSomos />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<Register />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/update-password" element={<UpdatePassword />} />

                {/* Protected Routes */}
                <Route
                    path="/admin/*"
                    element={
                        <ProtectedRoute allowedRoles={['admin', 'owner', 'super_admin']}>
                            <AdminDashboard />
                        </ProtectedRoute>
                    }
                />
                <Route
                    path="/super-admin/*"
                    element={
                        <ProtectedRoute allowedRoles={['super_admin']}>
                            <SuperAdminDashboard />
                        </ProtectedRoute>
                    }
                />

                {/* Public Menu (Catch-all for slugs) */}
                <Route path="/r/:slug" element={<PublicMenu />} />
                <Route path="/:slug" element={<PublicMenu />} />
                <Route path="/delivery/:orderId" element={<MotoboyDashboard />} />
                <Route path="/track/:orderId" element={<OrderTrackerPage />} />

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Suspense>
    );
};

export default Router;
