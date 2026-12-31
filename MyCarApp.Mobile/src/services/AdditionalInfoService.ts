import { createApiService } from '../config/api';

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
  acRefrigerantCode: string;
}

export interface AdditionalInfoFormData {
  chasisNumber: string;
  engineNumber: string;
  oilType: string;
  oilSAE: string;
  airPressure: string;
  fuelType: string;
  transmissionType: string;
  acRefrigerantCode?: string;
}

interface VehicleDetailsResponse extends AdditionalInfoData {
  vehicleId: string;
}

const api = createApiService();

class AdditionalInfoService {
  async getAdditionalInfoByCarGuid(carGuid: string): Promise<AdditionalInfoData | null> {
    const response = await api.get<VehicleDetailsResponse | null>(`/vehicles/${carGuid}/details`);
    if (!response) {
      return null;
    }

    return {
      id: response.id,
      carGuid: response.vehicleId,
      chasisNumber: response.chasisNumber ?? '',
      engineNumber: response.engineNumber ?? '',
      oilType: response.oilType ?? '',
      oilSAE: response.oilSAE ?? '',
      airPressure: response.airPressure ?? '',
      fuelType: response.fuelType ?? '',
      transmissionType: response.transmissionType ?? '',
      acRefrigerantCode: response.acRefrigerantCode ?? '',
    };
  }

  async saveAdditionalInfo(carGuid: string, formData: AdditionalInfoFormData): Promise<AdditionalInfoData> {
    const response = await api.put<VehicleDetailsResponse>(`/vehicles/${carGuid}/details`, {
      chasisNumber: formData.chasisNumber || null,
      engineNumber: formData.engineNumber || null,
      oilType: formData.oilType || null,
      oilSAE: formData.oilSAE || null,
      airPressure: formData.airPressure || null,
      fuelType: formData.fuelType || null,
      transmissionType: formData.transmissionType || null,
      acRefrigerantCode: formData.acRefrigerantCode || null,
    });

    return {
      id: response.id,
      carGuid: response.vehicleId,
      chasisNumber: response.chasisNumber ?? '',
      engineNumber: response.engineNumber ?? '',
      oilType: response.oilType ?? '',
      oilSAE: response.oilSAE ?? '',
      airPressure: response.airPressure ?? '',
      fuelType: response.fuelType ?? '',
      transmissionType: response.transmissionType ?? '',
      acRefrigerantCode: response.acRefrigerantCode ?? '',
    };
  }

  validateAdditionalInfoData(formData: AdditionalInfoFormData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    if (formData.airPressure.trim() && !Number.isFinite(Number(formData.airPressure))) {
      errors.push('Air pressure must be a number');
    }
    return { isValid: errors.length === 0, errors };
  }
}

export default new AdditionalInfoService();
