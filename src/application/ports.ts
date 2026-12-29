import type { Circle } from "@/domain/circle";
import type { Settings } from "@/domain/settings";

export interface CircleRepository {
  list(): Promise<Circle[]>;
  get(handle: string): Promise<Circle | null>;
  save(circles: Circle[]): Promise<void>;
  remove(handle: string): Promise<void>;
  /** ほかのタブやリストでの変更も知らせる。戻り値で購読をやめる。 */
  subscribe(listener: () => void): () => void;
}

export interface SettingsRepository {
  get(): Promise<Settings>;
  save(settings: Settings): Promise<void>;
  subscribe(listener: () => void): () => void;
}

/** 手元に保存した、お品書きの画像。 */
export interface SavedImage {
  /** 元の画像のまま。 */
  full: Blob;
  /** リストの行に出す、小さい画像。 */
  thumbnail: Blob;
}

/** 画像の URL を鍵にして保存する。 */
export interface ImageRepository {
  urls(): Promise<string[]>;
  thumbnails(): Promise<Map<string, Blob>>;
  full(url: string): Promise<Blob | null>;
  save(url: string, image: SavedImage): Promise<void>;
  remove(urls: string[]): Promise<void>;
  /** ほかの画面や裏での変更も知らせる。 */
  subscribe(listener: () => void): () => void;
}
