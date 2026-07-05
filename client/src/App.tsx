import React, { Suspense, lazy } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AdminLayout from './components/layout/AdminLayout';

import Showrooms from './pages/public/Showrooms';
import ShowroomDetail from './pages/public/ShowroomDetail';
import DoorDetail from './pages/public/DoorDetail';
import Visualizer from './pages/public/Visualizer';
import Collection from './pages/public/Collection';
import Contact from './pages/public/Contact';
import AdminLogin from './pages/admin/AdminLogin';

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ShowroomsManager = lazy(() => import('./pages/admin/ShowroomsManager'));
const ProductsManager = lazy(() => import('./pages/admin/ProductsManager'));
const Settings = lazy(() => import('./pages/admin/Settings'));

function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function AnimatedPage({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

function AdminFallback() {
  return (
    <div className="flex justify-center items-center min-h-[60vh]">
      <div className="spinner" />
    </div>
  );
}

export default function App() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Suspense fallback={<AdminFallback />}>
        <Routes location={location} key={location.pathname}>
          <Route path="/admin/login" element={<AdminLogin />} />

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboard />} />
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="showrooms" element={<ShowroomsManager />} />
            <Route path="products" element={<ProductsManager />} />
            <Route path="settings" element={<Settings />} />
          </Route>

          <Route
            path="/"
            element={
              <PublicLayout>
                <AnimatedPage>
                  <Collection />
                </AnimatedPage>
              </PublicLayout>
            }
          />
          <Route
            path="/showrooms"
            element={
              <PublicLayout>
                <AnimatedPage>
                  <Showrooms />
                </AnimatedPage>
              </PublicLayout>
            }
          />
          <Route
            path="/showrooms/:id"
            element={
              <PublicLayout>
                <AnimatedPage>
                  <ShowroomDetail />
                </AnimatedPage>
              </PublicLayout>
            }
          />
          <Route
            path="/doors/:id"
            element={
              <PublicLayout>
                <AnimatedPage>
                  <DoorDetail />
                </AnimatedPage>
              </PublicLayout>
            }
          />
          <Route
            path="/contact"
            element={
              <PublicLayout>
                <AnimatedPage>
                  <Contact />
                </AnimatedPage>
              </PublicLayout>
            }
          />
          <Route
            path="/visualizer"
            element={
              <PublicLayout>
                <AnimatedPage>
                  <Visualizer />
                </AnimatedPage>
              </PublicLayout>
            }
          />
        </Routes>
      </Suspense>
    </AnimatePresence>
  );
}
