import AsyncStorage from '@react-native-async-storage/async-storage';
import { Car, AddCarFormData } from '../types';
import { createApiService } from '../config/api';

interface CreateVehicleResponse {
  guid: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  alias?: string | null;
  lastUpdate?: string | null;
  licensePlate: string;
  photo?: string | null;
}

class CarService {
  private readonly CARS_STORAGE_KEY = 'cars_data';

  // Get all cars from storage
  async getAllCars(): Promise<Car[]> {
    try {
      const carsData = await AsyncStorage.getItem(this.CARS_STORAGE_KEY);
      return carsData ? JSON.parse(carsData) : [];
    } catch (error) {
      console.error('Error getting cars:', error);
      return [];
    }
  }

  async addCar(carData: AddCarFormData): Promise<Car> {
    const response = await createApiService().post<CreateVehicleResponse>('/vehicles', {
      brand: carData.brand,
      model: carData.model,
      alias: carData.alias || undefined,
      licensePlate: carData.licensePlate,
      year: 0,
      mileage: 0,
      type: 'Car',
    });

    const newCar: Car = {
      guid: response.guid,
      brand: response.brand,
      model: response.model,
      year: response.year,
      mileage: response.mileage,
      alias: response.alias ?? undefined,
      lastupdate: response.lastUpdate ?? undefined,
      licensePlate: response.licensePlate,
      photo: carData.photo ?? response.photo ?? undefined,
      status: 'available',
    };

    const updatedCars = [...await this.getAllCars(), newCar];
    await AsyncStorage.setItem(this.CARS_STORAGE_KEY, JSON.stringify(updatedCars));

    return newCar;
  }

  // Update a car
  async updateCar(guid: string, carData: Partial<Car>): Promise<Car | null> {
    try {
      const cars = await this.getAllCars();
      const carIndex = cars.findIndex(car => car.guid === guid);
      
      if (carIndex === -1) {
        return null;
      }

      const updatedCar: Car = {
        ...cars[carIndex],
        ...carData,
        lastupdate: new Date().toISOString(),
      };

      cars[carIndex] = updatedCar;
      await AsyncStorage.setItem(this.CARS_STORAGE_KEY, JSON.stringify(cars));

      return updatedCar;
    } catch (error) {
      console.error('Error updating car:', error);
      throw new Error('Failed to update car');
    }
  }

  async deleteCar(guid: string): Promise<void> {
    await createApiService().delete<void>(`/vehicles/${guid}`);

    const cars = await this.getAllCars();
    const filteredCars = cars.filter(car => car.guid !== guid);
    await AsyncStorage.setItem(this.CARS_STORAGE_KEY, JSON.stringify(filteredCars));
  }

  // Get car by GUID
  async getCarByGuid(guid: string): Promise<Car | null> {
    try {
      const cars = await this.getAllCars();
      return cars.find(car => car.guid === guid) || null;
    } catch (error) {
      console.error('Error getting car by GUID:', error);
      return null;
    }
  }

  // Validate car data
  validateCarData(carData: AddCarFormData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!carData.brand.trim()) {
      errors.push('Brand is required');
    }

    if (!carData.model.trim()) {
      errors.push('Model is required');
    }

    if (!carData.licensePlate.trim()) {
      errors.push('License plate is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }


}

export default new CarService(); 