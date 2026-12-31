import AsyncStorage from '@react-native-async-storage/async-storage';
import { Directory, File, Paths } from 'expo-file-system';
import { Car } from '../types';

const PHOTO_DIRECTORY_NAME = 'vehicle-photos';
const PHOTO_STORAGE_KEY_PREFIX = '@vehicle_photo:';
const photoRootDirectory = new Directory(Paths.document, PHOTO_DIRECTORY_NAME);
const photoRootUri = `${photoRootDirectory.uri.replace(/\/+$/, '')}/`;

const getPhotoStorageKey = (userId: string, vehicleId: string): string =>
  `${PHOTO_STORAGE_KEY_PREFIX}${encodeURIComponent(userId)}:${encodeURIComponent(vehicleId)}`;

class VehiclePhotoStorageService {
  async getPhotoUri(userId: string, vehicleId: string): Promise<string | undefined> {
    const key = getPhotoStorageKey(userId, vehicleId);
    const photoUri = await AsyncStorage.getItem(key);
    if (!photoUri) return undefined;

    if (!this.isManagedPhoto(photoUri)) {
      console.warn('Ignoring a vehicle photo path outside the app photo directory.');
      await AsyncStorage.removeItem(key);
      return undefined;
    }

    if (!new File(photoUri).exists) {
      console.warn('Removing a vehicle photo reference whose file no longer exists.');
      await AsyncStorage.removeItem(key);
      return undefined;
    }

    return photoUri;
  }

  async attachPhoto(userId: string, car: Car): Promise<Car> {
    return {
      ...car,
      photo: await this.getPhotoUri(userId, car.guid),
    };
  }

  async attachPhotos(userId: string, cars: Car[]): Promise<Car[]> {
    return Promise.all(cars.map(car => this.attachPhoto(userId, car)));
  }

  async savePhoto(userId: string, vehicleId: string, sourceUri: string): Promise<string> {
    const key = getPhotoStorageKey(userId, vehicleId);
    const previousUri = await AsyncStorage.getItem(key);
    const vehicleDirectory = new Directory(
      photoRootDirectory,
      encodeURIComponent(userId),
      encodeURIComponent(vehicleId),
    );
    vehicleDirectory.create({ intermediates: true, idempotent: true });

    const extension = new File(sourceUri).extension;
    const safeExtension = /^\.[a-z0-9]{1,5}$/i.test(extension) ? extension.toLowerCase() : '.jpg';
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}${safeExtension}`;
    const destination = new File(vehicleDirectory, fileName);
    try {
      await new File(sourceUri).copy(destination);
      await AsyncStorage.setItem(key, destination.uri);
    } catch (error) {
      try {
        if (destination.exists) destination.delete();
      } catch (cleanupError) {
        console.error('Failed to clean up an unassociated vehicle photo file.', cleanupError);
      }
      throw error;
    }

    if (previousUri && previousUri !== destination.uri) {
      try {
        this.deleteManagedPhoto(previousUri);
      } catch (error) {
        console.warn('Saved the new vehicle photo but could not remove the previous file.', error);
      }
    }

    return destination.uri;
  }

  async removePhoto(userId: string, vehicleId: string): Promise<void> {
    const key = getPhotoStorageKey(userId, vehicleId);
    const photoUri = await AsyncStorage.getItem(key);
    if (!photoUri) return;

    if (this.isManagedPhoto(photoUri)) {
      this.deleteManagedPhoto(photoUri);
    } else {
      console.warn('Removing a vehicle photo reference outside the app photo directory.');
    }

    await AsyncStorage.removeItem(key);
  }

  private isManagedPhoto(photoUri: string): boolean {
    return photoUri.startsWith(photoRootUri);
  }

  private deleteManagedPhoto(photoUri: string): void {
    if (!this.isManagedPhoto(photoUri)) return;

    const file = new File(photoUri);
    if (file.exists) {
      file.delete();
    }
  }
}

export default new VehiclePhotoStorageService();
