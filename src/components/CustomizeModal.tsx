import React, { useState } from 'react';
import { Film, Gift, Image as ImageIcon, Mail, MapPin, Music, RotateCcw, Upload, X } from 'lucide-react';
import type { UniverseConfig } from '../types';
import { extractYouTubeId } from '../utils/audioEngine';
import { readFileAsDataUrl } from '../utils/storage';

interface CustomizeModalProps {
  isOpen: boolean;
  config: UniverseConfig;
  onClose: () => void;
  onSaveConfig: (next: UniverseConfig) => Promise<void>;
  onResetDefaults: () => Promise<void>;
}

type TabKey = 'map' | 'photo' | 'film' | 'gifts' | 'songs' | 'letter';

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  isOpen,
  config,
  onClose,
  onSaveConfig,
  onResetDefaults,
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('map');
  const [draft, setDraft] = useState<UniverseConfig>(config);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSave = async () => {
    setSaving(true);
    await onSaveConfig(draft);
    setSaving(false);
    setStatusMessage('已儲存所有自訂照片、膠卷、音樂與文字內容');
    window.setTimeout(() => setStatusMessage(null), 2600);
  };

  const handleReset = async () => {
    setSaving(true);
    await onResetDefaults();
    setSaving(false);
    onClose();
  };

  const handleMemoryPhotoUpload = async (
    locId: string,
    slot: 1 | 2,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setDraft((prev) => ({
      ...prev,
      memoryLocations: prev.memoryLocations.map((loc) =>
        loc.id === locId
          ? slot === 1
            ? { ...loc, customPhotoDataUrl: dataUrl }
            : { ...loc, customPhotoDataUrl2: dataUrl }
          : loc
      ),
    }));
  };

  const handleFilmPhotoUpload = async (frameId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setDraft((prev) => ({
      ...prev,
      filmFrames: prev.filmFrames.map((f) =>
        f.id === frameId ? { ...f, customPhotoDataUrl: dataUrl } : f
      ),
    }));
  };

  const handleBatchFilmUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []).slice(0, draft.filmFrames.length);
    if (files.length === 0) return;
    const dataUrls = await Promise.all(files.map((f) => readFileAsDataUrl(f)));
    setDraft((prev) => ({
      ...prev,
      filmFrames: prev.filmFrames.map((frame, idx) =>
        dataUrls[idx] ? { ...frame, customPhotoDataUrl: dataUrls[idx] } : frame
      ),
    }));
  };

  const handleChildhoodPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setDraft((prev) => ({
      ...prev,
      childhoodPhoto: {
        ...prev.childhoodPhoto,
        customPhotoDataUrl: dataUrl,
      },
    }));
  };

  const handleGiftImageUpload = async (giftId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setDraft((prev) => ({
      ...prev,
      gifts: prev.gifts.map((g) =>
        g.id === giftId ? { ...g, customImageDataUrl: dataUrl } : g
      ),
    }));
  };

  const handleSongAudioUpload = async (songId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await readFileAsDataUrl(file);
    setDraft((prev) => ({
      ...prev,
      songs: prev.songs.map((s) =>
        s.id === songId
          ? { ...s, customAudioDataUrl: dataUrl, customAudioName: file.name }
          : s
      ),
    }));
  };

  const tabs: Array<{ key: TabKey; label: string; icon: React.ReactNode }> = [
    { key: 'map', label: '地圖', icon: <MapPin className="w-3.5 h-3.5" /> },
    { key: 'photo', label: '童年照', icon: <ImageIcon className="w-3.5 h-3.5" /> },
    { key: 'film', label: '膠卷', icon: <Film className="w-3.5 h-3.5" /> },
    { key: 'gifts', label: '禮物', icon: <Gift className="w-3.5 h-3.5" /> },
    { key: 'songs', label: '音樂', icon: <Music className="w-3.5 h-3.5" /> },
    { key: 'letter', label: '信件', icon: <Mail className="w-3.5 h-3.5" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F2A3E]/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="星球內容佈置工作室"
    >
      <div className="w-full sm:max-w-2xl max-h-[90vh] bg-[#FBF8F3] rounded-t-3xl sm:rounded-3xl filigree-frame flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#C9A462]/25 bg-[#DCEAF7]/65">
          <div>
            <h2 className="font-serif-story text-xl font-bold text-[#2A354B]">
              星球佈置工作室
            </h2>
            <p className="text-xs text-[#536480]">
              上傳旅行地圖照片、童年照、生日膠卷照片、禮物圖片、歌曲與手寫信
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉佈置工作室"
            className="w-11 h-11 rounded-full bg-white/85 border border-[#C9A462]/40 flex items-center justify-center text-[#2A354B] hover:bg-[#DCEAF7] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 6-Tab Selector */}
        <div className="grid grid-cols-6 gap-1 p-2 bg-[#DCEAF7]/45 border-b border-[#C9A462]/20">
          {tabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`min-h-[44px] rounded-xl text-[11px] font-medium flex flex-col sm:flex-row items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap px-1 ${
                  active
                    ? 'bg-[#4E7DAD] text-[#FBF8F3] shadow-sm'
                    : 'text-[#536480] hover:bg-white/70 hover:text-[#2A354B]'
                }`}
              >
                {tab.icon}
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {activeTab === 'map' && (
            <div className="space-y-3">
              <p className="text-xs text-[#536480]">
                「Our Memory Map」七個地點各有兩張照片可以拼貼展示（照片 1 與照片 2）及獨立回憶文字。
              </p>
              {draft.memoryLocations.map((loc) => (
                <div
                  key={loc.id}
                  className="bg-white/85 rounded-2xl p-3.5 border border-[#8BB6E0]/45 space-y-3"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-[#DCEAF7] text-[#4E7DAD] text-xs font-bold flex items-center justify-center shrink-0 tabular-nums">
                      {loc.order}
                    </span>
                    <span className="font-serif-story font-bold text-sm text-[#2A354B] truncate">
                      {loc.name}
                    </span>
                  </div>

                  {/* Dual Photo Slots (Photo 1 & Photo 2) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {([1, 2] as const).map((slot) => {
                      const photoUrl = slot === 1 ? loc.customPhotoDataUrl : loc.customPhotoDataUrl2;
                      return (
                        <div
                          key={slot}
                          className="rounded-xl bg-[#FBF8F3] border border-[#8BB6E0]/35 p-2.5 flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {photoUrl ? (
                              <img
                                src={photoUrl}
                                alt={`${loc.name} 照片 ${slot}`}
                                className="w-12 h-10 rounded-lg object-cover border border-[#C9A462]/50 shrink-0"
                              />
                            ) : (
                              <div className="w-12 h-10 rounded-lg bg-[#DCEAF7]/65 flex items-center justify-center text-[10px] text-[#4E7DAD] shrink-0">
                                圖 {slot}
                              </div>
                            )}
                            <div className="min-w-0">
                              <span className="block text-xs font-medium text-[#2A354B]">
                                拼貼照片 0{slot}
                              </span>
                              {photoUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setDraft((prev) => ({
                                      ...prev,
                                      memoryLocations: prev.memoryLocations.map((m) =>
                                        m.id === loc.id
                                          ? slot === 1
                                            ? { ...m, customPhotoDataUrl: undefined }
                                            : { ...m, customPhotoDataUrl2: undefined }
                                          : m
                                      ),
                                    }))
                                  }
                                  className="text-[11px] text-[#9E7836] underline cursor-pointer"
                                >
                                  恢復預設
                                </button>
                              )}
                            </div>
                          </div>

                          <label className="inline-flex min-h-[36px] items-center gap-1 px-2.5 rounded-lg bg-[#DCEAF7] hover:bg-[#C6DCF2] text-[11px] font-medium text-[#2A354B] cursor-pointer shrink-0">
                            <Upload className="w-3 h-3" />
                            <span>{photoUrl ? '更換' : '上傳'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleMemoryPhotoUpload(loc.id, slot, e)}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      );
                    })}
                  </div>

                  <input
                    type="text"
                    value={loc.dateLabel}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        memoryLocations: prev.memoryLocations.map((m) =>
                          m.id === loc.id ? { ...m, dateLabel: e.target.value } : m
                        ),
                      }))
                    }
                    className="w-full min-h-[38px] rounded-xl border border-[#8BB6E0]/40 bg-[#FBF8F3] px-3 text-xs text-[#2A354B]"
                  />

                  <textarea
                    rows={2}
                    value={loc.memoryText}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        memoryLocations: prev.memoryLocations.map((m) =>
                          m.id === loc.id ? { ...m, memoryText: e.target.value } : m
                        ),
                      }))
                    }
                    className="w-full rounded-xl border border-[#8BB6E0]/40 bg-[#FBF8F3] p-2.5 text-xs text-[#2A354B]"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'photo' && (
            <div className="space-y-4">
              <p className="text-xs text-[#536480]">
                這張童年照片將用於「Today&apos;s Little Star」拍立得顯影後的童年魔法轉場（不會憑空生成假照片）。
              </p>
              <div className="flex flex-col sm:flex-row gap-4 items-center bg-white/80 p-4 rounded-2xl border border-[#8BB6E0]/40">
                <div className="w-28 h-36 rounded-xl overflow-hidden bg-[#DCEAF7] border border-[#C9A462]/50 shrink-0 flex items-center justify-center">
                  {draft.childhoodPhoto.customPhotoDataUrl ? (
                    <img
                      src={draft.childhoodPhoto.customPhotoDataUrl}
                      alt="自訂童年照片預覽"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-xs text-[#536480] text-center px-2">預設繪本小老鼠</span>
                  )}
                </div>
                <div className="flex-1 space-y-2.5 w-full">
                  <label className="inline-flex min-h-[44px] items-center gap-2 px-4 py-2 rounded-xl bg-[#C6DCF2] hover:bg-[#9EC2E6] text-[#2A354B] text-sm font-medium cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>上傳壽星小時候照片</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleChildhoodPhotoUpload}
                      className="sr-only"
                    />
                  </label>
                  {draft.childhoodPhoto.customPhotoDataUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          childhoodPhoto: { ...prev.childhoodPhoto, customPhotoDataUrl: undefined },
                        }))
                      }
                      className="block text-xs text-[#4E7DAD] underline cursor-pointer"
                    >
                      恢復預設小老鼠繪本圖
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#536480] mb-1">相框小標題</label>
                <input
                  type="text"
                  value={draft.childhoodPhoto.yearLabel}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      childhoodPhoto: { ...prev.childhoodPhoto, yearLabel: e.target.value },
                    }))
                  }
                  className="w-full min-h-[44px] rounded-xl border border-[#8BB6E0]/45 bg-white/90 px-3.5 text-sm text-[#2A354B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#536480] mb-1">照片旁白文字</label>
                <textarea
                  rows={2}
                  value={draft.childhoodPhoto.caption}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      childhoodPhoto: { ...prev.childhoodPhoto, caption: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[#8BB6E0]/45 bg-white/90 p-3.5 text-sm text-[#2A354B]"
                />
              </div>
            </div>
          )}

          {activeTab === 'film' && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#DCEAF7]/65 p-3 rounded-2xl border border-[#8BB6E0]/45">
                <p className="text-xs text-[#2A354B]">
                  「Birthday Film」共 <strong>{draft.filmFrames.length}</strong> 格底片，可逐格上傳或一次批量選取！
                </p>
                <label className="inline-flex min-h-[38px] items-center gap-1.5 px-3 rounded-xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] text-xs font-medium cursor-pointer shadow-xs shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>一次選取多張照片 (最多 13 張)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleBatchFilmUpload}
                    className="sr-only"
                  />
                </label>
              </div>
              {draft.filmFrames.map((frame) => (
                <div
                  key={frame.id}
                  className="bg-white/85 rounded-2xl p-3.5 border border-[#8BB6E0]/45 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-story font-bold text-sm text-[#2A354B] tabular-nums">
                      膠卷第 {frame.indexNumber} 格
                    </span>
                    <div className="flex items-center gap-2">
                      {frame.customPhotoDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              filmFrames: prev.filmFrames.map((f) =>
                                f.id === frame.id ? { ...f, customPhotoDataUrl: undefined } : f
                              ),
                            }))
                          }
                          className="text-xs text-[#9E7836] underline cursor-pointer"
                        >
                          清除照片
                        </button>
                      )}
                      <label className="inline-flex min-h-[38px] items-center gap-1.5 px-3 rounded-xl bg-[#DCEAF7] hover:bg-[#C6DCF2] text-xs font-medium text-[#2A354B] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{frame.customPhotoDataUrl ? '更換照片' : '上傳膠卷照片'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleFilmPhotoUpload(frame.id, e)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  {frame.customPhotoDataUrl && (
                    <div className="w-28 h-20 rounded-xl overflow-hidden border border-[#C9A462]/50">
                      <img src={frame.customPhotoDataUrl} alt={`第 ${frame.indexNumber} 格`} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <textarea
                    rows={2}
                    value={frame.caption}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        filmFrames: prev.filmFrames.map((f) =>
                          f.id === frame.id ? { ...f, caption: e.target.value } : f
                        ),
                      }))
                    }
                    className="w-full rounded-xl border border-[#8BB6E0]/40 bg-[#FBF8F3] p-2.5 text-xs text-[#2A354B]"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'gifts' && (
            <div className="space-y-3">
              <p className="text-xs text-[#536480]">
                九份禮物將依序從 01 到 09 掉出，妳可以為每份禮物替換實物照片或修改祝福紙條。
              </p>
              {draft.gifts.map((gift) => (
                <div
                  key={gift.id}
                  className="bg-white/85 rounded-2xl p-3.5 border border-[#8BB6E0]/40 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif-story font-bold text-sm text-[#2A354B]">
                      {gift.indexNumber}. {gift.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {gift.customImageDataUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              gifts: prev.gifts.map((g) =>
                                g.id === gift.id ? { ...g, customImageDataUrl: undefined } : g
                              ),
                            }))
                          }
                          className="text-xs text-[#4E7DAD] underline cursor-pointer"
                        >
                          恢復手繪圖
                        </button>
                      )}
                      <label className="inline-flex min-h-[36px] items-center gap-1.5 px-3 rounded-lg bg-[#DCEAF7] hover:bg-[#C6DCF2] text-xs font-medium text-[#2A354B] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{gift.customImageDataUrl ? '已自訂圖片' : '替換圖片'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleGiftImageUpload(gift.id, e)}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    value={gift.blessing}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        gifts: prev.gifts.map((g) =>
                          g.id === gift.id ? { ...g, blessing: e.target.value } : g
                        ),
                      }))
                    }
                    className="w-full rounded-xl border border-[#8BB6E0]/40 bg-[#FBF8F3] p-2.5 text-xs text-[#2A354B]"
                  />
                </div>
              ))}
            </div>
          )}

          {activeTab === 'songs' && (
            <div className="space-y-3">
              <p className="text-xs text-[#536480]">
                預設使用您提供的 YouTube 原曲連結，亦可貼上新連結或上傳本地 MP3 / M4A 音檔覆蓋。
              </p>
              {draft.songs.map((song, idx) => (
                <div
                  key={song.id}
                  className="bg-white/85 rounded-2xl p-4 border border-[#8BB6E0]/40 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#4E7DAD]">曲目 0{idx + 1}</span>
                    {song.customAudioDataUrl && (
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((prev) => ({
                            ...prev,
                            songs: prev.songs.map((s) =>
                              s.id === song.id
                                ? { ...s, customAudioDataUrl: undefined, customAudioName: undefined }
                                : s
                            ),
                          }))
                        }
                        className="text-xs text-[#4E7DAD] underline cursor-pointer"
                      >
                        改回 YouTube 原曲
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={song.title}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        songs: prev.songs.map((s) =>
                          s.id === song.id ? { ...s, title: e.target.value } : s
                        ),
                      }))
                    }
                    className="w-full min-h-[42px] rounded-xl border border-[#8BB6E0]/45 bg-[#FBF8F3] px-3 text-sm font-medium text-[#2A354B]"
                  />
                  <input
                    type="url"
                    value={song.youtubeUrl ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      const parsed = extractYouTubeId(val);
                      setDraft((prev) => ({
                        ...prev,
                        songs: prev.songs.map((s) =>
                          s.id === song.id
                            ? { ...s, youtubeUrl: val, youtubeId: parsed ?? s.youtubeId }
                            : s
                        ),
                      }));
                    }}
                    placeholder="貼上 YouTube 連結"
                    className="w-full min-h-[38px] rounded-xl border border-[#8BB6E0]/40 bg-white px-3 text-xs text-[#536480]"
                  />
                  <label className="inline-flex min-h-[42px] items-center gap-2 px-3.5 py-2 rounded-xl bg-[#DCEAF7] hover:bg-[#C6DCF2] text-xs font-medium text-[#2A354B] cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>
                      {song.customAudioName ? `已上傳：${song.customAudioName}` : '上傳本地音檔 (.mp3 / .m4a / .wav)'}
                    </span>
                    <input
                      type="file"
                      accept="audio/*"
                      onChange={(e) => handleSongAudioUpload(song.id, e)}
                      className="sr-only"
                    />
                  </label>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'letter' && (
            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#536480] mb-1">收件人稱呼</label>
                  <input
                    type="text"
                    value={draft.letter.recipientName}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        letter: { ...prev.letter, recipientName: e.target.value },
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#8BB6E0]/45 bg-white/90 px-3 text-sm text-[#2A354B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#536480] mb-1">問候開頭</label>
                  <input
                    type="text"
                    value={draft.letter.salutation}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        letter: { ...prev.letter, salutation: e.target.value },
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#8BB6E0]/45 bg-white/90 px-3 text-sm text-[#2A354B]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#536480] mb-1">信件正文</label>
                <textarea
                  rows={8}
                  value={draft.letter.body}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      letter: { ...prev.letter, body: e.target.value },
                    }))
                  }
                  className="w-full rounded-xl border border-[#8BB6E0]/45 bg-white/90 p-3.5 text-sm text-[#2A354B] leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#536480] mb-1">署名</label>
                  <input
                    type="text"
                    value={draft.letter.signature}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        letter: { ...prev.letter, signature: e.target.value },
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#8BB6E0]/45 bg-white/90 px-3 text-sm text-[#2A354B]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#536480] mb-1">日期標記</label>
                  <input
                    type="text"
                    value={draft.letter.dateLabel}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        letter: { ...prev.letter, dateLabel: e.target.value },
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-[#8BB6E0]/45 bg-white/90 px-3 text-sm text-[#2A354B]"
                  />
                </div>
              </div>
            </div>
          )}

          {statusMessage && (
            <p className="text-center text-xs font-medium text-[#4E7DAD] bg-[#DCEAF7] py-2 rounded-xl">
              {statusMessage}
            </p>
          )}
        </div>

        <div className="px-5 py-3.5 border-t border-[#C9A462]/25 bg-[#DCEAF7]/55 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="min-h-[44px] px-3.5 rounded-xl border border-[#8BB6E0]/60 text-xs font-medium text-[#536480] hover:text-[#2A354B] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>恢復預設</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="min-h-[44px] px-6 rounded-xl bg-[#4E7DAD] hover:bg-[#3F6B98] text-[#FBF8F3] text-sm font-medium shadow-sm cursor-pointer active:scale-[0.98] transition-transform"
          >
            {saving ? '儲存中…' : '儲存所有佈置'}
          </button>
        </div>
      </div>
    </div>
  );
};
