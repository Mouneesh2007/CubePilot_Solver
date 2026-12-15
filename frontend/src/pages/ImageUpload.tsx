import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Grid,
  Info,
  Sparkles,
} from 'lucide-react';
import { useCube } from '../hooks/useCube';
import { FACE_ORDER } from '../utils/cubeUtils';
import { analyzeImageOnCanvas, CUBE_COLORS_LIST } from '../utils/colorUtils';
import { detectImageApi, uploadImageApi } from '../services/imageService';
import { CubeColor, FaceName } from '../types/cube';
import { ImageUploader } from '../components/ImageUploader';
import { ColorPalette } from '../components/ColorPalette';
import { CubePreview } from '../components/CubePreview';
import { ProgressBar } from '../components/ProgressBar';

export const ImageUpload: React.FC = () => {
  const navigate = useNavigate();
  const {
    cubeState,
    selectedColor,
    setSelectedColor,
    setStickerColor,
    setFaceColors,
    uploads,
    updateUpload,
    clearUpload,
    isComplete,
  } = useCube();

  const uploadedFacesCount = useMemo(
    () => FACE_ORDER.filter((f) => uploads[f].status === 'detected').length,
    [uploads]
  );

  const colorCounts = useMemo(() => {
    const counts = {} as Record<CubeColor, number>;
    for (const c of CUBE_COLORS_LIST) counts[c] = 0;
    for (const face of FACE_ORDER) {
      for (const s of cubeState[face]) {
        if (s && counts[s] !== undefined) counts[s]++;
      }
    }
    return counts;
  }, [cubeState]);

  const handleFileSelected = async (face: FaceName, file: File) => {
    const previewUrl = URL.createObjectURL(file);
    updateUpload(face, {
      fileName: file.name,
      fileSize: file.size,
      previewUrl,
      status: 'uploading',
      error: undefined,
    });

    try {
      const canvasDetection = await analyzeImageOnCanvas(file, face);

      try {
        await uploadImageApi(file, face);
        const backendDetection = await detectImageApi(file, face);
        setFaceColors(face, backendDetection.colors);
        updateUpload(face, {
          status: 'detected',
          detection: backendDetection,
          error: undefined,
        });
      } catch {
        setFaceColors(face, canvasDetection.colors);
        updateUpload(face, {
          status: 'detected',
          detection: canvasDetection,
          error: undefined,
        });
      }
    } catch (err) {
      updateUpload(face, {
        status: 'error',
        error:
          err instanceof Error
            ? err.message
            : 'Unable to analyze this image. Please upload a clearer photo.',
      });
    }
  };

  const handleClearFace = (face: FaceName) => {
    clearUpload(face);
  };

  const allFacesCaptured = uploadedFacesCount === 6 && isComplete;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-[#B8891B]">
            Cube Input · Option B
          </span>
          <h1 className="mt-1 text-2xl font-bold text-[#111111] sm:text-3xl">
            6-Face Photo Upload &amp; AI Color Detection
          </h1>
          <p className="mt-1 text-sm text-neutral-600">
            Upload photos of all six Rubik&apos;s Cube faces. CubePilot extracts each 3×3
            sticker grid using RGB + HSV vision and lets you fine-tune any sticker.
          </p>
        </div>

        <Link to="/input" className="glass-btn-secondary">
          <Grid className="h-4 w-4 text-[#111111]" />
          Switch to Manual Input
        </Link>
      </div>

      {/* Upload checklist & status */}
      <div className="glass-card mb-6 p-4 sm:p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex-1">
            <ProgressBar
              value={uploadedFacesCount}
              max={6}
              label="Cube Faces Captured & Analyzed"
              accent={uploadedFacesCount === 6 ? 'green' : 'cyan'}
            />
          </div>

          <button
            type="button"
            disabled={!allFacesCaptured}
            onClick={() => navigate('/validate')}
            className="glass-btn-primary"
          >
            <Sparkles className="h-4 w-4 text-[#D4AF37]" />
            Validate &amp; Solve Cube
            <ArrowRight className="h-4 w-4 text-[#D4AF37]" />
          </button>
        </div>

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#FAF6EA] p-3 text-xs text-neutral-700">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#B8891B]" />
          <span>
            For best detection accuracy: center each cube face inside the photo under even
            lighting, avoid harsh specular glare, and follow the orientation hint on each
            card (White on Top, Green Front).
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:col-span-8">
          {FACE_ORDER.map((face) => (
            <ImageUploader
              key={face}
              face={face}
              uploadState={uploads[face]}
              faceStickers={cubeState[face]}
              selectedColor={selectedColor}
              onFileSelected={handleFileSelected}
              onClear={handleClearFace}
              onManualStickerEdit={setStickerColor}
            />
          ))}
        </div>

        <div className="space-y-4 lg:col-span-4">
          <ColorPalette
            selectedColor={selectedColor}
            onSelectColor={setSelectedColor}
            colorCounts={colorCounts}
          />

          <CubePreview cubeState={cubeState} />

          <div className="glass-panel p-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500">
              Face Upload Status
            </h3>
            <ul className="mt-3 space-y-2">
              {FACE_ORDER.map((face) => {
                const st = uploads[face].status;
                return (
                  <li
                    key={face}
                    className="flex items-center justify-between text-xs"
                  >
                    <span className="font-medium capitalize text-neutral-700">
                      {face} face
                    </span>
                    {st === 'detected' ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Ready
                      </span>
                    ) : st === 'uploading' ? (
                      <span className="font-medium text-[#8F6810]">Analyzing...</span>
                    ) : st === 'error' ? (
                      <span className="font-medium text-rose-600">Needs retry</span>
                    ) : (
                      <span className="text-neutral-400">Pending</span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
