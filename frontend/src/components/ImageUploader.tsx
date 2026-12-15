import React, { useRef, useState } from 'react';
import {
  Upload,
  Trash2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Camera,
} from 'lucide-react';
import { CubeColor, FaceName, UploadedFaceImage } from '../types/cube';
import { FACE_METADATA } from '../utils/cubeUtils';
import { CUBE_COLOR_META } from '../utils/colorUtils';
import { CubeGrid } from './CubeGrid';
import { LoadingSpinner } from './LoadingSpinner';

interface ImageUploaderProps {
  face: FaceName;
  uploadState: UploadedFaceImage;
  faceStickers: CubeColor[];
  selectedColor: CubeColor;
  onFileSelected: (face: FaceName, file: File) => void;
  onClear: (face: FaceName) => void;
  onManualStickerEdit: (face: FaceName, index: number, color: CubeColor) => void;
}

const ACCEPTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_BYTES = 10 * 1024 * 1024;

export const ImageUploader: React.FC<ImageUploaderProps> = ({
  face,
  uploadState,
  faceStickers,
  selectedColor,
  onFileSelected,
  onClear,
  onManualStickerEdit,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const meta = FACE_METADATA[face];
  const centerMeta = CUBE_COLOR_META[meta.centerColor];

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    setLocalError(null);

    if (!ACCEPTED_TYPES.includes(file.type.toLowerCase())) {
      setLocalError('Unsupported format. Please upload JPG, JPEG, PNG, or WEBP.');
      return;
    }
    if (file.size > MAX_BYTES) {
      setLocalError('File exceeds the 10 MB maximum size limit.');
      return;
    }
    onFileSelected(face, file);
  };

  const displayError = localError || uploadState.error;

  return (
    <div className="glass-card flex flex-col gap-4 p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className="h-3.5 w-3.5 rounded-full border border-[#111111]/40"
            style={{ backgroundColor: centerMeta.hex }}
          />
          <div>
            <h3 className="text-sm font-bold text-[#111111]">
              {meta.label} Face{' '}
              <span className="font-mono text-xs text-[#8F6810]">({meta.letter})</span>
            </h3>
            <p className="text-[11px] text-neutral-500">{meta.orientationHint}</p>
          </div>
        </div>

        {uploadState.status === 'detected' && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600/30 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
            <CheckCircle2 className="h-3 w-3" />
            Detected
          </span>
        )}
        {uploadState.status === 'uploading' && (
          <LoadingSpinner size="sm" label="Analyzing" />
        )}
      </div>

      {/* Dropzone / Preview */}
      {!uploadState.previewUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          onClick={() => inputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-7 text-center transition-all ${
            dragOver
              ? 'border-[#D4AF37] bg-[#FAF6EA]'
              : 'border-black/15 bg-[#FAF8F2] hover:border-[#D4AF37] hover:bg-[#FAF6EA]'
          }`}
        >
          <div className="mb-2.5 flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/40 bg-[#111111] text-[#E5C158]">
            <Camera className="h-5 w-5" />
          </div>
          <p className="text-sm font-semibold text-[#111111]">
            Drop {meta.label.toLowerCase()} face photo or click to browse
          </p>
          <p className="mt-1 text-xs text-neutral-500">
            JPG, JPEG, PNG, WEBP up to 10 MB
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-black/15 bg-[#141414]">
            <img
              src={uploadState.previewUrl}
              alt={`${meta.label} cube face preview`}
              className="h-44 w-full object-contain"
            />
            <div className="flex items-center justify-between border-t border-black/10 bg-white px-3 py-2 text-xs">
              <span className="truncate font-mono text-neutral-700">
                {uploadState.fileName} (
                {(uploadState.fileSize / (1024 * 1024)).toFixed(2)} MB)
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => inputRef.current?.click()}
                  className="inline-flex items-center gap-1 rounded-lg border border-black/15 bg-[#FAF8F2] px-2 py-1 text-xs font-medium text-[#111111] hover:border-[#D4AF37]"
                  title="Replace image"
                >
                  <RefreshCw className="h-3 w-3" />
                  Replace
                </button>
                <button
                  type="button"
                  onClick={() => onClear(face)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-600/25 bg-rose-50 px-2 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                  title="Delete image"
                >
                  <Trash2 className="h-3 w-3" />
                  Delete
                </button>
              </div>
            </div>
          </div>

          {uploadState.detection && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-neutral-600">
                  CV Confidence (
                  {uploadState.detection.source === 'backend' ? 'Server CV' : 'Canvas CV'}):
                </span>
                <span
                  className={`font-mono font-bold ${
                    uploadState.detection.reliable
                      ? 'text-emerald-700'
                      : 'text-amber-700'
                  }`}
                >
                  {Math.round(uploadState.detection.averageConfidence * 100)}%
                </span>
              </div>

              {uploadState.detection.warning && (
                <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-50 p-2.5 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <span>{uploadState.detection.warning}</span>
                </div>
              )}

              <CubeGrid
                face={face}
                stickers={faceStickers}
                selectedColor={selectedColor}
                onStickerClick={onManualStickerEdit}
                lockCenter={false}
                confidences={uploadState.detection.stickers.map((s) => s.confidence)}
                compact
              />
              <p className="text-[11px] text-neutral-500">
                Click any sticker above to correct misdetected colors using the active palette.
              </p>
            </div>
          )}
        </div>
      )}

      {displayError && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-500/35 bg-rose-50 p-3 text-xs text-rose-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{displayError}</span>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files?.[0]);
          e.target.value = '';
        }}
      />

      {!uploadState.previewUrl && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="glass-btn-secondary w-full py-2 text-xs"
        >
          <Upload className="h-3.5 w-3.5 text-[#B8891B]" />
          Browse {meta.label} Image
        </button>
      )}
    </div>
  );
};
