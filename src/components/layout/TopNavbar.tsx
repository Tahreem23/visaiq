import { NavLink, useLocation } from 'react-router-dom';
import { appRoutes } from '../../routes/appRoutes';

export default function TopNavbar() {
  const location = useLocation();
  const currentRoute =
    appRoutes.find((route) => location.pathname.includes(route.path)) ??
    appRoutes[0];

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="flex min-h-16 items-center justify-between gap-4 px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-700">
            VisaIQ
          </p>
          <h1 className="text-lg font-semibold tracking-tight text-slate-950">
            {currentRoute.label}
          </h1>
        </div>

        <nav className="flex max-w-full gap-2 overflow-x-auto lg:hidden">
          {appRoutes.map((route) => (
            <NavLink
              key={route.path}
              to={`/${route.path}`}
              className={({ isActive }) =>
                [
                  'whitespace-nowrap rounded px-3 py-2 text-sm font-medium',
                  isActive
                    ? 'bg-brand-700 text-white'
                    : 'bg-slate-100 text-slate-600',
                ].join(' ')
              }
            >
              {route.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <div className="text-right">
            <p className="text-sm font-medium text-slate-800">Visa Ops Team</p>
            <p className="text-xs text-slate-500">Reviewer workspace</p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-700">
            VO
          </div>
        </div>
      </div>
    </header>
  );
}
