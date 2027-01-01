export type UserType = 'Customer' | 'Workshop' | 'Shop';
export type AppLanguage = 'en' | 'es';

export interface User {
  id: string;
  email: string;
  name: string;
  userType?: UserType;
  phoneNumber?: string | null;
  preferredLanguage?: AppLanguage;
  darkMode?: boolean;
}

export interface MenuItem {
  id: string;
  label: string;
  icon: string;
  onPress: () => void;
}

export interface ActionButton {
  id: string;
  icon: string;
  size: 'small' | 'large';
  color: string;
  onPress: () => void;
  badge?: number;
}

export interface TopBarProps {
  userName: string;
  onAvatarPress: () => void;
  children?: React.ReactNode;
  darkMode?: boolean;
  showBackButton?: boolean;
  onBackPress?: () => void;
  title?: string;
}

export interface UserMenuProps {
  isVisible: boolean;
  menuItems: MenuItem[];
  darkMode?: boolean;
}

export interface FloatingActionButtonProps {
  icon: string;
  onPress: () => void;
  size?: 'small' | 'large';
  color?: string;
  backgroundColor?: string;
  badge?: number;
  darkMode?: boolean;
}

export interface Car {
  guid: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  alias?: string;
  lastupdate?: string; // Optional - only set when there's actual service
  licensePlate: string;
  photo?: string; // Base64 or URI of the car photo
  status?: 'available' | 'repair' | 'transferring' | 'unavailable';
  hasActiveAppointment?: boolean;
  nextAppointment?: string; // ISO date string for next appointment
  pendingTransferId?: string;
  vehicleType?: string;
  activeRepair?: {
    workshopId: string;
    workshopName: string;
    workshopAddress: string;
    workshopPhone: string;
    status: string;
    estimatedCompletionDate?: string | null;
  };
}

export interface AddCarFormData {
  brand: string;
  model: string;
  alias?: string;
  licensePlate: string;
  photo?: string;
  year?: string;
  mileage?: string;
  vehicleType?: string;
}

export interface PhotoOption {
  id: string;
  label: string;
  icon: string;
  action: () => void;
}

export interface RepairHistory {
  id: string;
  workshopName: string;
  workshopPhone?: string;
  workshopAddress?: string;
  summary: string;
  date: string;
  mileage?: number | null;
  cost?: number;
  notes?: string;
  description?: string;
}

export interface VehicleAppointment {
  id: string;
  workshopId: string;
  workshopName: string;
  workshopAddress: string;
  workshopPhone: string;
  appointmentDate: string;
  timeSlot: string;
  serviceType: string;
  status: string;
  notes?: string;
  estimatedCompletionDate?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'service' | 'warning' | 'info' | 'transfer';
  carId?: string;
  carName?: string;
  transferId?: string;
  date?: string;
  isRead: boolean;
}

export interface WorkshopServiceType {
  id: string;
  name: string;
  description?: string;
  category: 'maintenance' | 'repair' | 'diagnostic' | 'inspection' | 'other';
}

export interface FindWorkshopFormData {
  selectedCarId?: string;
  vehicleType: 'Car' | 'Truck' | 'Motorcycle';
  brand: string;
  model: string;
  serviceType: string;
}

export interface WorkshopSearchResult {
  id: string;
  name: string;
  address: string;
  phone: string;
  rating: number;
  distance: number;
  services: string[];
  isOpen: boolean;
  estimatedWaitTime?: string;
  latitude: number;
  longitude: number;
}

export interface WorkshopServices {
  towService: boolean;
  mercadoPago: boolean;
  bankCards: boolean;
  invoiceA: boolean;
}

export interface TimeSlot {
  hour: string;
  available: boolean;
}

export interface DayAvailability {
  date: string;
  available: boolean;
  timeSlots: TimeSlot[];
}

export interface WorkshopDetail {
  id: string;
  name: string;
  address: string;
  phone: string;
  rating: number;
  distance: number;
  services: string[];
  isOpen: boolean;
  estimatedWaitTime?: string;
  latitude: number;
  longitude: number;
  workshopServices: WorkshopServices;
  availability: DayAvailability[];
}

export type WorkshopAppointmentDetail = Pick<
  WorkshopDetail,
  'name' | 'address' | 'phone' | 'rating' | 'isOpen' | 'workshopServices'
>;

export interface AppointmentBooking {
  workshopId: string;
  date: string;
  time: string;
  serviceType: string;
  carBrand: string;
  carModel: string;
} 