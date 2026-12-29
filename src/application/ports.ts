import type { Circle } from "@/domain/circle";

export interface CircleRepository {
  list(): Promise<Circle[]>;
  get(handle: string): Promise<Circle | null>;
  save(circles: Circle[]): Promise<void>;
  remove(handle: string): Promise<void>;
  /** ほかのタブやリストでの変更も知らせる。戻り値で購読をやめる。 */
  subscribe(listener: () => void): () => void;
}
