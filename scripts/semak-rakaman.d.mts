// Types for scripts/semak-rakaman.mjs (plain ESM script, used by tests/semak-rakaman.test.ts).
export interface Clip {
  fail: string;
  babak: string;
  ganti: string[];
  saat: { min: number; max: number };
  pilihan: boolean;
  buka: string;
  tampal?: string;
  langkah: string[];
  terbaca: { kunci: string; nilai?: Record<string, string | number> }[];
}
export interface Plan {
  laman: string;
  saiz: { lebar: number; tinggi: number };
  fps: { min: number; max: number };
  jumlah: { min: number; max: number };
  catatan: string;
  clips: Clip[];
}
export interface Filem { tempoh: number; suara: { id: string; mula: number }[] }
export interface Probe {
  streams?: { codec_type: string; width?: number; height?: number; avg_frame_rate?: string; r_frame_rate?: string; duration?: string }[];
  format?: { duration?: string };
}
export interface FolderIo { files(): string[]; read(name: string): string; probe(name: string): Probe }
export const CLIPS: string;
export const DOC: string;
export function sceneWindows(filem: Filem): Record<string, { start: number; end: number; length: number }>;
export function readable(locales: Record<string, string>, item: Clip["terbaca"][number]): string;
export function planProblems(plan: Plan, filem: Filem, locales: Record<string, string>): string[];
export function clipsMd(plan: Plan, filem: Filem, locales: Record<string, string>): string;
export function rate(r: string | undefined): number;
export function folderProblems(plan: Plan, io: FolderIo): { problems: string[]; found: string[] };
export function ffprobe(file: string): Probe;
