export function formatCurrency(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatHardwareSpecs(hw: any): string {
  return `VRAM: ${hw.vram}GB, Cores: ${hw.cores}, Benchmark: ${hw.benchmark}`;
}
