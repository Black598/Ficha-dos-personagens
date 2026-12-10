import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';

const FALLBACK_ICON = '/icons/bau.webp';

export async function generateItemIcon({
  itemName,
  description = '',
  category,
  onError,
}) {
  const workerUrl = import.meta.env.VITE_ICON_WORKER_URL;
  if (!workerUrl) {
    const error = new Error('VITE_ICON_WORKER_URL is not configured');
    console.warn(`${error.message}; using the generic icon.`);
    onError?.(error);
    return FALLBACK_ICON;
  }

  const user = firebase.auth().currentUser;
  if (!user) {
    const error = new Error('No authenticated Firebase user');
    console.warn(`${error.message}; using the generic item icon.`);
    onError?.(error);
    return FALLBACK_ICON;
  }

  try {
    const token = await user.getIdToken();
    const response = await fetch(
      `${workerUrl.replace(/\/+$/, '')}/generate-item-icon`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ itemName, description, category }),
      }
    );
    if (!response.ok) {
      throw new Error(`Icon worker returned HTTP ${response.status}`);
    }

    const result = await response.json();
    if (
      typeof result.iconUrl !== 'string' ||
      !result.iconUrl.startsWith('https://')
    ) {
      throw new Error('Icon worker returned an invalid iconUrl');
    }
    return result.iconUrl;
  } catch (error) {
    console.error(
      'Item icon generation failed; using the generic icon.',
      error
    );
    onError?.(error);
    return FALLBACK_ICON;
  }
}

export function withItemIconUrl(itemName, iconUrl) {
  const safeIconUrl =
    typeof iconUrl === 'string' &&
    (iconUrl.startsWith('https://') || iconUrl.startsWith('/icons/'))
      ? iconUrl
      : FALLBACK_ICON;
  return `[iconUrl:${safeIconUrl}] ${itemName}`;
}
