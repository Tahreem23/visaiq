import { NavLink } from 'react-router-dom';
import { appRoutes } from '../../routes/appRoutes';

const groupedRoutes = appRoutes.reduce<Record<string, typeof appRoutes>>(
  (groups, route) => {
    const group = groups[route.section] ?? [];
    groups[route.section] = [...group, route];
    return groups;
  },
  {},
);

export default function Sidebar() {
  return (
    <aside className="hidden w-72 shrink-0 border-r border-slate-200/80 bg-white/95 backdrop-blur lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div className="border-b border-slate-200/80 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-brand-700 text-sm font-semibold text-white shadow-sm shadow-blue-900/20">
            VI
          </div>
          <div>
            <p className="text-base font-semibold tracking-tight text-slate-950">
              VisaIQ
            </p>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Enterprise Review
            </p>
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
        {Object.entries(groupedRoutes).map(([section, routes]) => (
          <div key={section}>
            <p className="px-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
              {section}
            </p>
            <div className="mt-2 space-y-1">
              {routes.map((route) => (
                <NavLink
                  key={route.path}
                  to={`/${route.path}`}
                  className={({ isActive }) =>
                    [
                      'block rounded-md px-3 py-2.5 text-sm font-medium transition duration-200',
                      isActive
                        ? 'bg-brand-50 text-brand-800 ring-1 ring-inset ring-brand-100 shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-950',
                    ].join(' ')
                  }
                >
                  {route.label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-slate-200/80 px-6 py-4">
        <p className="text-xs text-slate-500">Operational environment</p>
        <p className="mt-1 text-sm font-medium text-slate-800">Production</p>
      </div>
    </aside>
  );
}
