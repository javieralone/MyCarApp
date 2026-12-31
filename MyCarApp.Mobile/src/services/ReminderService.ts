import { createApiService } from '../config/api';

export interface ReminderData {
  id: string;
  carGuid: string;
  oilServiceInterval: number;
  vehicleInspectionInterval: number;
  updateMileageInterval: number;
}

export interface ReminderFormData {
  oilServiceInterval: string;
  vehicleInspectionInterval: string;
  updateMileageInterval: string;
}

interface VehicleRemindersResponse {
  id: string;
  vehicleId: string;
  oilServiceInterval: number;
  vehicleInspectionInterval: number;
  updateMileageIntervalReminder: number;
}

const api = createApiService();

const mapReminder = (response: VehicleRemindersResponse): ReminderData => ({
  id: response.id,
  carGuid: response.vehicleId,
  oilServiceInterval: response.oilServiceInterval,
  vehicleInspectionInterval: response.vehicleInspectionInterval,
  updateMileageInterval: response.updateMileageIntervalReminder,
});

class ReminderService {
  async getRemindersByCarGuid(carGuid: string): Promise<ReminderData | null> {
    const response = await api.get<VehicleRemindersResponse | null>(`/vehicles/${carGuid}/reminders`);
    return response ? mapReminder(response) : null;
  }

  async saveReminders(carGuid: string, formData: ReminderFormData): Promise<ReminderData> {
    const response = await api.put<VehicleRemindersResponse>(`/vehicles/${carGuid}/reminders`, {
      oilServiceInterval: Number(formData.oilServiceInterval),
      vehicleInspectionInterval: Number(formData.vehicleInspectionInterval),
      updateMileageIntervalReminder: Number(formData.updateMileageInterval),
    });
    return mapReminder(response);
  }

  validateReminderData(formData: ReminderFormData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const fields = [
      ['Oil service interval', formData.oilServiceInterval],
      ['Vehicle inspection interval', formData.vehicleInspectionInterval],
      ['Update mileage interval', formData.updateMileageInterval],
    ] as const;

    for (const [label, value] of fields) {
      const interval = Number(value);
      if (!value.trim() || !Number.isInteger(interval) || interval <= 0) {
        errors.push(`${label} must be a positive whole number`);
      }
    }

    return { isValid: errors.length === 0, errors };
  }
}

export default new ReminderService();
