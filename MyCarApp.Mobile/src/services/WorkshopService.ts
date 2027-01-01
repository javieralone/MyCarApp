import {
  WorkshopSearchResult,
  FindWorkshopFormData,
  WorkshopDetail,
  WorkshopAppointmentDetail,
  DayAvailability,
  WorkshopServiceType,
} from '../types';
import { createApiService } from '../config/api';

export type WorkshopSearchValidationError =
  | 'brandRequired'
  | 'modelRequired'
  | 'serviceTypeRequired';

interface ApiWorkshopSearchResult {
  id: string;
  name: string;
  address: string;
  phone: string;
  rating: number;
  distanceKm: number;
  isOpen: boolean;
  latitude: number;
  longitude: number;
}

interface ApiWorkshopDetail {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  rating: number;
  isOpen: boolean;
  openingTime?: string | null;
  closingTime?: string | null;
  supportedServices: string[];
  features: string[];
  latitude: number;
  longitude: number;
}

interface ApiAvailability {
  date: string;
  slots: string[];
}

interface ApiServiceType {
  key: string;
  label: string;
}

const api = createApiService();

class WorkshopService {
  async getServiceTypes(): Promise<WorkshopServiceType[]> {
    const serviceTypes = await api.get<ApiServiceType[]>('/workshops/service-types');
    return serviceTypes.map(service => ({
      id: service.key,
      name: service.label,
      category: 'other',
    }));
  }

  async searchWorkshops(
    formData: FindWorkshopFormData,
    location: { latitude: number; longitude: number },
  ): Promise<WorkshopSearchResult[]> {
    const workshops = await api.post<ApiWorkshopSearchResult[]>('/workshops/search', {
      brand: formData.brand || null,
      vehicleType: formData.vehicleType,
      serviceType: formData.serviceType || null,
      userLatitude: location.latitude,
      userLongitude: location.longitude,
      radiusKm: 5,
    });

    return workshops.map(workshop => ({
      id: workshop.id,
      name: workshop.name,
      address: workshop.address,
      phone: workshop.phone,
      rating: workshop.rating,
      distance: workshop.distanceKm,
      services: formData.serviceType ? [formData.serviceType] : [],
      isOpen: workshop.isOpen,
      latitude: workshop.latitude,
      longitude: workshop.longitude,
    }));
  }

  async getWorkshopDetail(workshop: WorkshopSearchResult): Promise<WorkshopDetail> {
    const [detail, availability] = await Promise.all([
      api.get<ApiWorkshopDetail>(`/workshops/${workshop.id}`),
      api.get<ApiAvailability[]>(`/workshops/${workshop.id}/availability`),
    ]);

    const dayAvailability: DayAvailability[] = availability.map(day => ({
      date: day.date,
      available: day.slots.length > 0,
      timeSlots: day.slots.map(hour => ({ hour, available: true })),
    }));

    return {
      ...workshop,
      name: detail.name,
      address: detail.address,
      phone: detail.phone,
      rating: detail.rating,
      isOpen: detail.isOpen,
      latitude: detail.latitude,
      longitude: detail.longitude,
      services: detail.supportedServices,
      workshopServices: {
        towService: detail.features.includes('Towing'),
        mercadoPago: detail.features.includes('MercadoPago'),
        bankCards: detail.features.includes('CreditCards'),
        invoiceA: detail.features.includes('InvoiceTypeA'),
      },
      availability: dayAvailability,
    };
  }

  async getWorkshopAppointmentDetail(workshopId: string): Promise<WorkshopAppointmentDetail> {
    const detail = await api.get<ApiWorkshopDetail>(`/workshops/${workshopId}`);
    return {
      name: detail.name,
      address: detail.address,
      phone: detail.phone,
      rating: detail.rating,
      isOpen: detail.isOpen,
      workshopServices: {
        towService: detail.features.includes('Towing'),
        mercadoPago: detail.features.includes('MercadoPago'),
        bankCards: detail.features.includes('CreditCards'),
        invoiceA: detail.features.includes('InvoiceTypeA'),
      },
    };
  }

  async createAppointment(
    workshopId: string,
    vehicleId: string,
    date: string,
    time: string,
    serviceType: string,
  ): Promise<void> {
    await api.post(`/workshops/${workshopId}/appointments`, {
      vehicleId,
      appointmentDate: date,
      timeSlot: time,
      serviceType,
    });
  }

  validateSearchForm(formData: FindWorkshopFormData): {
    isValid: boolean;
    errors: WorkshopSearchValidationError[];
  } {
    const errors: WorkshopSearchValidationError[] = [];
    if (!formData.brand) errors.push('brandRequired');
    if (!formData.model) errors.push('modelRequired');
    if (!formData.serviceType) errors.push('serviceTypeRequired');
    return { isValid: errors.length === 0, errors };
  }
}

export default new WorkshopService();
