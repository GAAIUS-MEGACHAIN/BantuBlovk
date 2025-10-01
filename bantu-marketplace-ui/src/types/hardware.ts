export type RentalStatus = 'available' | 'rented' | 'maintenance';
export type HardwareType = 'GPU' | 'CPU';
export type HardwareProvider = 'AWS' | 'Azure' | 'GoogleCloud' | 'Custom';

export interface Hardware {
  id: number;
  type: HardwareType;
  name: string;
  price: number;
  status: RentalStatus;
  provider?: HardwareProvider;
  location?: string;
  benchmark?: number;
  vram?: number;
  cores?: number;
  description?: string;
}
