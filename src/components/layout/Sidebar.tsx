import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  SlidersHorizontal,
  Radio,
  BarChart3,
  FileText,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/control', icon: SlidersHorizontal, label: 'Control' },
  { to: '/directividad', icon: Radio, label: 'Directividad' },
  { to: '/parametros', icon: BarChart3, label: 'Parámetros' },
  { to: '/reporte', icon: FileText, label: 'Reporte' },
];

export function Sidebar() {
  return (
    <aside className="fixed left-0 top-0 h-screen w-56 bg-white border-r border-gray-200 flex flex-col z-40">
      {/* Logo area */}
      <div className="px-5 py-5 border-b border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-gray-900 rounded flex items-center justify-center flex-shrink-0">
            <span className="text-white text-xs font-bold">LAV</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-gray-900 leading-tight truncate">Laboratorio</p>
            <p className="text-xs text-gray-500 leading-tight truncate">Acústica y Vibraciones</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-gray-100 text-gray-900'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900'
              }`
            }
          >
            <Icon size={18} strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-gray-200">
        <p className="text-xs text-gray-400">ISO 3382-1 · v0.1.0 MVP</p>
        <p className="text-xs text-gray-400 mt-0.5">UNAL Colombia</p>
      </div>
    </aside>
  );
}
