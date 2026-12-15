import { FaceName, ImageDetectionResult } from '../types/cube';
import { apiRequest } from './api';

export async function uploadImageApi(
  file: File,
  face: FaceName
): Promise<{
  success: boolean;
  face?: FaceName;
  fileName: string;
  sizeBytes: number;
}> {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('face', face);

  return apiRequest('/image/upload', {
    method: 'POST',
    body: formData,
  });
}

export async function detectImageApi(
  file: File,
  face: FaceName
): Promise<ImageDetectionResult> {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('face', face);

  const res = await apiRequest<ImageDetectionResult>('/image/detect', {
    method: 'POST',
    body: formData,
  });
  return { ...res, source: 'backend' };
}
