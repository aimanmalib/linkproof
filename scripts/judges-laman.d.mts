export const SRC: string;
export const OUT: string;
export function render(): string;
export function parse(md: string): { t: string; [k: string]: unknown }[];
