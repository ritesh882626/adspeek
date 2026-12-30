export interface QR { addData(data: string, mode?: string): void; make(): void; getModuleCount(): number; isDark(row: number, col: number): boolean }
export default function qrcode(type: number, level: 'L' | 'M' | 'Q' | 'H'): QR;
