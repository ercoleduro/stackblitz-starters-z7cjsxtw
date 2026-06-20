const STORAGE_VERSION = 1;
const STORAGE_KEY = 'bakery-app-data';

interface StorageData {
  version: number;
  ingredients: unknown[];
  preferments: unknown[];
  recipes: unknown[];
  savedRecipes: unknown[];
  history: unknown[];
}

export function saveToStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving to localStorage:', error);
  }
}

export function loadFromStorage<T>(key: string, defaultValue: T): T {
  try {
    const stored = localStorage.getItem(key);
    if (stored) {
      return JSON.parse(stored) as T;
    }
  } catch (error) {
    console.error('Error loading from localStorage:', error);
  }
  return defaultValue;
}

export function saveAppState(data: Omit<StorageData, 'version'>): void {
  const dataWithVersion = { ...data, version: STORAGE_VERSION };
  saveToStorage(STORAGE_KEY, dataWithVersion);
}

export function loadAppState(): StorageData | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored) as StorageData;
      // Check version compatibility
      if (data.version !== STORAGE_VERSION) {
        // In a real app, we'd migrate the data
        // For now, we'll just return null to start fresh
        console.warn('Storage version mismatch, starting fresh');
        return null;
      }
      return data;
    }
  } catch (error) {
    console.error('Error loading app state:', error);
  }
  return null;
}

export function clearStorage(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing storage:', error);
  }
}

export function savePhoto(photoData: string): void {
  // Photos are saved as base64 in the history
}

export const MAX_PHOTOS = 2;
export const MAX_PHOTO_SIZE = 1024 * 1024; // 1MB max per photo

export function validatePhotoSize(base64: string): boolean {
  // Approximate size check
  const sizeInBytes = (base64.length * 3) / 4;
  return sizeInBytes <= MAX_PHOTO_SIZE;
}

export function compressImage(file: File, maxSize: number = MAX_PHOTO_SIZE): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Calculate scale to fit within max size
        let scale = 1;
        const currentSize = width * height * 4; // RGBA
        if (currentSize > maxSize * 2) {
          scale = Math.sqrt((maxSize * 2) / currentSize);
        }

        width = Math.floor(width * scale);
        height = Math.floor(height * scale);

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Could not get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        // Start with quality 0.8 and reduce if needed
        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);

        while (dataUrl.length > maxSize * 1.37 && quality > 0.1) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        resolve(dataUrl);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}
