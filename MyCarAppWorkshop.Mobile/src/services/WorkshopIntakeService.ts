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
  WorkshopVehicleDetails,
  WorkshopVehicleDetailsInput,
  WorkshopVehicleStatus,
  WorkshopVehicleRepairHistory,
  WorkshopPartRequestDetails,
  WorkshopPartRequestSummary,
  WorkshopPartShopDetails,
  WorkshopPartRequestCategory,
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

  cancelAppointment(appointmentId: string): Promise<void> {
    return api.delete<void>(`/workshops/me/appointments/${appointmentId}`);
  }

  checkInAppointment(appointmentId: string): Promise<void> {
    return api.post<void>(`/workshops/me/appointments/${appointmentId}/check-in`);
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

  getVehicleDetails(vehicleId: string): Promise<WorkshopVehicleDetails> {
    return api.get<WorkshopVehicleDetails>(`/workshops/me/vehicles/${vehicleId}`);
  }

  updateVehicleDetails(vehicleId: string, details: WorkshopVehicleDetailsInput): Promise<void> {
    return api.put<void>(`/workshops/me/vehicles/${vehicleId}/details`, details);
  }

  updateVehicleStatus(vehicleId: string, status: WorkshopVehicleStatus): Promise<void> {
    return api.put<void>(`/workshops/me/vehicles/${vehicleId}/status`, { status });
  }

  closeVehicleWithoutService(vehicleId: string): Promise<void> {
    return api.delete<void>(`/workshops/me/vehicles/${vehicleId}`);
  }

  intakeVehicle(licensePlate: string): Promise<WorkshopVehicle> {
    return api.post<WorkshopVehicle>('/workshops/me/vehicles/intake', {
      licensePlate: licensePlate.trim().toUpperCase(),
    });
  }

  getRepairs(vehicleId: string): Promise<WorkshopRepair[]> {
    return api.get<WorkshopRepair[]>(`/workshops/me/vehicles/${vehicleId}/repairs`);
  }

  getVehicleRepairHistory(vehicleId: string): Promise<WorkshopVehicleRepairHistory[]> {
    return api.get<WorkshopVehicleRepairHistory[]>(`/workshops/me/vehicles/${vehicleId}/history`);
  }

  getPartRequests(vehicleId: string): Promise<WorkshopPartRequestSummary[]> {
    return api.get<WorkshopPartRequestSummary[]>(
      `/workshops/me/vehicles/${vehicleId}/part-requests`,
    );
  }

  getPartRequest(vehicleId: string, requestId: string): Promise<WorkshopPartRequestDetails> {
    return api.get<WorkshopPartRequestDetails>(
      `/workshops/me/vehicles/${vehicleId}/part-requests/${requestId}`,
    );
  }

  getPartShopDetails(
    vehicleId: string,
    requestId: string,
    partsShopId: string,
  ): Promise<WorkshopPartShopDetails> {
    return api.get<WorkshopPartShopDetails>(
      `/workshops/me/vehicles/${vehicleId}/part-requests/${requestId}/shops/${partsShopId}`,
    );
  }

  async createPartRequest(
    vehicleId: string,
    category: WorkshopPartRequestCategory,
    title: string,
    description: string,
    photoUri?: string,
  ): Promise<WorkshopPartRequestSummary> {
    const formData = new FormData();
    formData.append('category', category);
    formData.append('title', title);
    if (description.trim()) {
      formData.append('description', description.trim());
    }

    if (photoUri) {
      const response = await fetch(photoUri);
      if (!response.ok) {
        throw new Error('Could not read the selected image.');
      }
      const image = await response.blob();
      formData.append('photo', image, 'part-request.jpg');
    }

    return api.post<WorkshopPartRequestSummary>(
      `/workshops/me/vehicles/${vehicleId}/part-requests`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
  }

  deletePartRequest(vehicleId: string, requestId: string): Promise<void> {
    return api.delete<void>(`/workshops/me/vehicles/${vehicleId}/part-requests/${requestId}`);
  }

  async addRepair(vehicleId: string, repair: WorkshopRepairInput): Promise<WorkshopRepair> {
    return this.saveRepair(vehicleId, repair);
  }

  async updateRepair(
    vehicleId: string,
    repairId: string,
    repair: WorkshopRepairInput,
  ): Promise<WorkshopRepair> {
    return this.saveRepair(vehicleId, repair, repairId);
  }

  deleteRepair(vehicleId: string, repairId: string): Promise<void> {
    return api.delete<void>(`/workshops/me/vehicles/${vehicleId}/repairs/${repairId}`);
  }

  private async saveRepair(
    vehicleId: string,
    repair: WorkshopRepairInput,
    repairId?: string,
  ): Promise<WorkshopRepair> {
    const formData = new FormData();
    formData.append('title', repair.title);
    formData.append('repairDate', repair.repairDate);
    formData.append('description', repair.description);
    formData.append('mileage', String(repair.mileage));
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

    const path = `/workshops/me/vehicles/${vehicleId}/repairs${repairId ? `/${repairId}` : ''}`;
    const headers = { headers: { 'Content-Type': 'multipart/form-data' } };
    return repairId
      ? api.put<WorkshopRepair>(path, formData, headers)
      : api.post<WorkshopRepair>(path, formData, headers);
  }
}

export default new WorkshopIntakeService();
