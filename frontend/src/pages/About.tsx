import React from 'react';
import { Link } from 'react-router-dom';
import { Cpu, Eye, ShieldCheck, Box, ArrowRight, BookOpen } from 'lucide-react';

const NOTATION_GUIDE = [
  { move: "R / R' / R2", desc: 'Right face clockwise / anticlockwise / 180°' },
  { move: "L / L' / L2", desc: 'Left face clockwise / anticlockwise / 180°' },
  { move: "U / U' / U2", desc: 'Upper (Top) face clockwise / anticlockwise / 180°' },
  { move: "D / D' / D2", desc: 'Down (Bottom) face clockwise / anticlockwise / 180°' },
  { move: "F / F' / F2", desc: 'Front face clockwise / anticlockwise / 180°' },
  { move: "B / B' / B2", desc: 'Back face clockwise / anticlockwise / 180°' },
];

export const About: React.FC = () => {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8">
        <span className="text-xs font-bold uppercase tracking-widest text-[#B8891B]">
          Architecture &amp; Engineering
        </span>
        <h1 className="mt-1 text-3xl font-bold text-[#111111] sm:text-4xl">
          About CubePilot Solver
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-neutral-600 sm:text-base">
          CubePilot Solver is an end-to-end full-stack platform combining real computer
          vision color extraction, group-theoretic cube legality checks, Kociemba&apos;s
          Two-Phase algorithm, and a 27-cubelet interactive 3D WebGL engine.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="glass-card p-6">
          <div className="mb-3 flex items-center gap-2.5 text-[#B8891B]">
            <Cpu className="h-5 w-5" />
            <h2 className="text-lg font-bold text-[#111111]">
              Kociemba Two-Phase Algorithm
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-neutral-600">
            Rather than solving layer-by-layer with 60–100 moves, CubePilot uses Herbert
            Kociemba&apos;s Two-Phase Algorithm. Phase 1 reduces any scrambled cube into the
            subgroup{' '}
            <code className="rounded bg-[#FAF6EA] px-1.5 py-0.5 font-mono font-semibold text-[#8F6810]">
              G1 = ⟨U, D, R2, L2, F2, B2⟩
            </code>{' '}
            by orienting all edges and corners and placing middle-layer edges. Phase 2
            solves the cube inside{' '}
            <code className="rounded bg-[#FAF6EA] px-1.5 py-0.5 font-mono font-semibold text-[#8F6810]">
              G1
            </code>{' '}
            using pruning tables, producing short ~18–22 move solutions verified directly
            against the initial state.
          </p>
        </div>

        <div className="glass-card p-6">
          <div className="mb-3 flex items-center gap-2.5 text-[#111111]">
            <Eye className="h-5 w-5" />
            <h2 className="text-lg font-bold text-[#111111]">
              RGB + HSV Computer Vision Pipeline
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-neutral-600">
            Uploaded photographs are decoded on both the browser HTML5 Canvas and the
            Node.js Sharp CV backend. The pipeline locates the 3×3 sticker grid, samples
            the inner 44% of each sticker to avoid plastic borders, trims specular glare
            and dark outlier pixels, normalizes dim exposure, and scores Euclidean RGB +
            weighted HSV distance against calibrated sticker profiles.
          </p>
        </div>

        <div className="glass-card p-6">
          <div className="mb-3 flex items-center gap-2.5 text-emerald-700">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-lg font-bold text-[#111111]">
              Mathematical Cube Legality Checks
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-neutral-600">
            Having 9 stickers of each color is necessary—but not sufficient—for a valid
            cube. The backend validation service parses all 8 corner cubies and 12 edge
            cubies to enforce uniqueness, corner twist invariant (sum mod 3 = 0), edge
            flip invariant (sum mod 2 = 0), and equal corner/edge permutation parity.
          </p>
        </div>

        <div className="glass-card p-6">
          <div className="mb-3 flex items-center gap-2.5 text-[#B8891B]">
            <Box className="h-5 w-5" />
            <h2 className="text-lg font-bold text-[#111111]">
              Synchronized 3D WebGL Engine
            </h2>
          </div>
          <p className="text-sm leading-relaxed text-neutral-600">
            Built with Three.js and React Three Fiber, the 3D cube renders 27 individual
            cubelets mapped identically to the solver&apos;s{' '}
            <code className="rounded bg-[#FAF6EA] px-1.5 py-0.5 font-mono font-semibold text-[#8F6810]">
              URFDLB
            </code>{' '}
            facelet order. Every Play, Next, and Previous action physically rotates the
            exact 9-cubelet layer around its outward axis before committing the post-move
            state.
          </p>
        </div>
      </div>

      {/* Standard Notation Reference */}
      <div className="glass-card mt-8 p-6">
        <div className="mb-4 flex items-center gap-2.5">
          <BookOpen className="h-5 w-5 text-[#B8891B]" />
          <h2 className="text-lg font-bold text-[#111111]">
            Standard Singmaster Move Notation
          </h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {NOTATION_GUIDE.map((item) => (
            <div key={item.move} className="glass-panel p-3.5">
              <p className="font-mono text-sm font-bold text-[#8F6810]">{item.move}</p>
              <p className="mt-1 text-xs text-neutral-600">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/input" className="glass-btn-primary">
            Start Solving Now
            <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
          </Link>
          <Link to="/upload" className="glass-btn-secondary">
            Try 6-Face Photo Scanner
          </Link>
        </div>
      </div>
    </div>
  );
};
