import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, isFirebaseConfigured } from './firebase';
import { compressImageToWebP, fileToDataUrl } from '../utils/imageOptimizer';

/**
 * Optimizes an image to WebP (< 250KB target) and uploads to Firebase Storage
 * if configured, or returns a compressed Data URL in local Demo Mode.
 */
export async function uploadProductImage(file, folder = 'products') {
  const optimizedFile = await compressImageToWebP(file);

  if (isFirebaseConfigured && storage) {
    const safeName = `${Date.now()}-${optimizedFile.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const storageRef = ref(storage, `${folder}/${safeName}`);
    const snapshot = await uploadBytes(storageRef, optimizedFile, {
      contentType: 'image/webp',
    });
    const url = await getDownloadURL(snapshot.ref);
    return { url, mode: 'firebase', sizeBytes: optimizedFile.size };
  }

  // Demo mode: convert compressed WebP to Data URL for localStorage persistence
  const dataUrl = await fileToDataUrl(optimizedFile);
  return { url: dataUrl, mode: 'demo', sizeBytes: optimizedFile.size };
}
