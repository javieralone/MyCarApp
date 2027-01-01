import { createApiService } from '../config/api';
import {
  WorkshopProfile,
  WorkshopProfileInput,
  WorkshopRepair,
  WorkshopRepairInput,
  WorkshopAppointment,
  WorkshopSchedule,
  WorkshopScheduleInput,
  WorkshopServiceOption,
  OfferedServiceType,
  WorkshopVehicle,
} from '../types/workshop';

const api = createApiService();

class WorkshopIntakeService {
  async getProfile(): Promise<WorkshopProfile | null> {
    try {
      return await api.getOptional<WorkshopProfile>('/workshops/me');
    } catch (error) {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === '404') {
        return null;
      }
      throw error;
    }
  }

  saveProfile(profile: WorkshopProfileInput): Promise<WorkshopProfile> {
    return api.put<WorkshopProfile>('/workshops/me', profile);
  }

  getSchedule(): Promise<WorkshopSchedule | null> {
    return api.getOptional<WorkshopSchedule>('/workshops/me/schedule');
  }

  saveSchedule(schedule: WorkshopScheduleInput): Promise<WorkshopSchedule> {
    return api.put<WorkshopSchedule>('/workshops/me/schedule', schedule);
  }

  getAppointments(): Promise<WorkshopAppointment[]> {
    return api.get<WorkshopAppointment[]>('/workshops/me/appointments');
  }

  getServiceTypes(): Promise<WorkshopServiceOption[]> {
    return api.get<WorkshopServiceOption[]>('/workshops/service-types');
  }

  getMyServices(): Promise<OfferedServiceType[] | null> {
    return api.getOptional<OfferedServiceType[]>('/workshops/me/services');
  }

  saveMyServices(services: OfferedServiceType[]): Promise<OfferedServiceType[]> {
    return api.put<OfferedServiceType[]>('/workshops/me/services', { services });
  }

  getVehicles(): Promise<WorkshopVehicle[]> {
    return api.get<WorkshopVehicle[]>('/workshops/me/vehicles');
  }

  intakeVehicle(licensePlate: string): Promise<WorkshopVehicle> {
    return api.post<WorkshopVehicle>('/workshops/me/vehicles/intake', {
      licensePlate: licensePlate.trim().toUpperCase(),
    });
  }

  getRepairs(vehicleId: string): Promise<WorkshopRepair[]> {
    return api.get<WorkshopRepair[]>(`/workshops/me/vehicles/${vehicleId}/repairs`);
  }

  async addRepair(vehicleId: string, repair: WorkshopRepairInput): Promise<WorkshopRepair> {
    const formData = new FormData();
    formData.append('title', repair.title);
    formData.append('repairDate', repair.repairDate);
    formData.append('description', repair.description);
    formData.append('cost', String(repair.cost));
    if (repair.notes) {
      formData.append('notes', repair.notes);
    }

    if (repair.invoiceImageUri) {
      const response = await fetch(repair.invoiceImageUri);
      if (!response.ok) {
        throw new Error('Could not read the selected image.');
      }
      const image = await response.blob();
      formData.append('invoiceImage', image, 'invoice.jpg');
    }

    return api.post<WorkshopRepair>(
      `/workshops/me/vehicles/${vehicleId}/repairs`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  }
}

export default new WorkshopIntakeService();
