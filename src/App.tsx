import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { Topbar } from './components/layout/Topbar';
import { Dashboard } from './views/Dashboard';
import { Control } from './views/Control';
import { Directividad } from './views/Directividad';
import { Parametros } from './views/Parametros';
import { Reporte } from './views/Reporte';

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-56">
        <Topbar />
        <main className="mt-14 min-h-[calc(100vh-3.5rem)]">{children}</main>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/control" element={<Control />} />
          <Route path="/directividad" element={<Directividad />} />
          <Route path="/parametros" element={<Parametros />} />
          <Route path="/reporte" element={<Reporte />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}

export default App;
