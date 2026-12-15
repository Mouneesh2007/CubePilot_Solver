import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Camera,
  Palette,
  ShieldCheck,
  Cpu,
  Box,
  ListChecks,
  ArrowRight,
  Sparkles,
  History,
} from 'lucide-react';
import { ThreeCube } from '../components/ThreeCube';
import { applyMoveToCubeState, createSolvedCubeState } from '../utils/cubeUtils';
import { useCube } from '../hooks/useCube';

const FEATURES = [
  {
    icon: Camera,
    title: 'Smart Color Detection',
    description:
      'Analyze photos of all six cube faces using HTML5 Canvas & server CV with RGB + HSV color distance and glare filtering.',
    accent: 'text-[#8F6810] bg-[#FAF6EA] border-[#D4AF37]/40',
  },
  {
    icon: Palette,
    title: 'Manual Cube Input',
    description:
      'Interactive 3×3 sticker grids with locked orientation centers, live sticker counters, and instant 3D synchronization.',
    accent: 'text-[#111111] bg-[#F3EFE6] border-black/15',
  },
  {
    icon: ShieldCheck,
    title: 'Intelligent Cube Validation',
    description:
      'Full mathematical legality checks covering sticker counts, center positions, corner twist, edge flip, and permutation parity.',
    accent: 'text-emerald-700 bg-emerald-50 border-emerald-600/25',
  },
  {
    icon: Cpu,
    title: 'Advanced Solving Algorithm',
    description:
      "Powered by Kociemba's Two-Phase Algorithm to compute short, verified move sequences in milliseconds.",
    accent: 'text-[#F3DC8B] bg-[#111111] border-[#D4AF37]/60',
  },
  {
    icon: Box,
    title: 'Interactive 3D Visualization',
    description:
      '27-cubelet Three.js model with smooth layer rotations, orbit camera drag, zoom, and highlighted active faces.',
    accent: 'text-[#8F6810] bg-[#FAF6EA] border-[#D4AF37]/40',
  },
  {
    icon: ListChecks,
    title: 'Step-by-Step Guidance',
    description:
      'Beginner-friendly move cards explaining each rotation in plain English with Play, Pause, Previous, and Next controls.',
    accent: 'text-[#111111] bg-[#F3EFE6] border-black/15',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: 'Step 1',
    title: 'Capture all six cube faces',
    detail:
      'Upload clear photos of Front, Back, Left, Right, Up, and Down—or enter sticker colors manually.',
  },
  {
    step: 'Step 2',
    title: 'Detect the sticker colors',
    detail:
      'Our RGB + HSV vision pipeline samples central sticker regions and lets you refine any sticker with one click.',
  },
  {
    step: 'Step 3',
    title: 'Validate the cube configuration',
    detail:
      'Backend checks verify all 54 stickers, center orientation, and corner/edge parity so impossible cubes are caught early.',
  },
  {
    step: 'Step 4',
    title: 'Generate the solution',
    detail:
      "Kociemba's Two-Phase solver computes an efficient, verified move sequence tailored to your exact scramble.",
  },
  {
    step: 'Step 5',
    title: 'Follow the animated solving instructions',
    detail:
      'Step through each move in sync with the 3D Rubik’s Cube animation until every face is solved.',
  },
];

export const Home: React.FC = () => {
  const { recentSessions, loadSession } = useCube();

  const heroCubeState = useMemo(
    () =>
      applyMoveToCubeState(
        createSolvedCubeState(),
        "R U2 F' L D' B2 R' U F2 L'"
      ),
    []
  );

  return (
    <div className="relative overflow-hidden">
      {/* Subtle animated gold shimmer particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {[
          { left: '8%', top: '14%', size: 'h-2 w-2', delay: 0 },
          { left: '24%', top: '68%', size: 'h-1.5 w-1.5', delay: 1.2 },
          { left: '48%', top: '18%', size: 'h-2.5 w-2.5', delay: 0.6 },
          { left: '72%', top: '72%', size: 'h-2 w-2', delay: 1.8 },
          { left: '88%', top: '28%', size: 'h-1.5 w-1.5', delay: 0.9 },
        ].map((p, idx) => (
          <motion.span
            key={idx}
            animate={{ y: [0, -18, 0], opacity: [0.3, 0.75, 0.3] }}
            transition={{
              duration: 5 + idx,
              repeat: Infinity,
              delay: p.delay,
              ease: 'easeInOut',
            }}
            className={`absolute rounded-full bg-[#D4AF37]/50 blur-[0.5px] ${p.size}`}
            style={{ left: p.left, top: p.top }}
          />
        ))}
      </div>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pb-16 pt-10 sm:px-6 lg:px-8 lg:pt-16">
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6"
          >
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#D4AF37]/50 bg-[#111111] px-3.5 py-1.5 text-xs font-semibold text-[#F3DC8B] shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
              AI Computer Vision + Kociemba Two-Phase Solver
            </div>

            <h1 className="text-4xl font-extrabold tracking-tight text-[#111111] sm:text-5xl lg:text-6xl">
              Your Smart{' '}
              <span className="bg-gradient-to-r from-[#B8891B] via-[#D4AF37] to-[#111111] bg-clip-text text-transparent">
                Rubik&apos;s Cube
              </span>{' '}
              Solver
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
              Upload your scrambled cube or enter its colors manually. Let CubePilot
              guide you through every move.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link to="/input" className="glass-btn-primary px-6 py-3 text-base">
                Start Solving
                <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
              </Link>
              <a
                href="#how-it-works"
                className="glass-btn-secondary px-6 py-3 text-base"
              >
                Explore How It Works
              </a>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 sm:max-w-md">
              <div className="glass-panel p-3 text-center">
                <p className="font-mono text-lg font-bold text-[#8F6810]">≤ 22</p>
                <p className="text-[11px] font-medium text-neutral-500">
                  Optimal-range moves
                </p>
              </div>
              <div className="glass-panel p-3 text-center">
                <p className="font-mono text-lg font-bold text-[#111111]">54</p>
                <p className="text-[11px] font-medium text-neutral-500">
                  Stickers validated
                </p>
              </div>
              <div className="glass-panel p-3 text-center">
                <p className="font-mono text-lg font-bold text-[#8F6810]">3D</p>
                <p className="text-[11px] font-medium text-neutral-500">
                  Live move playback
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-6"
          >
            <div className="glass-card glow-border relative p-3 sm:p-5">
              <div className="mb-2 flex items-center justify-between px-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
                  Interactive 3D Preview
                </span>
                <span className="rounded-full border border-[#D4AF37]/40 bg-[#111111] px-2.5 py-0.5 text-[11px] font-semibold text-[#F3DC8B]">
                  Real-time WebGL
                </span>
              </div>
              <ThreeCube
                cubeState={heroCubeState}
                autoRotate
                heightClass="h-[340px] sm:h-[420px]"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Feature Cards */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-[#B8891B]">
            Capabilities
          </p>
          <h2 className="mt-2 text-2xl font-bold text-[#111111] sm:text-3xl">
            Everything Required to Solve Any 3×3 Cube
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="glass-card group p-6 transition-all hover:-translate-y-1 hover:border-[#D4AF37]"
              >
                <div
                  className={`mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feat.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-lg font-bold text-[#111111]">{feat.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-600">
                  {feat.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="glass-card p-6 sm:p-10">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-[#B8891B]">
                How It Works
              </p>
              <h2 className="mt-2 text-2xl font-bold text-[#111111] sm:text-3xl">
                Five Steps from Scrambled to Solved
              </h2>
            </div>
            <Link to="/upload" className="glass-btn-secondary text-xs">
              <Camera className="h-4 w-4 text-[#B8891B]" />
              Try Photo Scan
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-5">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <div
                key={item.step}
                className="glass-panel flex flex-col justify-between p-4"
              >
                <div>
                  <span className="inline-block rounded-md border border-[#D4AF37]/50 bg-[#111111] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#F3DC8B]">
                    {item.step}
                  </span>
                  <h3 className="mt-3 text-sm font-bold text-[#111111]">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-neutral-600">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent LocalStorage Sessions */}
      {recentSessions.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          <div className="glass-card p-6">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-4 w-4 text-[#B8891B]" />
              <h3 className="text-base font-bold text-[#111111]">
                Recent Cube Sessions
              </h3>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {recentSessions.map((session) => (
                <Link
                  key={session.id}
                  to="/input"
                  onClick={() => loadSession(session)}
                  className="glass-panel flex items-center justify-between p-3.5 transition-all hover:border-[#D4AF37]"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#111111]">
                      {session.label}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-neutral-500">
                      {new Date(session.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[#B8891B]" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
