import React from 'react';
import { Link } from 'react-router-dom';
import { Box, Cpu, Eye, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-[#D4AF37]/25 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#D4AF37]/60 bg-[#111111] text-[#E5C158]">
                <Box className="h-5 w-5" />
              </div>
              <div>
                <p className="font-bold text-[#111111]">CubePilot Solver</p>
                <p className="text-xs font-medium text-[#B8891B]">
                  Capture. Analyze. Solve. Learn.
                </p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-neutral-600">
              AI-powered 3×3 Rubik&apos;s Cube solver combining computer vision color
              detection, cubie-level legality validation, Kociemba&apos;s Two-Phase
              algorithm, and interactive 3D guidance.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Workflow
            </p>
            <ul className="mt-3 space-y-2 text-sm text-neutral-700">
              <li>
                <Link to="/input" className="hover:text-[#B8891B]">
                  Manual Color Input
                </Link>
              </li>
              <li>
                <Link to="/upload" className="hover:text-[#B8891B]">
                  6-Face Photo Scanner
                </Link>
              </li>
              <li>
                <Link to="/validate" className="hover:text-[#B8891B]">
                  Cube Validation Engine
                </Link>
              </li>
              <li>
                <Link to="/visualizer" className="hover:text-[#B8891B]">
                  Interactive 3D Visualizer
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Core Technologies
            </p>
            <div className="mt-3 space-y-2.5 text-sm text-neutral-700">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#B8891B]" />
                <span>Kociemba Two-Phase Solver</span>
              </div>
              <div className="flex items-center gap-2">
                <Eye className="h-4 w-4 text-[#111111]" />
                <span>RGB + HSV Computer Vision</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Parity &amp; Orientation Legality Checks</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-black/10 pt-6 text-xs text-neutral-500 sm:flex-row">
          <p>
            © {new Date().getFullYear()} CubePilot Solver. Standard 3×3×3 Rubik&apos;s Cube
            Platform.
          </p>
          <div className="flex items-center gap-4">
            <Link to="/about" className="hover:text-[#111111]">
              About Architecture
            </Link>
            <Link to="/solution" className="hover:text-[#111111]">
              Solution Guide
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
