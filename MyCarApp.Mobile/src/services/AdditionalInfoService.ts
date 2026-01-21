import AsyncStorage from '@react-native-async-storage/async-storage';

export interface AdditionalInfoData {
  id: string;
  carGuid: string;
  chasisNumber: string;
  engineNumber: string;
  oilType: string;
  oilSAE: string;
  airPressure: string;
  fuelType: string;
  transmissionType: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdditionalInfoFormData {
  chasisNumber: string;
  engineNumber: string;
  oilType: string;
  oilSAE: string;
  airPressure: string;
  fuelType: string;
  transmissionType: string;
}

class AdditionalInfoService {
  private readonly ADDITIONAL_INFO_STORAGE_KEY = 'additional_info_data';

  // Get all additional info records
  async getAllAdditionalInfo(): Promise<AdditionalInfoData[]> {
    try {
      const additionalInfoData = await AsyncStorage.getItem(this.ADDITIONAL_INFO_STORAGE_KEY);
      return additionalInfoData ? JSON.parse(additionalInfoData) : [];
    } catch (error) {
      console.error('Error getting additional info:', error);
      return [];
    }
  }

  // Get additional info by car GUID
  async getAdditionalInfoByCarGuid(carGuid: string): Promise<AdditionalInfoData | null> {
    try {
      const additionalInfo = await this.getAllAdditionalInfo();
      return additionalInfo.find(info => info.carGuid === carGuid) || null;
    } catch (error) {
      console.error('Error getting additional info by car GUID:', error);
      return null;
    }
  }

  // Add or update additional info for a car
  async saveAdditionalInfo(carGuid: string, formData: AdditionalInfoFormData): Promise<AdditionalInfoData> {
    try {
      const additionalInfo = await this.getAllAdditionalInfo();
      const existingInfoIndex = additionalInfo.findIndex(info => info.carGuid === carGuid);
      
      const additionalInfoData: AdditionalInfoData = {
        id: existingInfoIndex >= 0 ? additionalInfo[existingInfoIndex].id : this.generateGuid(),
        carGuid,
        chasisNumber: formData.chasisNumber || '',
        engineNumber: formData.engineNumber || '',
        oilType: formData.oilType || '',
        oilSAE: formData.oilSAE || '',
        airPressure: formData.airPressure || '',
        fuelType: formData.fuelType || '',
        transmissionType: formData.transmissionType || '',
        createdAt: existingInfoIndex >= 0 ? additionalInfo[existingInfoIndex].createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      if (existingInfoIndex >= 0) {
        additionalInfo[existingInfoIndex] = additionalInfoData;
      } else {
        additionalInfo.push(additionalInfoData);
      }

      await AsyncStorage.setItem(this.ADDITIONAL_INFO_STORAGE_KEY, JSON.stringify(additionalInfo));
      return additionalInfoData;
    } catch (error) {
      console.error('Error saving additional info:', error);
      throw new Error('Failed to save additional info');
    }
  }

  // Delete additional info for a car
  async deleteAdditionalInfo(carGuid: string): Promise<boolean> {
    try {
      const additionalInfo = await this.getAllAdditionalInfo();
      const filteredAdditionalInfo = additionalInfo.filter(info => info.carGuid !== carGuid);
      
      await AsyncStorage.setItem(this.ADDITIONAL_INFO_STORAGE_KEY, JSON.stringify(filteredAdditionalInfo));
      return true;
    } catch (error) {
      console.error('Error deleting additional info:', error);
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

  // Validate additional info data
  validateAdditionalInfoData(formData: AdditionalInfoFormData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Only validate numeric fields if they have a value
    if (formData.airPressure.trim() && isNaN(Number(formData.airPressure))) {
      errors.push('Air pressure must be a number');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}

export default new AdditionalInfoService(); 