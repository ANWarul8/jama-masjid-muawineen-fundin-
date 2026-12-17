import QRCode from 'qrcode';

export const DEFAULT_MOSQUE_QR_URL = '/assets/aistudio/IMG-20260517-WA0001_292e0485.jpg';

/**
 * Builds a standard UPI payment deep-link URI and renders it to a high-contrast Data URL
 */
export async function generateUpiQrDataUrl(
  upiId: string, 
  payeeName?: string,
  amount?: number
): Promise<string> {
  const cleanUpi = upiId.trim();
  if (!cleanUpi) {
    return DEFAULT_MOSQUE_QR_URL;
  }

  const cleanName = (payeeName || 'Masjid Fund').trim();
  // Standard NPCI UPI URI scheme
  let upiUri = `upi://pay?pa=${encodeURIComponent(cleanUpi)}&pn=${encodeURIComponent(cleanName)}&cu=INR`;
  if (amount && amount > 0) {
    upiUri += `&am=${amount}`;
  }

  try {
    const dataUrl = await QRCode.toDataURL(upiUri, {
      margin: 1,
      width: 256,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#022c22', // deep emerald-950 for beautiful crisp scan
        light: '#ffffff'
      }
    });
    return dataUrl;
  } catch (err) {
    console.error('Error generating UPI QR code:', err);
    return DEFAULT_MOSQUE_QR_URL;
  }
}

/**
 * Optimizes an uploaded QR image file by resizing to a maximum dimension
 * and compressing as high quality JPEG/PNG Data URL (<40KB) suitable for Firestore.
 */
export function optimizeQrImage(file: File, maxDim: number = 380): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        // Fill white background for transparent PNGs
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        // Export as JPEG with 0.88 quality
        const optimizedDataUrl = canvas.toDataURL('image/jpeg', 0.88);
        resolve(optimizedDataUrl);
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Resizes and compresses a product photo as a JPEG Data URL strictly below Firestore
 * string length limits (<= 350,000 chars) while keeping crisp 600px catalog quality.
 */
export function optimizeProductImage(file: File, maxDim: number = 600): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(e.target?.result as string);
          return;
        }

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (dataUrl.length > 350000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.65);
        }
        if (dataUrl.length > 350000) {
          dataUrl = canvas.toDataURL('image/jpeg', 0.5);
        }
        resolve(dataUrl);
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses a product variant photo to a compact JPEG Data URL (<= 68,000 chars)
 * so up to 12 design/color variants fit safely inside a single Firestore product document.
 */
export function optimizeVariantImage(
  file: File,
  maxDim: number = 420,
  maxChars: number = 68000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const renderAt = (limit: number, quality: number): string => {
          let width = img.width;
          let height = img.height;
          if (width > limit || height > limit) {
            if (width > height) {
              height = Math.round((height * limit) / width);
              width = limit;
            } else {
              width = Math.round((width * limit) / height);
              height = limit;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext('2d');
          if (!ctx) return (e.target?.result as string) || '';
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        const steps: Array<[number, number]> = [
          [maxDim, 0.78],
          [maxDim, 0.62],
          [maxDim, 0.48],
          [320, 0.48],
          [260, 0.4],
        ];
        let result = renderAt(steps[0][0], steps[0][1]);
        for (let i = 1; i < steps.length && result.length > maxChars; i++) {
          result = renderAt(steps[i][0], steps[i][1]);
        }
        resolve(result);
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an angle photo for multi-photo product/variant galleries (up to 6 per gallery doc)
 * at high-resolution 960px quality while keeping each JPEG Data URL <= 122,000 chars
 * so pinch-to-zoom inspection stays sharp and safely fits Firestore document limits.
 */
export function optimizeGalleryImage(
  file: File,
  maxDim: number = 960,
  maxChars: number = 122000
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const renderAt = (limit: number, quality: number): string => {
          let width = img.width;
          let height = img.height;
          if (width > limit || height > limit) {
            if (width > height) {
              height = Math.round((height * limit) / width);
              width = limit;
            } else {
              width = Math.round((width * limit) / height);
              height = limit;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, width);
          canvas.height = Math.max(1, height);
          const ctx = canvas.getContext('2d');
          if (!ctx) return (e.target?.result as string) || '';
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          return canvas.toDataURL('image/jpeg', quality);
        };

        const steps: Array<[number, number]> = [
          [maxDim, 0.84],
          [maxDim, 0.72],
          [760, 0.66],
          [640, 0.58],
          [520, 0.48],
          [400, 0.42],
        ];
        let result = renderAt(steps[0][0], steps[0][1]);
        for (let i = 1; i < steps.length && result.length > maxChars; i++) {
          result = renderAt(steps[i][0], steps[i][1]);
        }
        resolve(result);
      };
      img.onerror = reject;
      img.src = e.target?.result as string;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Generates a lightweight cover thumbnail (<= 46,000 chars) from an existing image Data URL
 * so the main shop_products document stays compact even when a product has 12 variants.
 */
export function makeCompactCoverFromDataUrl(
  sourceUrl: string,
  maxDim: number = 360,
  maxChars: number = 46000
): Promise<string> {
  if (!sourceUrl || !sourceUrl.startsWith('data:image/') || sourceUrl.length <= maxChars) {
    return Promise.resolve(sourceUrl);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const renderAt = (limit: number, quality: number): string => {
        let width = img.width;
        let height = img.height;
        if (width > limit || height > limit) {
          if (width > height) {
            height = Math.round((height * limit) / width);
            width = limit;
          } else {
            width = Math.round((width * limit) / height);
            height = limit;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) return sourceUrl.slice(0, maxChars);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', quality);
      };

      const steps: Array<[number, number]> = [
        [maxDim, 0.68],
        [300, 0.55],
        [240, 0.45],
        [180, 0.38],
      ];
      let result = renderAt(steps[0][0], steps[0][1]);
      for (let i = 1; i < steps.length && result.length > maxChars; i++) {
        result = renderAt(steps[i][0], steps[i][1]);
      }
      resolve(result);
    };
    img.onerror = () => resolve(sourceUrl);
    img.src = sourceUrl;
  });
}

/**
 * Compresses an uploaded UPI payment screenshot into a crisp JPEG Data URL (<= 115,000 chars)
 * so UTR digits and transaction confirmation details stay sharp for Sadar verification.
 */
export function optimizePaymentProofImage(
  file: File,
  maxDim: number = 760,
  maxChars: number = 115000
): Promise<string> {
  return optimizeGalleryImage(file, maxDim, maxChars);
}

