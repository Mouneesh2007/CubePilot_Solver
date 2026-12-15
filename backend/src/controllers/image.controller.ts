import { Request, Response } from 'express';
import {
  detectCubeFaceFromBuffer,
  ImageValidationError,
  validateUploadedImageMeta,
} from '../services/image-processing.service';
import { FaceName } from '../types/cube.types';
import { FACE_NAMES } from '../utils/cube-notation';

function parseOptionalFace(rawFace: unknown): FaceName | undefined {
  if (typeof rawFace !== 'string' || !rawFace.trim()) return undefined;
  const clean = rawFace.trim().toLowerCase() as FaceName;
  return (FACE_NAMES as readonly string[]).includes(clean) ? clean : undefined;
}

export async function uploadImageController(req: Request, res: Response): Promise<void> {
  try {
    const file = req.file;
    if (!file) {
      res.status(400).json({
        success: false,
        error: 'No image file provided. Please attach an image under the "image" field.',
      });
      return;
    }

    validateUploadedImageMeta(file.mimetype, file.size);
    const face = parseOptionalFace(req.body?.face);

    res.status(200).json({
      success: true,
      face,
      fileName: file.originalname,
      mimeType: file.mimetype,
      sizeBytes: file.size,
      message: 'Image uploaded and validated successfully.',
    });
  } catch (err) {
    if (err instanceof ImageValidationError) {
      res.status(400).json({ success: false, error: err.message });
      return;
    }
    res.status(500).json({
      success: false,
      error: 'Unable to process uploaded image.',
    });
  }
}

export async function detectImageController(req: Request, res: Response): Promise<void> {
  try {
    const face = parseOptionalFace(req.body?.face);
    let buffer: Buffer | undefined;

    if (req.file) {
      validateUploadedImageMeta(req.file.mimetype, req.file.size);
      buffer = req.file.buffer;
    } else if (typeof req.body?.imageBase64 === 'string' && req.body.imageBase64.length > 0) {
      const match = req.body.imageBase64.match(
        /^data:(image\/(?:jpeg|jpg|png|webp));base64,(.+)$/i
      );
      if (!match) {
        res.status(400).json({
          success: false,
          error: 'Invalid base64 image format. Supported formats: JPG, JPEG, PNG, WEBP.',
        });
        return;
      }
      const mimeType = match[1];
      const decoded = Buffer.from(match[2], 'base64');
      validateUploadedImageMeta(mimeType, decoded.length);
      buffer = decoded;
    }

    if (!buffer) {
      res.status(400).json({
        success: false,
        error: 'No image provided. Send multipart file "image" or JSON "imageBase64".',
      });
      return;
    }

    const detection = await detectCubeFaceFromBuffer(buffer, face);
    res.status(200).json(detection);
  } catch (err) {
    if (err instanceof ImageValidationError) {
      res.status(400).json({ success: false, error: err.message });
      return;
    }
    res.status(422).json({
      success: false,
      error: 'Could not detect sticker colors from the provided image. Please try a clearer image.',
    });
  }
}
