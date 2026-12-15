import { Router, Request, Response, NextFunction } from 'express';
import multer from 'multer';
import {
  detectImageController,
  uploadImageController,
} from '../controllers/image.controller';
import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
} from '../services/image-processing.service';

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGE_BYTES,
    files: 1,
  },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_IMAGE_MIME_TYPES.has(file.mimetype.toLowerCase())) {
      cb(null, true);
    } else {
      cb(
        new multer.MulterError('LIMIT_UNEXPECTED_FILE', file.fieldname)
      );
    }
  },
});

function handleMulterUpload(req: Request, res: Response, next: NextFunction): void {
  upload.single('image')(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        res.status(400).json({
          success: false,
          error: `Image exceeds the maximum allowed size of ${Math.round(MAX_IMAGE_BYTES / (1024 * 1024))} MB.`,
        });
        return;
      }
      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        res.status(400).json({
          success: false,
          error: 'Unsupported image format. Please upload JPG, JPEG, PNG, or WEBP.',
        });
        return;
      }
    }

    res.status(400).json({
      success: false,
      error: 'Invalid image upload payload.',
    });
  });
}

router.post('/upload', handleMulterUpload, uploadImageController);
router.post('/detect', handleMulterUpload, detectImageController);

export default router;
