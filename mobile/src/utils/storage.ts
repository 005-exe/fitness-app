/**
 * Safe AsyncStorage wrapper with file-backed persistence fallback
 *
 * Some Expo Go / React Native environments throw:
 *   "AsyncStorageError: Native module is null, cannot access legacy storage"
 *
 * This wrapper catches that error and falls back to a JSON file in
 * FileSystem.documentDirectory (persists across reloads in Expo Go).
 * No red console errors, no crashes.
 */

// In-memory fallback storage (last resort)
const memoryStore = new Map<string, string>();

// Track whether we've detected AsyncStorage as unavailable
let asyncStorageUnavailable = false;

// Track whether we've logged the fallback warning
let fallbackWarningLogged = false;

// File-backed storage
const STORAGE_FILE_NAME = 'fitness_app_storage.json';
let fileStore: Map<string, string> | null = null;
let fileStoreLoaded = false;

/**
 * Load the file-backed store from disk into memory
 * Uses expo-file-system v58+ File/Paths API
 */
async function loadFileStore(): Promise<Map<string, string>> {
  if (fileStoreLoaded && fileStore) {
    return fileStore;
  }

  try {
    const { File, Paths } = await import('expo-file-system');
    const file = new File(Paths.document, STORAGE_FILE_NAME);

    if (await file.exists) {
      const content = await file.text();
      const parsed = JSON.parse(content);
      fileStore = new Map(Object.entries(parsed));
    } else {
      fileStore = new Map();
    }
  } catch (e) {
    console.warn('[storage] Failed to load file store, using empty map:', e);
    fileStore = new Map();
  }

  fileStoreLoaded = true;
  return fileStore;
}

/**
 * Save the file-backed store from memory to disk
 * Creates/overwrites the file cleanly
 * Uses expo-file-system v58+ File/Paths API
 */
async function saveFileStore(): Promise<void> {
  if (!fileStore) return;

  try {
    const { File, Paths } = await import('expo-file-system');
    const file = new File(Paths.document, STORAGE_FILE_NAME);
    const obj = Object.fromEntries(fileStore);
    await file.write(JSON.stringify(obj));
  } catch (e) {
    console.error('[storage] Failed to save file store:', e);
  }
}

/**
 * Log fallback warning once
 */
function logFallbackWarning(): void {
  if (!fallbackWarningLogged) {
    console.warn('[storage] AsyncStorage unavailable, falling back to file-backed storage');
    fallbackWarningLogged = true;
  }
}

/**
 * Safely get an item from AsyncStorage, falling back to file-backed store, then memory store.
 * @param key - Storage key
 * @returns The stored value, or null if not found
 */
export async function safeGetItem(key: string): Promise<string | null> {
  // Try AsyncStorage first
  if (!asyncStorageUnavailable) {
    try {
      const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
      const value = await AsyncStorage.getItem(key);
      return value;
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : String(e);
      if (errorMessage.includes('Native module is null') || errorMessage.includes('legacy storage')) {
        logFallbackWarning();
        asyncStorageUnavailable = true;
      } else {
        throw e;
      }
    }
  }

  // Fallback to file-backed store
  try {
    const store = await loadFileStore();
    return store.get(key) ?? null;
  } catch (e) {
    // Last resort: memory store
    return memoryStore.get(key) ?? null;
  }
}

/**
 * Safely set an item in AsyncStorage, falling back to file-backed store, then memory store.
 * @param key - Storage key
 * @param value - Value to store (will be stringified if not a string)
 */
export async function safeSetItem(key: string, value: string): Promise<void> {
  // Try AsyncStorage first
  if (!asyncStorageUnavailable) {
    try {
      const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
      await AsyncStorage.setItem(key, value);
      return;
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : String(e);
      if (errorMessage.includes('Native module is null') || errorMessage.includes('legacy storage')) {
        logFallbackWarning();
        asyncStorageUnavailable = true;
      } else {
        throw e;
      }
    }
  }

  // Fallback to file-backed store
  try {
    const store = await loadFileStore();
    store.set(key, value);
    await saveFileStore();
    return;
  } catch (e) {
    console.warn('[storage] File store write failed, using memory store:', e);
  }

  // Last resort: memory store
  memoryStore.set(key, value);
}

/**
 * Check if we're using the file or memory fallback (useful for debugging)
 */
export function isUsingFallback(): boolean {
  return asyncStorageUnavailable;
}

/**
 * Check if we're using the memory store (last resort)
 */
export function isUsingMemoryFallback(): boolean {
  return asyncStorageUnavailable && !fileStoreLoaded;
}

/**
 * Clear all storage (mainly for testing)
 */
export async function clearAllStorage(): Promise<void> {
  memoryStore.clear();
  if (fileStore) {
    fileStore.clear();
    await saveFileStore();
  }
  if (!asyncStorageUnavailable) {
    try {
      const AsyncStorage = (await import('@react-native-async-storage/async-storage')).default;
      await AsyncStorage.clear();
    } catch {
      // Ignore
    }
  }
}