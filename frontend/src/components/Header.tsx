import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Box, Menu, X, Sparkles, Wifi, WifiOff } from 'lucide-react';
import { useCube } from '../hooks/useCube';

const NAV_ITEMS = [
  { to: '/', label: 'Home' },
  { to: '/input', label: 'Solve Cube' },
  { to: '/upload', label: 'Photo Scan' },
  { to: '/visualizer', label: '3D Visualizer' },
  { to: '/#how-it-works', label: 'How It Works', isAnchor: true },
  { to: '/about', label: 'About' },
];

export const Header: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { backendOnline } = useCube();

  return (
    <header className="sticky top-0 z-50 border-b border-[#D4AF37]/25 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="group flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#D4AF37] via-[#B8891B] to-[#111111] p-[1.5px] shadow-glowGold">
            <div className="flex h-full w-full items-center justify-center rounded-[10.5px] bg-[#111111]">
              <Box className="h-5 w-5 text-[#E5C158] transition-transform duration-300 group-hover:rotate-12" />
            </div>
          </div>
          <div>
            <span className="block text-base font-bold tracking-tight text-[#111111]">
              CubePilot <span className="text-[#B8891B]">Solver</span>
            </span>
            <span className="hidden text-[11px] font-medium tracking-wide text-neutral-500 sm:block">
              Capture. Analyze. Solve. Learn.
            </span>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) =>
            item.isAnchor ? (
              <a
                key={item.to}
                href={item.to}
                className="rounded-lg px-3.5 py-2 text-sm font-medium text-neutral-700 transition-colors hover:bg-[#FAF6EA] hover:text-[#111111]"
              >
                {item.label}
              </a>
            ) : (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#111111] text-[#F3DC8B] ring-1 ring-[#D4AF37]/60'
                      : 'text-neutral-700 hover:bg-[#FAF6EA] hover:text-[#111111]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <div
            title={
              backendOnline === true
                ? 'Solver Backend Connected'
                : backendOnline === false
                ? 'Backend Offline'
                : 'Checking Solver Backend'
            }
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${
              backendOnline === true
                ? 'border-emerald-600/30 bg-emerald-50 text-emerald-700'
                : backendOnline === false
                ? 'border-rose-600/30 bg-rose-50 text-rose-700'
                : 'border-neutral-300 bg-neutral-100 text-neutral-600'
            }`}
          >
            {backendOnline === false ? (
              <WifiOff className="h-3.5 w-3.5" />
            ) : (
              <Wifi className="h-3.5 w-3.5" />
            )}
            <span>
              {backendOnline === true
                ? 'API Ready'
                : backendOnline === false
                ? 'API Offline'
                : 'Connecting'}
            </span>
          </div>

          <Link to="/input" className="glass-btn-primary">
            <Sparkles className="h-4 w-4 text-[#D4AF37]" />
            Get Started
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="inline-flex items-center justify-center rounded-xl border border-black/15 bg-white p-2 text-[#111111] hover:bg-[#FAF6EA] lg:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D4AF37]/25 bg-white/95 px-4 py-4 backdrop-blur-xl lg:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) =>
              item.isAnchor ? (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-neutral-700 hover:bg-[#FAF6EA] hover:text-[#111111]"
                >
                  {item.label}
                </a>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? 'bg-[#111111] text-[#F3DC8B]'
                        : 'text-neutral-700 hover:bg-[#FAF6EA] hover:text-[#111111]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              )
            )}
            <Link
              to="/input"
              onClick={() => setMobileOpen(false)}
              className="glass-btn-primary mt-2 w-full"
            >
              <Sparkles className="h-4 w-4 text-[#D4AF37]" />
              Get Started
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
};
