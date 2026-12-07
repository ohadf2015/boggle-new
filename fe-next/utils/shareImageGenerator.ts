/** Sharing and saving for canvas-rendered share images. */

import logger from '@/utils/logger';
import { stripEmoji } from '@/lib/share/stripEmoji';

export interface ShareImageResult {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}

/**
 * Share the generated image using Web Share API
 */
export async function shareImageWithNativeShare(
  imageResult: ShareImageResult,
  shareText: string
): Promise<boolean> {
  // Check if Web Share API with files is supported
  if (typeof navigator !== 'undefined' && 'share' in navigator && navigator.canShare) {
    try {
      const file = new File([imageResult.blob], 'lexiclash-daily.png', { type: 'image/png' });

      // Check if we can share files
      if (navigator.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          text: stripEmoji(shareText),
        });
        return true;
      }
    } catch (error) {
      // User cancelled or error - fall through to text-only share
      logger.log('Image share failed, trying text only:', error);
    }
  }

  // Fallback: Try text-only share
  if (typeof navigator !== 'undefined' && 'share' in navigator) {
    try {
      await navigator.share({
        text: stripEmoji(shareText),
      });
      return true;
    } catch {
      // User cancelled
      return false;
    }
  }

  return false;
}

/**
 * Download the generated image
 */
export function downloadShareImage(imageResult: ShareImageResult, filename: string = 'lexiclash-daily.png'): void {
  const link = document.createElement('a');
  link.href = imageResult.dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
