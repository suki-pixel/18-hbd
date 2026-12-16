export type SceneId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface SongConfig {
  id: 'song-1' | 'song-2' | 'song-3';
  title: string;
  subtitle: string;
  tempoBpm: number;
  youtubeId?: string;
  youtubeUrl?: string;
  customAudioDataUrl?: string;
  customAudioName?: string;
}

export interface MemoryLocation {
  id: string;
  order: number;
  name: string;
  englishName: string;
  coordinates: [number, number];
  dateLabel: string;
  memoryText: string;
  customPhotoDataUrl?: string;
  customPhotoDataUrl2?: string;
}

export interface GiftItem {
  id: string;
  indexNumber: string; // '01' .. '09'
  name: string;
  blessing: string;
  capsuleColor: 'blue' | 'pink' | 'cream';
  customImageDataUrl?: string;
}

export interface TarotCardData {
  id: string;
  numeral: string;
  name: string;
  englishName: string;
  meaning: string;
  blessing: string;
  motif: 'wheel' | 'sun' | 'pentacles' | 'cups' | 'star' | 'world';
}

export interface FilmFrame {
  id: string;
  indexNumber: string; // '01' .. '13'
  caption: string;
  customPhotoDataUrl?: string;
}

export interface LetterConfig {
  recipientName: string;
  salutation: string;
  body: string;
  signature: string;
  dateLabel: string;
}

export interface ChildhoodPhotoConfig {
  customPhotoDataUrl?: string;
  caption: string;
  yearLabel: string;
}

export interface UniverseConfig {
  songs: SongConfig[];
  memoryLocations: MemoryLocation[];
  gifts: GiftItem[];
  filmFrames: FilmFrame[];
  letter: LetterConfig;
  childhoodPhoto: ChildhoodPhotoConfig;
}
