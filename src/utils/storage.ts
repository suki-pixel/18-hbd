import { DEFAULT_UNIVERSE_CONFIG } from '../data/defaults';
import type { UniverseConfig } from '../types';

const CONFIG_STORAGE_KEY = 'birthday_planet_18_config_v3';
const DB_NAME = 'BirthdayPlanetMediaDB';
const DB_VERSION = 1;
const STORE_NAME = 'media';

function openMediaDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not supported'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function setMediaBlob(key: string, value: string | undefined): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      if (value === undefined) {
        store.delete(key);
      } else {
        store.put(value, key);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Fallback quietly if IndexedDB is blocked
  }
}

async function getAllMediaBlobs(): Promise<Record<string, string>> {
  try {
    const db = await openMediaDB();
    const result: Record<string, string> = {};
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          if (typeof cursor.key === 'string' && typeof cursor.value === 'string') {
            result[cursor.key] = cursor.value;
          }
          cursor.continue();
        } else {
          resolve();
        }
      };
      req.onerror = () => reject(req.error);
    });
    db.close();
    return result;
  } catch {
    return {};
  }
}

async function clearAllMediaBlobs(): Promise<void> {
  try {
    const db = await openMediaDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Ignore
  }
}

export async function loadUniverseConfig(): Promise<UniverseConfig> {
  const base: UniverseConfig = structuredClone(DEFAULT_UNIVERSE_CONFIG);

  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UniverseConfig>;
      if (parsed.letter) {
        base.letter = { ...base.letter, ...parsed.letter };
      }
      if (parsed.childhoodPhoto) {
        base.childhoodPhoto = { ...base.childhoodPhoto, ...parsed.childhoodPhoto };
      }
      if (Array.isArray(parsed.songs)) {
        base.songs = base.songs.map((defSong) => {
          const saved = parsed.songs?.find((s) => s.id === defSong.id);
          return saved ? { ...defSong, ...saved } : defSong;
        });
      }
      if (Array.isArray(parsed.memoryLocations)) {
        base.memoryLocations = base.memoryLocations.map((defLoc) => {
          const saved = parsed.memoryLocations?.find((l) => l.id === defLoc.id);
          if (!saved) return defLoc;
          const isOldDefaultLabel = /^Memory 0\d · /.test(saved.dateLabel ?? '');
          return {
            ...defLoc,
            ...saved,
            order: defLoc.order,
            dateLabel: isOldDefaultLabel ? defLoc.dateLabel : saved.dateLabel,
          };
        });
      }
      if (Array.isArray(parsed.gifts)) {
        base.gifts = base.gifts.map((defGift) => {
          const saved = parsed.gifts?.find((g) => g.id === defGift.id);
          if (!saved) return defGift;
          const isOldGift05Name = defGift.id === 'gift-05' && saved.name === '乐高拼装模型若客';
          return {
            ...defGift,
            ...saved,
            name: isOldGift05Name ? defGift.name : saved.name,
          };
        });
      }
      if (Array.isArray(parsed.filmFrames)) {
        base.filmFrames = base.filmFrames.map((defFrame) => {
          const saved = parsed.filmFrames?.find((f) => f.id === defFrame.id);
          return saved ? { ...defFrame, ...saved } : defFrame;
        });
      }
    }
  } catch {
    // Use defaults if JSON is malformed
  }

  const blobs = await getAllMediaBlobs();
  if (blobs['childhood_photo']) {
    base.childhoodPhoto.customPhotoDataUrl = blobs['childhood_photo'];
  }
  base.memoryLocations = base.memoryLocations.map((loc) => ({
    ...loc,
    customPhotoDataUrl: blobs[`memory_${loc.id}`] ?? loc.customPhotoDataUrl,
    customPhotoDataUrl2: blobs[`memory2_${loc.id}`] ?? loc.customPhotoDataUrl2,
  }));
  base.gifts = base.gifts.map((gift) => ({
    ...gift,
    customImageDataUrl: blobs[`gift_${gift.id}`] ?? gift.customImageDataUrl,
  }));
  base.filmFrames = base.filmFrames.map((frame) => ({
    ...frame,
    customPhotoDataUrl: blobs[`film_${frame.id}`] ?? frame.customPhotoDataUrl,
  }));
  base.songs = base.songs.map((song) => ({
    ...song,
    customAudioDataUrl: blobs[`song_${song.id}`] ?? song.customAudioDataUrl,
  }));

  return base;
}

export async function saveUniverseConfig(config: UniverseConfig): Promise<void> {
  const lightSongs = config.songs.map(({ customAudioDataUrl: _u, ...rest }) => rest);
  const lightLocations = config.memoryLocations.map(
    ({ customPhotoDataUrl: _u, customPhotoDataUrl2: _u2, ...rest }) => rest
  );
  const lightGifts = config.gifts.map(({ customImageDataUrl: _u, ...rest }) => rest);
  const lightFilm = config.filmFrames.map(({ customPhotoDataUrl: _u, ...rest }) => rest);
  const lightPhoto = {
    caption: config.childhoodPhoto.caption,
    yearLabel: config.childhoodPhoto.yearLabel,
  };

  try {
    localStorage.setItem(
      CONFIG_STORAGE_KEY,
      JSON.stringify({
        songs: lightSongs,
        memoryLocations: lightLocations,
        gifts: lightGifts,
        filmFrames: lightFilm,
        childhoodPhoto: lightPhoto,
        letter: config.letter,
      })
    );
  } catch {
    // Ignore storage quota errors
  }

  await setMediaBlob('childhood_photo', config.childhoodPhoto.customPhotoDataUrl);
  await Promise.all([
    ...config.memoryLocations.map((l) => setMediaBlob(`memory_${l.id}`, l.customPhotoDataUrl)),
    ...config.memoryLocations.map((l) => setMediaBlob(`memory2_${l.id}`, l.customPhotoDataUrl2)),
    ...config.gifts.map((g) => setMediaBlob(`gift_${g.id}`, g.customImageDataUrl)),
    ...config.filmFrames.map((f) => setMediaBlob(`film_${f.id}`, f.customPhotoDataUrl)),
    ...config.songs.map((s) => setMediaBlob(`song_${s.id}`, s.customAudioDataUrl)),
  ]);
}

export async function resetUniverseConfig(): Promise<UniverseConfig> {
  try {
    localStorage.removeItem(CONFIG_STORAGE_KEY);
  } catch {
    // Ignore
  }
  await clearAllMediaBlobs();
  return structuredClone(DEFAULT_UNIVERSE_CONFIG);
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
