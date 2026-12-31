import { AddCarFormData, Car, RepairHistory, VehicleAppointment } from '../types';
import { createApiService } from '../config/api';

interface VehicleResponse {
  guid: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  alias?: string | null;
  lastUpdate?: string | null;
  licensePlate: string;
  photo?: string | null;
  status: string;
  type: string;
  nextAppointment?: string | null;
  pendingTransferId?: string | null;
  activeRepair?: {
    workshopName: string;
    workshopAddress: string;
    workshopPhone: string;
    status: string;
    estimatedCompletionDate?: string | null;
  } | null;
}

interface RepairSummaryResponse {
  id: string;
  title: string;
  workshopName: string;
  repairDate: string;
}

interface RepairResponse extends RepairSummaryResponse {
  description: string;
  cost: number;
  notes?: string | null;
}

interface AppointmentResponse extends VehicleAppointment {}

interface VehiclePhotoResponse {
  id: string;
  photoPath: string;
}

interface UploadPhotoResponse {
  photoId: string;
  url: string;
  isDefault: boolean;
}

const api = createApiService();

const mapVehicle = (response: VehicleResponse): Car => ({
  guid: response.guid,
  brand: response.brand,
  model: response.model,
  year: response.year,
  mileage: response.mileage,
  alias: response.alias ?? undefined,
  lastupdate: response.lastUpdate ?? undefined,
  licensePlate: response.licensePlate,
  photo: response.photo ?? undefined,
  status: response.activeRepair ? 'repair' : response.status.toLowerCase() === 'transfering'
    ? 'transferring'
    : response.status.toLowerCase() === 'unavailable'
      ? 'unavailable'
      : 'available',
  nextAppointment: response.nextAppointment ?? undefined,
  pendingTransferId: response.pendingTransferId ?? undefined,
  activeRepair: response.activeRepair ?? undefined,
  vehicleType: response.type,
});

const mapRepairSummary = (repair: RepairSummaryResponse): RepairHistory => ({
  id: repair.id,
  workshopName: repair.workshopName,
  summary: repair.title,
  date: repair.repairDate,
});

class CarService {
  async getAllCars(): Promise<Car[]> {
    const vehicles = await api.get<VehicleResponse[]>('/vehicles');
    return vehicles.map(mapVehicle);
  }

  async addCar(carData: AddCarFormData): Promise<Car> {
    const response = await api.post<VehicleResponse>('/vehicles', {
      brand: carData.brand,
      model: carData.model,
      alias: carData.alias || undefined,
      licensePlate: carData.licensePlate,
      year: carData.year?.trim() ? Number(carData.year) : 0,
      mileage: carData.mileage?.trim() ? Number(carData.mileage) : 0,
      type: carData.vehicleType ?? 'Car',
    });

    return mapVehicle(response);
  }

  async updateCar(guid: string, carData: Partial<Car>): Promise<Car> {
    const currentCar = await this.getCarByGuid(guid);
    if (!currentCar) {
      throw new Error('Vehicle not found');
    }

    const response = await api.put<VehicleResponse>(`/vehicles/${guid}`, {
      brand: carData.brand ?? currentCar.brand,
      model: carData.model ?? currentCar.model,
      alias: carData.alias ?? currentCar.alias ?? null,
      licensePlate: carData.licensePlate ?? currentCar.licensePlate,
      year: carData.year ?? currentCar.year,
      mileage: carData.mileage ?? currentCar.mileage,
      type: carData.vehicleType ?? currentCar.vehicleType ?? 'Car',
    });

    return mapVehicle(response);
  }

  async deleteCar(guid: string): Promise<void> {
    await api.delete<void>(`/vehicles/${guid}`);
  }

  async getCarByGuid(guid: string): Promise<Car | null> {
    try {
      return mapVehicle(await api.get<VehicleResponse>(`/vehicles/${guid}`));
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '404') {
        return null;
      }
      throw error;
    }
  }

  async getRepairHistory(vehicleId: string): Promise<RepairHistory[]> {
    const repairs = await api.get<RepairSummaryResponse[]>(`/vehicles/${vehicleId}/repairs`);
    return repairs.map(mapRepairSummary);
  }

  async getRepair(vehicleId: string, repairId: string): Promise<RepairHistory> {
    const repair = await api.get<RepairResponse>(`/vehicles/${vehicleId}/repairs/${repairId}`);
    return {
      ...mapRepairSummary(repair),
      summary: repair.title || repair.description,
      cost: repair.cost,
      notes: repair.notes ?? undefined,
      description: repair.description,
    };
  }

  async getAppointments(vehicleId: string): Promise<VehicleAppointment[]> {
    return api.get<AppointmentResponse[]>(`/vehicles/${vehicleId}/appointments`);
  }

  async uploadPhoto(vehicleId: string, uri: string): Promise<string> {
    const response = await fetch(uri);
    if (!response.ok) {
      throw new Error('Unable to read the selected vehicle photo');
    }

    const photo = await response.blob();
    const formData = new FormData();
    formData.append('file', photo, 'vehicle.jpg');
    const uploaded = await api.post<UploadPhotoResponse>(
      `/vehicles/${vehicleId}/photos`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return uploaded.url;
  }

  async removePhoto(vehicleId: string, photoPath: string): Promise<void> {
    const photos = await api.get<VehiclePhotoResponse[]>(`/vehicles/${vehicleId}/photos`);
    const photo = photos.find(item => item.photoPath === photoPath);
    if (!photo) {
      throw new Error('Vehicle photo not found');
    }
    await api.delete<void>(`/vehicles/${vehicleId}/photos/${photo.id}`);
  }

  validateCarData(carData: AddCarFormData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (!carData.brand.trim()) errors.push('Brand is required');
    if (!carData.model.trim()) errors.push('Model is required');
    if (!carData.licensePlate.trim()) errors.push('License plate is required');
    return { isValid: errors.length === 0, errors };
  }
}

export default new CarService();
