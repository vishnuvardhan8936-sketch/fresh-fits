/**
 * Compresses an image file using HTML5 Canvas and converts it to WebP,
 * targeting under 250KB per image where feasible.
 */
export async function compressImageToWebP(file, { maxWidth = 1200, maxHeight = 1500, targetBytes = 240 * 1024 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = async () => {
        let { width, height } = img;
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        const toBlobAtQuality = (q) =>
          new Promise((res) => canvas.toBlob((blob) => res(blob), 'image/webp', q));

        let quality = 0.86;
        let blob = await toBlobAtQuality(quality);

        // Iteratively step down quality if needed to stay under 250KB
        while (blob && blob.size > targetBytes && quality > 0.45) {
          quality -= 0.1;
          blob = await toBlobAtQuality(quality);
        }

        if (!blob) {
          reject(new Error('Could not encode WebP image.'));
          return;
        }

        const optimizedFile = new File(
          [blob],
          `${file.name.replace(/\.[^/.]+$/, '')}.webp`,
          { type: 'image/webp' }
        );
        resolve(optimizedFile);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Failed to convert file to Data URL.'));
    reader.readAsDataURL(file);
  });
}
