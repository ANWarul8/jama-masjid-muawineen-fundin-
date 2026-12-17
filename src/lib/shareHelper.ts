/**
 * PWA / iFrame-safe external sharing utility.
 * Replaces direct window.open(..., '_blank') calls which can be blocked
 * in standalone mobile PWAs and embedded sandbox frames.
 */
export async function openShareUrl(url: string, fallbackText?: string): Promise<'opened' | 'shared' | 'copied' | 'failed'> {
  try {
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    return 'opened';
  } catch {
    // Continue to Web Share / Clipboard fallback
  }

  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({
        text: fallbackText || '',
        url,
      });
      return 'shared';
    } catch {
      // User dismissed or share unavailable
    }
  }

  if (fallbackText && typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(fallbackText);
      return 'copied';
    } catch {
      // Ignore clipboard permission failure
    }
  }

  return 'failed';
}
