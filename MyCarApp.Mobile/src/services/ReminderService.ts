import AsyncStorage from '@react-native-async-storage/async-storage';

export interface ReminderData {
  id: string;
  carGuid: string;
  oilServiceInterval: number;
  vehicleInspectionInterval: number;
  updateMileageInterval: number;
  createdAt: string;
  updatedAt: string;
}

export interface ReminderFormData {
  oilServiceInterval: string;
  vehicleInspectionInterval: string;
  updateMileageInterval: string;
}

class ReminderService {
  private readonly REMINDERS_STORAGE_KEY = 'reminders_data';

  // Get all reminders
  async getAllReminders(): Promise<ReminderData[]> {
    try {
      const remindersData = await AsyncStorage.getItem(this.REMINDERS_STORAGE_KEY);
      return remindersData ? JSON.parse(remindersData) : [];
    } catch (error) {
      console.error('Error getting reminders:', error);
      return [];
    }
  }

  // Get reminders by car GUID
  async getRemindersByCarGuid(carGuid: string): Promise<ReminderData | null> {
    try {
      const reminders = await this.getAllReminders();
      return reminders.find(reminder => reminder.carGuid === carGuid) || null;
    } catch (error) {
      console.error('Error getting reminders by car GUID:', error);
      return null;
    }
  }

  // Add or update reminders for a car
  async saveReminders(carGuid: string, formData: ReminderFormData): Promise<ReminderData> {
    try {
      const reminders = await this.getAllReminders();
      const existingReminderIndex = reminders.findIndex(reminder => reminder.carGuid === carGuid);
      
      const reminderData: ReminderData = {
        id: existingReminderIndex >= 0 ? reminders[existingReminderIndex].id : this.generateGuid(),
        carGuid,
        oilServiceInterval: parseInt(formData.oilServiceInterval),
        vehicleInspectionInterval: parseInt(formData.vehicleInspectionInterval),
        updateMileageInterval: parseInt(formData.updateMileageInterval),
        createdAt: existingReminderIndex >= 0 ? reminders[existingReminderIndex].createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (existingReminderIndex >= 0) {
        reminders[existingReminderIndex] = reminderData;
      } else {
        reminders.push(reminderData);
      }

      await AsyncStorage.setItem(this.REMINDERS_STORAGE_KEY, JSON.stringify(reminders));
      return reminderData;
    } catch (error) {
      console.error('Error saving reminders:', error);
      throw new Error('Failed to save reminders');
    }
  }

  // Delete reminders for a car
  async deleteReminders(carGuid: string): Promise<boolean> {
    try {
      const reminders = await this.getAllReminders();
      const filteredReminders = reminders.filter(reminder => reminder.carGuid !== carGuid);
      
      await AsyncStorage.setItem(this.REMINDERS_STORAGE_KEY, JSON.stringify(filteredReminders));
      return true;
    } catch (error) {
      console.error('Error deleting reminders:', error);
      return false;
    }
  }

  // Generate a unique GUID
  private generateGuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  // Validate reminder data
  validateReminderData(formData: ReminderFormData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!formData.oilServiceInterval.trim()) {
      errors.push('Oil service interval is required');
    } else if (isNaN(Number(formData.oilServiceInterval))) {
      errors.push('Oil service interval must be a number');
    }

    if (!formData.vehicleInspectionInterval.trim()) {
      errors.push('Vehicle inspection interval is required');
    } else if (isNaN(Number(formData.vehicleInspectionInterval))) {
      errors.push('Vehicle inspection interval must be a number');
    }

    if (!formData.updateMileageInterval.trim()) {
      errors.push('Update mileage interval is required');
    } else if (isNaN(Number(formData.updateMileageInterval))) {
      errors.push('Update mileage interval must be a number');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default new ReminderService(); 