import AsyncStorage from '@react-native-async-storage/async-storage';
import { Car, AddCarFormData } from '../types';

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

  // Add a new car
  async addCar(carData: AddCarFormData): Promise<Car> {
    try {
      const existingCars = await this.getAllCars();
      
      const newCar: Car = {
        guid: this.generateGuid(),
        brand: carData.brand,
        model: carData.model,
        year: 0, // Default to empty (0)
        mileage: 0, // Default to empty (0)
        alias: carData.alias || undefined,
        lastupdate: undefined, // No service recorded yet
        licensePlate: carData.licensePlate,
        photo: carData.photo || undefined,
        status: 'available', // Default status
        nextAppointment: undefined, // Default to no appointment
      };

      const updatedCars = [...existingCars, newCar];
      await AsyncStorage.setItem(this.CARS_STORAGE_KEY, JSON.stringify(updatedCars));

      return newCar;
    } catch (error) {
      console.error('Error adding car:', error);
      throw new Error('Failed to add car');
    }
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

  // Delete a car
  async deleteCar(guid: string): Promise<boolean> {
    try {
      const cars = await this.getAllCars();
      const filteredCars = cars.filter(car => car.guid !== guid);
      
      await AsyncStorage.setItem(this.CARS_STORAGE_KEY, JSON.stringify(filteredCars));
      return true;
    } catch (error) {
      console.error('Error deleting car:', error);
      return false;
    }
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

  // Generate a unique GUID
  private generateGuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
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