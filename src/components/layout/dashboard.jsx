import { useState } from "react";
import { Pencil, Menu, Home, X } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import ProfileMenu from "@/components/profile-menu";

const menuItems = [
  { title: "Add Tasks", url: "add-task", icon: Home },
];

export default function Dashboard({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen relative overflow-hidden transition-colors
                    bg-gradient-to-br from-white via-slate-50 to-white
                    dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      {/* Ambient auras + subtle grid (works in both modes) */}
      <div className="pointer-events-none absolute inset-0">
        {/* Auras */}
        <div className="absolute -top-40 -left-20 h-96 w-96 rounded-full blur-3xl
                        bg-lime-500/15 dark:bg-lime-500/10" />
        <div className="absolute -bottom-32 -right-10 h-80 w-80 rounded-full blur-3xl
                        bg-emerald-400/15 dark:bg-emerald-500/10" />
        {/* Grid */}
        <div className="absolute inset-0 opacity-[0.06] dark:opacity-[0.07]
                        [background-image:linear-gradient(to_right,transparent_95%,rgba(0,0,0,0.25)_95%),linear-gradient(to_bottom,transparent_95%,rgba(0,0,0,0.25)_95%)]
                        dark:[background-image:linear-gradient(to_right,transparent_95%,rgba(255,255,255,0.15)_95%),linear-gradient(to_bottom,transparent_95%,rgba(255,255,255,0.15)_95%)]
                        [background-size:20px_20px]" />
      </div>

      <div className="flex lg:pl-64">
        {/* Desktop sidebar */}
        <aside className="hidden lg:flex fixed inset-y-0 left-0 z-50 w-64 flex-col
                          bg-white/70 ring-1 ring-black/5 backdrop-blur-xl
                          dark:bg-slate-950/70 dark:ring-white/10">
          <div className="flex items-center gap-3 px-4 py-6">
            <div className="grid h-9 w-9 place-items-center rounded-xl
                            bg-gradient-to-br from-lime-500 to-emerald-600
                            shadow-lg shadow-emerald-900/30">
              <Pencil className="h-4 w-4 text-slate-950" />
            </div>
            <div className="text-lg font-semibold tracking-tight
                            text-slate-900 dark:text-white">
              Admin Panel
            </div>
          </div>

          <nav className="px-2 space-y-2">
            {menuItems.map((item) => (
              <a
                key={item.title}
                href={item.url}
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all
                           text-slate-700 hover:text-slate-900 hover:bg-lime-400/10 ring-1 ring-transparent hover:ring-lime-400/20
                           dark:text-slate-200 dark:hover:text-white"
              >
                <div className="grid h-9 w-9 place-items-center rounded-lg
                                bg-slate-100 group-hover:bg-slate-200
                                dark:bg-slate-800/60 dark:group-hover:bg-slate-700/60 transition-colors">
                  <item.icon size={16} className="text-lime-600 dark:text-lime-400 group-hover:text-lime-700 dark:group-hover:text-lime-300" />
                </div>
                <span className="font-medium">{item.title}</span>
              </a>
            ))}
          </nav>

          <div className="mt-auto h-1 w-full
                          bg-gradient-to-r from-transparent via-lime-500/30 to-transparent" />
        </aside>

        {/* Mobile sidebar (slide-over) */}
        <div
          className={`fixed inset-y-0 left-0 z-50 w-64 sm:w-72 transform transition-transform duration-300 lg:hidden
                      bg-white/85 ring-1 ring-black/5 backdrop-blur-xl
                      dark:bg-slate-950/80 dark:ring-white/10
                      ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
        >
          <div className="flex items-center justify-between px-4 py-4 border-b border-black/10 dark:border-white/10">
            <div className="flex items-center gap-3">
              <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-lime-500 to-emerald-600 shadow-lg shadow-emerald-900/30">
                <Pencil className="h-4 w-4 text-slate-950" />
              </div>
              <div className="text-lg font-semibold text-slate-900 dark:text-white">Admin Panel</div>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-2 hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <X size={20} className="text-slate-700 dark:text-slate-300" />
            </button>
          </div>

          <nav className="px-3 py-4 space-y-2 overflow-y-auto">
            {menuItems.map((item) => (
              <a
                key={item.title}
                href={item.url}
                onClick={() => setSidebarOpen(false)}
                className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-all
                           text-slate-700 hover:text-slate-900 hover:bg-lime-400/10 ring-1 ring-transparent hover:ring-lime-400/20
                           dark:text-slate-200 dark:hover:text-white"
              >
                <div className="grid h-9 w-9 place-items-center rounded-lg
                                bg-slate-100 group-hover:bg-slate-200
                                dark:bg-slate-800/60 dark:group-hover:bg-slate-700/60 transition-colors">
                  <item.icon size={16} className="text-lime-600 dark:text-lime-400 group-hover:text-lime-700 dark:group-hover:text-lime-300" />
                </div>
                <span className="font-medium">{item.title}</span>
              </a>
            ))}
          </nav>
        </div>

        {/* Backdrop for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main column */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top bar */}
          <header className="sticky top-0 z-30 w-full border-b border-black/10 bg-white/70 backdrop-blur-xl
                             dark:border-white/10 dark:bg-slate-950/60">
            <div className="flex items-center justify-between px-4 sm:px-6 py-3">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSidebarOpen((s) => !s)}
                  className="lg:hidden rounded-xl p-2 ring-1 ring-black/10 bg-white/60 hover:bg-white/80
                             dark:ring-white/10 dark:bg-slate-900/60 dark:hover:bg-slate-800/60 transition"
                >
                  <Menu size={18} className="text-lime-600 dark:text-lime-400" />
                </button>
                <h1 className="text-lg sm:text-xl font-semibold tracking-tight
                               bg-gradient-to-r from-lime-600 to-emerald-500 bg-clip-text text-transparent
                               dark:from-lime-400 dark:to-emerald-300">
                  Task Manager
                </h1>
              </div>
              <div className="flex items-center gap-2 sm:gap-3">
                <div className="rounded-xl p-1.5 ring-1 ring-black/10 bg-white/60 hover:bg-white/80 transition
                                dark:ring-white/10 dark:bg-slate-900/60 dark:hover:bg-slate-800/60">
                  <ModeToggle />
                </div>
                <div className="rounded-xl ring-1 ring-black/10 bg-white/60 hover:bg-white/80 transition
                                dark:ring-white/10 dark:bg-slate-900/60 dark:hover:bg-slate-800/60">
                  <ProfileMenu />
                </div>
              </div>
            </div>
          </header>

          {/* Content */}
          <main className="p-3 sm:p-4 lg:p-6 flex-1">
            <div className="min-h-[calc(100vh-120px)] sm:min-h-[calc(100vh-140px)]
                            rounded-2xl p-4 sm:p-6 shadow-2xl transition
                            ring-1 ring-black/10 bg-white/80 backdrop-blur-xl
                            dark:ring-white/10 dark:bg-slate-950/60">
              <div className="text-slate-900 dark:text-slate-100 w-full overflow-hidden">
                {children || (
                  <div className="space-y-6">
                    <h2 className="text-xl sm:text-2xl font-bold">Welcome to Dashboard</h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <a
                        href="add-task"
                        className="group cursor-pointer rounded-xl p-4 ring-1 ring-black/10 bg-white/70 hover:bg-white shadow-lg transition
                                   dark:ring-white/10 dark:bg-slate-900/60 dark:hover:bg-slate-800/60"
                      >
                        <h3 className="mb-2 font-semibold text-lime-700 group-hover:text-lime-800
                                       dark:text-lime-300 dark:group-hover:text-lime-200">
                          Tasks
                        </h3>
                        <p className="text-sm text-slate-600 dark:text-slate-300">
                          Manage tasks records and information
                        </p>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
