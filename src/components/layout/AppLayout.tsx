import { Outlet } from 'react-router-dom';
import DemoModeButton from '../DemoModeButton';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="flex min-h-screen">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopNavbar />
          <main className="flex-1 px-6 py-6 lg:px-8">
            <Outlet />
          </main>
        </div>
      </div>
      <DemoModeButton />
    </div>
  );
}
