export interface VehicleDetailsOption {
  id: string;
  name: string;
}

export const oilTypeOptions: VehicleDetailsOption[] = [
  { id: 'Synthetic', name: 'Synthetic' },
  { id: 'SemiSynthetic', name: 'Semi-Synthetic' },
  { id: 'Mineral', name: 'Mineral' },
];

export const oilSAEOptions: VehicleDetailsOption[] = [
  { id: '0w-20', name: '0W-20' },
  { id: '0w-30', name: '0W-30' },
  { id: '5w-20', name: '5W-20' },
  { id: '5w-30', name: '5W-30' },
  { id: '5w-40', name: '5W-40' },
  { id: '10w-30', name: '10W-30' },
  { id: '10w-40', name: '10W-40' },
  { id: '15w-40', name: '15W-40' },
  { id: '20w-50', name: '20W-50' },
];

export const fuelTypeOptions: VehicleDetailsOption[] = [
  { id: 'gasoline', name: 'Gasoline' },
  { id: 'diesel', name: 'Diesel' },
  { id: 'hybrid', name: 'Hybrid' },
  { id: 'electric', name: 'Electric' },
  { id: 'lpg', name: 'LPG' },
];

export const transmissionTypeOptions: VehicleDetailsOption[] = [
  { id: 'automatic', name: 'Automatic' },
  { id: 'manual', name: 'Manual' },
];

export const getVehicleDetailsOptionLabel = (
  options: VehicleDetailsOption[],
  value?: string | null,
): string | null => options.find(option => option.id === value)?.name ?? value ?? null;
