import { useEffect } from 'react';
import { Link, useNavigate, Outlet, useLocation } from 'react-router-dom';
import { LayoutDashboard, Store, DoorClosed, Users, BarChart3, LogOut, Menu, X } from 'lucide-react';
import { useBrandStore } from '../../store/brandStore';
import { useState } from 'react';

export default function AdminLayout() {
  const { token, logout } = useBrandStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    if (!token) navigate('/admin/login');
  }, [token, navigate]);

  const menuItems = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Collection', path: '/admin/products', icon: DoorClosed },
    { label: 'Showrooms', path: '/admin/showrooms', icon: Store },
    { label: 'Curators', path: '#', icon: Users },
    { label: 'Insights', path: '#', icon: BarChart3 },
  ];

  const handleLogout = () => { logout(); navigate('/admin/login'); };
  const isActive = (path: string) => location.pathname === path && path !== '#';

  if (!token) return null;

  return (
    <div className="min-h-screen flex bg-surface font-sans">
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-64' : 'w-16'} bg-primary text-on-primary flex flex-col transition-all duration-300 relative`}>
        <div className={`p-4 keyline flex items-center ${sidebarOpen ? 'justify-between' : 'justify-center'}`}>
          {sidebarOpen && (
            <Link to="/" className="font-display text-lg tracking-tight text-accent uppercase font-semibold whitespace-nowrap">
              KNM Doors-Tec
            </Link>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)} className="text-on-primary/60 hover:text-on-primary transition-colors p-1">
            {sidebarOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>

        <nav className="flex-1 p-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 text-sm transition-all duration-300 rounded ${
                  isActive(item.path)
                    ? 'bg-accent text-primary font-bold'
                    : 'text-on-primary/70 hover:bg-on-primary/10 hover:text-on-primary'
                } ${!sidebarOpen && 'justify-center'}`}
                title={!sidebarOpen ? item.label : undefined}
              >
                <Icon size={18} />
                {sidebarOpen && item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 keyline">
          <div className={`flex items-center gap-3 mb-3 ${!sidebarOpen && 'justify-center'}`}>
            <div className="w-8 h-8 rounded-full bg-accent text-primary flex items-center justify-center font-bold text-xs font-sans">AD</div>
            {sidebarOpen && (
              <div className="min-w-0">
                <p className="text-xs font-semibold text-on-primary truncate">Admin User</p>
                <p className="text-[10px] text-on-primary/50 uppercase tracking-wider">Senior Curator</p>
              </div>
            )}
          </div>
          <button
            onClick={handleLogout}
            className={`w-full flex items-center gap-3 px-3 py-2 text-sm text-error/80 hover:text-error hover:bg-error-container/20 transition-all duration-300 rounded ${!sidebarOpen && 'justify-center'}`}
            title={!sidebarOpen ? 'Logout' : undefined}
          >
            <LogOut size={16} />
            {sidebarOpen && 'Logout'}
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        <header className="h-14 bg-surface-bright keyline flex items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <span className="font-sans text-xs uppercase tracking-wider text-on-surface-variant">Management</span>
            <span className="text-on-surface-variant/30">/</span>
            <span className="font-sans text-sm font-semibold text-primary">
              {menuItems.find(item => isActive(item.path))?.label || 'Management'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
            <span className="text-xs text-on-surface-variant font-semibold hidden sm:inline">Active Session</span>
          </div>
        </header>
        <div className="p-6">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
