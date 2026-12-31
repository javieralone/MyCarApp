# MyCarApp - Mobile Application

A React Native mobile application built with Expo for vehicle management, maintenance tracking, and workshop discovery.

## 🚨 **IMPORTANT: CODE LANGUAGE POLICY**

**All identifiers, comments, and developer documentation MUST be written in English. User-facing UI text belongs in localization resources instead of being hard-coded in screens.**

- ✅ **Correct**: `handleCarPress`, `userName`, "Add Car", "Welcome back!"
- ✅ **Correct localized UI**: add English and Spanish values to the translation resources
- ❌ **Incorrect**: `manejarCoche`, `nombreUsuario`, hard-coded user-facing text in screen components

This policy ensures:
- Code consistency across the team
- Better maintainability
- Easier onboarding for new developers
- Standard industry practices

The app's default language is English; Spanish is also available. Language and dark-mode preferences are stored with the signed-in account.

## 📋 Table of Contents

1. [Quick Start](#quick-start)
2. [Application Overview](#application-overview)
3. [Architecture Principles](#architecture-principles)
4. [Project Structure](#project-structure)
5. [Technology Stack](#technology-stack)
6. [Development Guidelines](#development-guidelines)
7. [Core Components](#core-components)
8. [Navigation Structure](#navigation-structure)
9. [Service Layer](#service-layer)
10. [Code Standards](#code-standards)
11. [Testing Strategy](#testing-strategy)
12. [Performance Considerations](#performance-considerations)
13. [Security Guidelines](#security-guidelines)
14. [Deployment Guidelines](#deployment-guidelines)

## 🚀 Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Expo Go app on your mobile device

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd MyCarApp.Mobile

# Install dependencies
npm install

# Configure the API URL for a physical device in .env.local:
# EXPO_PUBLIC_API_URL=http://<computer-LAN-IP>:51852

# Start the development server
npx expo start
```

### Running the App

1. Scan the QR code with Expo Go (Android) or Camera app (iOS)
2. The app will load on your device
3. For development, use the Expo Go app

For a physical device, keep the phone and computer on the same Wi-Fi network. The API's Development launch profile exposes HTTP on port `51852`; allow that port through the computer's firewall if prompted. Restart the API and Expo after changing `.env.local`.

### Development Commands

```bash
# Start development server
npx expo start

# Run on Android
npx expo start --android

# Run on iOS
npx expo start --ios

# Run on web
npx expo start --web

# Type checking
npx tsc --noEmit

# Lint code (if configured)
npm run lint
```

## 📱 Application Overview

**MyCarApp** is a comprehensive vehicle management application that helps users track their cars, manage maintenance schedules, find workshops, and receive timely notifications.

### Key Features

- **🚗 Car Management**: Add, edit, and delete vehicle information
- **🔧 Maintenance Tracking**: Record service history and upcoming appointments
- **🏢 Workshop Search**: Find nearby workshops by service type and vehicle
- **🔔 Notifications**: Real-time alerts for maintenance reminders
- **👤 User Authentication**: Secure login/logout functionality
- **📸 Photo Management**: Capture and store vehicle photos
- **📱 Responsive Design**: Optimized for mobile devices

### Target Users

- Vehicle owners who want to track maintenance
- Users who need reminders for service appointments
- People managing multiple vehicles

## 🏗️ Architecture Principles

### SOLID Principles Implementation

#### 1. Single Responsibility Principle (SRP)
- Each component has a single, well-defined responsibility
- Services are separated by domain (CarService, AuthService, etc.)
- Components focus on presentation logic only

#### 2. Open/Closed Principle (OCP)
- Services use interfaces for extensibility
- Components accept props for customization
- New features can be added without modifying existing code

#### 3. Liskov Substitution Principle (LSP)
- AuthService interface allows switching between MockAuthService and RealAuthService
- Components can be replaced with compatible implementations

#### 4. Interface Segregation Principle (ISP)
- Interfaces are specific to their use cases
- Props interfaces are minimal and focused
- Service interfaces contain only necessary methods

#### 5. Dependency Inversion Principle (DIP)
- High-level modules depend on abstractions
- Services depend on interfaces, not concrete implementations
- Context providers abstract state management

### DRY (Don't Repeat Yourself) Implementation
- Shared components for common UI elements
- Reusable hooks for common functionality
- Centralized constants and styles
- Common service patterns

## 📁 Project Structure

```
MyCarApp.Mobile/
├── App.tsx                          # Root application component
├── app.json                         # Expo configuration
├── package.json                     # Dependencies and scripts
├── tsconfig.json                    # TypeScript configuration
├── src/
│   ├── components/                  # Reusable UI components
│   │   ├── ActionButton.tsx
│   │   ├── CarCard.tsx
│   │   ├── ErrorMessage.tsx
│   │   ├── FloatingActionButton.tsx
│   │   ├── FormField.tsx
│   │   ├── HeaderBar.tsx
│   │   ├── LoadingSpinner.tsx
│   │   ├── NotificationModal.tsx
│   │   ├── PhotoSelector.tsx
│   │   ├── SelectorField.tsx
│   │   ├── TopBar.tsx
│   │   ├── UserMenu.tsx
│   │   ├── LeafletMap.tsx
│   │   └── CarSelector.tsx
│   ├── config/                      # Configuration files
│   │   └── api.ts                   # API configuration
│   ├── constants/                   # Application constants
│   │   ├── actionButtons.ts
│   │   ├── carData.ts
│   │   ├── styles.ts
│   │   └── workshopServices.ts
│   ├── context/                     # React Context providers
│   │   └── AuthContext.tsx
│   ├── hooks/                       # Custom React hooks
│   │   ├── useApi.ts
│   │   ├── useErrorHandler.ts
│   │   └── useUserMenu.ts
│   ├── navigation/                  # Navigation configuration
│   │   ├── AuthNavigator.tsx
│   │   ├── MainNavigator.tsx
│   │   └── RootNavigator.tsx
│   ├── screens/                     # Screen components
│   │   ├── AddCarScreen.tsx
│   │   ├── AdditionalInfoScreen.tsx
│   │   ├── CarDetailScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── EditInfoScreen.tsx
│   │   ├── FindWorkshopScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── RemindersScreen.tsx
│   │   ├── RepairDetailScreen.tsx
│   │   ├── TransferScreen.tsx
│   │   ├── WorkshopResultsScreen.tsx
│   │   └── WorkshopDetailScreen.tsx
│   ├── services/                    # Business logic services
│   │   ├── AdditionalInfoService.ts
│   │   ├── apiService.ts
│   │   ├── authService.ts
│   │   ├── CarService.ts
│   │   ├── NotificationService.ts
│   │   ├── realAuthService.ts
│   │   ├── ReminderService.ts
│   │   ├── storageService.ts
│   │   ├── VehiclePhotoStorageService.ts
│   │   └── WorkshopService.ts
│   ├── types/                       # TypeScript type definitions
│   │   ├── index.ts
│   │   └── navigation.ts
│   └── utils/                       # Utility functions
```

## 🛠️ Technology Stack

### Core Technologies
- **React Native**: 0.79.5
- **Expo**: ~53.0.20
- **TypeScript**: ~5.8.3
- **React**: 19.0.0

### Navigation
- **@react-navigation/native**: ^7.1.16
- **@react-navigation/stack**: ^7.4.4
- **@react-navigation/bottom-tabs**: ^7.4.4

### State Management
- **React Context API**: For global state
- **AsyncStorage**: For local data persistence
- **React Hooks**: For local component state

### UI/UX
- **@expo/vector-icons**: ^14.1.0
- **react-native-vector-icons**: ^10.3.0
- **expo-status-bar**: ~2.2.3
- **react-native-calendars**: ^1.1300.0
- **react-native-webview**: ^13.15.0

### Data & Storage
- **@react-native-async-storage/async-storage**: ^2.2.0
- **axios**: ^1.11.0

### Media & Camera
- **expo-camera**: ^16.1.11
- **expo-image-picker**: ^16.1.4

### Network & Connectivity
- **@react-native-community/netinfo**: ^11.4.1

## 📝 Development Guidelines

### Code Style Requirements

#### 1. **ENGLISH-ONLY POLICY** (CRITICAL)
- All code, comments, and documentation must be in English
- Variable names, function names, and UI text must be in English
- No Spanish, Portuguese, or other languages in code

#### 2. Conditional Rendering
- Use ternary operators instead of `&&` for conditional rendering
- ✅ **Correct**: `{condition ? <Component /> : null}`
- ❌ **Incorrect**: `{condition && <Component />}`

#### 3. TypeScript Standards
- Enable strict TypeScript mode
- Define interfaces before implementations
- Avoid `any` type usage
- Use generic types for reusable components

#### 4. Naming Conventions
- **Components**: PascalCase (e.g., `CarCard`)
- **Files**: PascalCase for components, camelCase for utilities
- **Functions**: camelCase (e.g., `handleCarPress`)
- **Constants**: UPPER_SNAKE_CASE (e.g., `CARS_STORAGE_KEY`)

#### 5. Component Structure
```typescript
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface ComponentProps {
  // Define props interface
}

const Component: React.FC<ComponentProps> = ({ prop1, prop2 }) => {
  // Component logic here
  
  return (
    <View style={styles.container}>
      {/* Component JSX */}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    // Styles here
  },
});

export default Component;
```

#### 6. Error Handling
- Wrap all async operations in try-catch blocks
- Provide clear error messages to users
- Log errors for debugging
- Use error boundaries for components

### Design System & Styling

#### Color Palette
```typescript
// Primary Colors
primary: '#636f78',        // TopBar background
primaryDark: '#4a545c',    // TopBar border
white: '#fff',             // Text on dark backgrounds
black: '#1a1a1a',          // Primary text

// Secondary Colors
gray: '#666',              // Secondary text
lightGray: '#999',         // Tertiary text
veryLightGray: '#f8f9fa', // Background
borderGray: '#ddd',        // Borders
errorRed: '#ff3b30',       // Error states
successGreen: '#34C759',   // Success states
warningOrange: '#FF9500',  // Warning states
infoBlue: '#007AFF',       // Info states

// Status Colors
availableGreen: '#34C759', // Available status
repairOrange: '#FF9500',   // Repair status
```

#### Typography Scale
```typescript
// Font Sizes
titleLarge: 28,            // Welcome titles
titleMedium: 20,           // Section titles
titleSmall: 18,            // TopBar titles
bodyLarge: 16,             // Body text, labels
bodyMedium: 14,            // Secondary text
bodySmall: 12,             // Captions, metadata
bodyTiny: 10,              // Badges, small text

// Font Weights
light: '300',
normal: '400',
medium: '500',
semibold: '600',
bold: '700',
```

#### Spacing System
```typescript
// Padding/Margin Scale
xs: 4,    // Small gaps
sm: 8,    // Component padding
md: 12,   // Section spacing
lg: 16,   // Card padding
xl: 20,   // Screen padding
xxl: 32,  // Section margins
xxxl: 60, // Large spacing
```

#### Component Patterns

##### 1. Screen Layout Pattern
```typescript
const ScreenComponent: React.FC<ScreenProps> = ({ navigation }) => {
  // State management
  const [data, setData] = useState<DataType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Event handlers
  const handleAction = () => {
    // Action logic
  };

  // Data loading
  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await Service.getData();
      setData(result);
    } catch (error) {
      setError('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      {/* Error Messages */}
      {error ? (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError(null)}
        />
      ) : null}

      <TopBar userName={user?.name || 'User'} onAvatarPress={toggleMenu}>
        <UserMenu isVisible={isMenuVisible} menuItems={menuItems} />
      </TopBar>

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Screen content */}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
});
```

##### 2. Card Component Pattern
```typescript
const CardComponent: React.FC<CardProps> = ({ data, onPress, onDelete }) => {
  return (
    <TouchableOpacity 
      style={styles.card} 
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View style={styles.content}>
        {/* Card content */}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden',
  },
  content: {
    padding: 16,
  },
});
```

##### 3. Form Field Pattern
```typescript
const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  isOptional = false,
  autoCapitalize = 'words',
  keyboardType = 'default',
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.labelContainer}>
        <Text style={styles.label}>{label}</Text>
        {isOptional ? (
          <Text style={styles.optionalText}>(Optional)</Text>
        ) : null}
      </View>
      <TextInput
        style={[styles.input, error ? styles.inputError : null]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        autoCapitalize={autoCapitalize}
        keyboardType={keyboardType}
        placeholderTextColor="#999"
      />
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  optionalText: {
    fontSize: 12,
    color: '#666',
    marginLeft: 8,
    fontStyle: 'italic',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#fff',
    color: '#1a1a1a',
  },
  inputError: {
    borderColor: '#ff3b30',
  },
  errorText: {
    color: '#ff3b30',
    fontSize: 12,
    marginTop: 4,
  },
});
```

##### 4. Modal Pattern
```typescript
const ModalComponent: React.FC<ModalProps> = ({
  isVisible,
  onClose,
  children,
}) => {
  return (
    <Modal
      visible={isVisible}
      transparent={true}
      animationType="fade"
      onRequestClose={onClose}
    >
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback onPress={() => {}}>
            <View style={styles.modalContent}>
              {children}
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    maxHeight: '80%',
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.25,
    shadowRadius: 20,
    elevation: 10,
  },
});
```

##### 5. Loading State Pattern
```typescript
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ size = 'medium' }) => {
  return (
    <View style={styles.container}>
      <ActivityIndicator size={size === 'large' ? 'large' : 'small'} color="#007AFF" />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 20,
  },
});
```

##### 6. Empty State Pattern
```typescript
const EmptyState: React.FC<EmptyStateProps> = ({ 
  icon, 
  title, 
  subtitle 
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.icon}>{icon}</Text>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  icon: {
    fontSize: 64,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
});
```

## 🧩 Core Components

### Authentication System
- **AuthContext**: Manages user authentication state
- **AuthService Interface**: Abstract authentication operations
- **MockAuthService**: For development/testing
- **RealAuthService**: For production authentication
- **AsyncStorageService**: Persists authentication tokens

### Navigation Architecture
- **RootNavigator**: Handles authentication flow
- **AuthNavigator**: Login/registration screens
- **MainNavigator**: Main application screens
- **Type-safe navigation**: Using TypeScript interfaces

### Service Layer
- **CarService**: Manages vehicle data operations
- **NotificationService**: Handles notifications and reminders
- **ReminderService**: Manages maintenance reminders
- **AdditionalInfoService**: Handles extended vehicle information
- **WorkshopService**: Manages workshop search and filtering

### UI Components
- **TopBar**: Consistent header across screens
- **CarCard**: Vehicle information display
- **FloatingActionButton**: Quick action buttons with badge support
- **LoadingSpinner**: Loading states
- **ErrorMessage**: Error handling display
- **NotificationModal**: Notification management
- **LeafletMap**: Interactive map component
- **CarSelector**: Enhanced car selection component

## 📊 Data Types & Interfaces

### Core Data Types

#### User Interface
```typescript
interface User {
  id: string;
  email: string;
  name: string;
}
```

#### Car Interface
```typescript
interface Car {
  guid: string;
  brand: string;
  model: string;
  year: number;
  mileage: number;
  alias?: string;
  lastupdate?: string; // Optional - only set when there's actual service
  licensePlate: string;
  photo?: string; // Base64 or URI of the car photo
  status?: 'available' | 'repair'; // Car status
  nextAppointment?: string; // ISO date string for next appointment
}
```

#### Notification Interface
```typescript
interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'reminder' | 'service' | 'warning' | 'info';
  carId?: string;
  carName?: string;
  date: string;
  isRead: boolean;
}
```

#### Workshop Interfaces
```typescript
interface WorkshopServiceType {
  id: string;
  name: string;
  description?: string;
  category: 'maintenance' | 'repair' | 'diagnostic' | 'inspection' | 'other';
}

interface WorkshopSearchResult {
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

interface WorkshopServices {
  towService: boolean;
  mercadoPago: boolean;
  bankCards: boolean;
  invoiceA: boolean;
}

interface WorkshopDetail {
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

interface DayAvailability {
  date: string;
  available: boolean;
  timeSlots: TimeSlot[];
}

interface TimeSlot {
  hour: string;
  available: boolean;
}
```

#### Form Data Interfaces
```typescript
interface AddCarFormData {
  brand: string;
  model: string;
  alias?: string;
  licensePlate: string;
  photo?: string;
}

interface FindWorkshopFormData {
  selectedCarId?: string;
  brand: string;
  model: string;
  serviceType: string;
}

interface AppointmentBooking {
  workshopId: string;
  date: string;
  time: string;
  serviceType: string;
  carBrand: string;
  carModel: string;
}
```

#### Component Props Interfaces
```typescript
interface TopBarProps {
  userName: string;
  onAvatarPress: () => void;
  children?: React.ReactNode;
  showBackButton?: boolean;
  onBackPress?: () => void;
  title?: string;
}

interface FloatingActionButtonProps {
  icon: string;
  onPress: () => void;
  size?: 'small' | 'large';
  color?: string;
  backgroundColor?: string;
  badge?: number;
}

interface FormFieldProps {
  label: string;
  value: string | undefined;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string;
  isOptional?: boolean;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
}
```

### Service Patterns

#### Base Service Interface
```typescript
interface BaseService<T> {
  create(data: T): Promise<T>;
  read(id: string): Promise<T | null>;
  update(id: string, data: Partial<T>): Promise<T | null>;
  delete(id: string): Promise<boolean>;
  getAll(): Promise<T[]>;
  validate(data: T): ValidationResult;
}
```

#### AsyncStorage Keys
```typescript
const STORAGE_KEYS = {
  CARS_DATA: 'cars_data',
  NOTIFICATIONS_DATA: 'notifications_data',
  USER_DATA: 'user_data',
  AUTH_TOKEN: 'auth_token',
} as const;
```

### Navigation Types
```typescript
type MainStackParamList = {
  Dashboard: undefined;
  AddCar: undefined;
  CarDetail: { car: Car };
  EditInfo: { car: Car };
  AdditionalInfo: { car: Car };
  Profile: undefined;
  Reminders: undefined;
  RepairDetail: { repair: RepairHistory };
  Transfer: undefined;
  FindWorkshop: undefined;
  WorkshopResults: { formData: FindWorkshopFormData };
  WorkshopDetail: { workshop: WorkshopSearchResult };
};
```

## 🧭 Navigation Structure

### Authentication Stack
```
AuthNavigator
├── LoginScreen
└── (Future: RegisterScreen)
```

### Main Application Stack
```
MainNavigator
├── DashboardScreen (Home)
├── AddCarScreen
├── CarDetailScreen
├── EditInfoScreen
├── AdditionalInfoScreen
├── ProfileScreen
├── RemindersScreen
├── RepairDetailScreen
├── FindWorkshopScreen
├── WorkshopResultsScreen
├── WorkshopDetailScreen
└── TransferScreen
```

### Navigation Patterns
- **Stack Navigation**: For screen transitions
- **Type-safe navigation**: Using TypeScript
- **Conditional rendering**: Based on authentication state
- **Deep linking**: Support for direct navigation

## 🔧 Service Layer

### Service Architecture
- **Interface-based design**: All services implement interfaces
- **Dependency injection**: Services accept dependencies
- **Error handling**: Consistent error patterns
- **Async operations**: Promise-based API

### Service Responsibilities
- **CarService**: CRUD operations for vehicles
- **AuthService**: Authentication and user management
- **NotificationService**: Notification management
- **StorageService**: Data persistence abstraction
- **WorkshopService**: Manages workshop search and filtering

### Service Implementation Pattern
```typescript
class ExampleService {
  private readonly STORAGE_KEY = 'example_data';

  // Get all items
  async getAllItems(): Promise<Item[]> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting items:', error);
      return [];
    }
  }

  // Get single item
  async getItem(id: string): Promise<Item | null> {
    try {
      const items = await this.getAllItems();
      return items.find(item => item.id === id) || null;
    } catch (error) {
      console.error('Error getting item:', error);
      return null;
    }
  }

  // Create item
  async createItem(item: Omit<Item, 'id'>): Promise<Item> {
    try {
      const items = await this.getAllItems();
      const newItem: Item = {
        id: this.generateGuid(),
        ...item,
        createdAt: new Date().toISOString(),
      };
      
      const updatedItems = [newItem, ...items];
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedItems));
      
      return newItem;
    } catch (error) {
      console.error('Error creating item:', error);
      throw new Error('Failed to create item');
    }
  }

  // Update item
  async updateItem(id: string, updates: Partial<Item>): Promise<Item | null> {
    try {
      const items = await this.getAllItems();
      const index = items.findIndex(item => item.id === id);
      
      if (index === -1) return null;
      
      items[index] = { ...items[index], ...updates };
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
      
      return items[index];
    } catch (error) {
      console.error('Error updating item:', error);
      return null;
    }
  }

  // Delete item
  async deleteItem(id: string): Promise<boolean> {
    try {
      const items = await this.getAllItems();
      const filteredItems = items.filter(item => item.id !== id);
      
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(filteredItems));
      return true;
    } catch (error) {
      console.error('Error deleting item:', error);
      return false;
    }
  }

  // Validation
  validateItem(item: Item): ValidationResult {
    const errors: string[] = [];
    
    if (!item.name) errors.push('Name is required');
    if (!item.description) errors.push('Description is required');
    
    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  // Generate GUID
  private generateGuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}
```

### State Management Patterns

#### Context Pattern
```typescript
interface AppContextType {
  user: User | null;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      setError(null);
      const userData = await AuthService.login(email, password);
      setUser(userData);
    } catch (error) {
      setError('Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    AuthService.logout();
  };

  const clearError = () => setError(null);

  return (
    <AppContext.Provider value={{
      user,
      isLoading,
      error,
      login,
      logout,
      clearError,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
};
```

#### Custom Hook Pattern
```typescript
export const useData = <T>(service: BaseService<T>) => {
  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await service.getAll();
      setData(result);
    } catch (error) {
      setError('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const addItem = async (item: Omit<T, 'id'>) => {
    try {
      const newItem = await service.create(item);
      setData(prev => [newItem, ...prev]);
      return newItem;
    } catch (error) {
      setError('Failed to add item');
      throw error;
    }
  };

  const updateItem = async (id: string, updates: Partial<T>) => {
    try {
      const updatedItem = await service.update(id, updates);
      if (updatedItem) {
        setData(prev => prev.map(item => 
          (item as any).id === id ? updatedItem : item
        ));
      }
      return updatedItem;
    } catch (error) {
      setError('Failed to update item');
      throw error;
    }
  };

  const deleteItem = async (id: string) => {
    try {
      const success = await service.delete(id);
      if (success) {
        setData(prev => prev.filter(item => (item as any).id !== id));
      }
      return success;
    } catch (error) {
      setError('Failed to delete item');
      throw error;
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return {
    data,
    isLoading,
    error,
    loadData,
    addItem,
    updateItem,
    deleteItem,
  };
};
```

### Error Handling Pattern
```typescript
interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

const handleAsyncOperation = async (
  operation: () => Promise<any>,
  errorMessage: string
) => {
  try {
    return await operation();
  } catch (error) {
    console.error(errorMessage, error);
    throw new Error(errorMessage);
  }
};

const showErrorAlert = (title: string, message: string) => {
  Alert.alert(title, message, [{ text: 'OK' }]);
};
```

## 📊 Data Flow

### Authentication Flow
1. App starts → AuthContext initializes
2. Check for existing auth token → AsyncStorage
3. If token exists → Validate with server
4. If valid → Set user state → Navigate to Main
5. If invalid → Clear token → Navigate to Auth

### Car Management Flow
1. User submits car details → CarService.addCar()
2. Validate data → CarService.validateCarData()
3. Send authenticated `POST /api/v1/vehicles` request
4. Cache the API response in AsyncStorage under `cars_data`
5. Update UI state → DashboardScreen
6. Display in CarCard components

Vehicle photos are stored only in the app's private device storage. `VehiclePhotoStorageService` copies selected photos into the app document directory and stores only the local file URI in AsyncStorage, keyed by the signed-in user ID and vehicle ID. Photo files are not sent to the API or stored in the backend database. Dashboard and vehicle details resolve photos from this local mapping; replacing or removing a photo updates the local file and reference.

When a vehicle is deleted, the app first sends authenticated `DELETE /api/v1/vehicles/{id}` and then removes its local photo. Photos are device-specific: they do not synchronize to another device or transfer to another account with the vehicle. Uninstalling the app may remove its private photo files. Existing photos already stored by older app versions on the server are not automatically deleted.

### Notification Flow
1. Service creates notification → NotificationService
2. Store in AsyncStorage → NotificationService
3. Update badge count → FloatingActionButton
4. Display in modal → NotificationModal
5. Mark as read → Update state

### Workshop Search Flow
1. User selects car/service → FindWorkshopScreen
2. Search workshops → WorkshopService.searchWorkshops()
3. Display results → WorkshopResultsScreen
4. Show map and list → LeafletMap component
5. Select workshop → WorkshopDetailScreen

## 🎨 UI/UX Guidelines

### Design System
- **Color Palette**: Consistent color scheme
- **Typography**: Standardized font sizes and weights
- **Spacing**: Consistent padding and margins
- **Components**: Reusable UI components

### Component Guidelines
- **Props Interface**: All components have typed props
- **Default Props**: Sensible defaults for optional props
- **Error Boundaries**: Graceful error handling
- **Loading States**: Consistent loading indicators

### Accessibility
- **Screen Reader Support**: Proper accessibility labels
- **Touch Targets**: Minimum 44px touch targets
- **Color Contrast**: WCAG compliant contrast ratios
- **Keyboard Navigation**: Support for keyboard input

## 🧪 Testing Strategy

### Testing Levels
- **Unit Tests**: Individual component and service testing
- **Integration Tests**: Service interaction testing
- **E2E Tests**: Full user flow testing
- **Manual Testing**: User acceptance testing

### Testing Tools
- **Jest**: Unit and integration testing
- **React Native Testing Library**: Component testing
- **Expo Testing**: Expo-specific testing utilities

### Test Coverage
- **Components**: All reusable components tested
- **Services**: All business logic tested
- **Hooks**: Custom hooks tested
- **Navigation**: Navigation flows tested

## ⚡ Performance Considerations

### Optimization Strategies
- **Memoization**: React.memo for expensive components
- **Lazy Loading**: Code splitting for large components
- **Image Optimization**: Compressed images and lazy loading
- **List Optimization**: Virtualized lists for large datasets

### Memory Management
- **Event Listeners**: Proper cleanup in useEffect
- **Async Operations**: Cancel pending requests
- **Image Caching**: Efficient image storage
- **Storage Cleanup**: Regular AsyncStorage cleanup

### Bundle Size
- **Tree Shaking**: Remove unused code
- **Dynamic Imports**: Load components on demand
- **Asset Optimization**: Compress images and assets
- **Dependency Analysis**: Regular dependency audits

## 🔒 Security Guidelines

### Data Protection
- **Sensitive Data**: Never store sensitive data in AsyncStorage
- **API Security**: Use HTTPS for all API calls
- **Token Management**: Secure token storage and rotation
- **Input Validation**: Validate all user inputs

### Authentication Security
- **Password Requirements**: Strong password policies
- **Session Management**: Proper session handling
- **Token Expiration**: Automatic token refresh
- **Logout Security**: Proper session cleanup

### Privacy Compliance
- **Data Minimization**: Collect only necessary data
- **User Consent**: Clear privacy policies
- **Data Retention**: Automatic data cleanup
- **GDPR Compliance**: European privacy standards

## 🚀 Deployment Guidelines

### Build Process
- **Environment Configuration**: Separate dev/prod configs
- **Asset Optimization**: Compress and optimize assets
- **Bundle Analysis**: Monitor bundle size
- **Version Management**: Semantic versioning

### Release Strategy
- **Staging Environment**: Test before production
- **Rollback Plan**: Quick rollback procedures
- **Feature Flags**: Gradual feature rollout
- **Monitoring**: Production monitoring setup

### App Store Guidelines
- **Metadata**: Complete app store metadata
- **Screenshots**: High-quality app screenshots
- **Privacy Policy**: Required privacy documentation
- **App Review**: Follow platform guidelines

## 🤝 Contributing

### Development Workflow

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Follow Code Standards**
   - Write all code in English
   - Use TypeScript strictly
   - Follow SOLID principles
   - Implement proper error handling

3. **Test Your Changes**
   ```bash
   npx tsc --noEmit
   # Run tests if available
   ```

4. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "feat: add new feature description"
   ```

5. **Push and Create Pull Request**
   ```bash
   git push origin feature/your-feature-name
   ```

### Code Review Checklist

- [ ] Follows SOLID principles
- [ ] Implements DRY principle
- [ ] **All code written in English**
- [ ] Includes proper TypeScript types
- [ ] Has appropriate error handling
- [ ] Includes loading states
- [ ] Follows naming conventions
- [ ] Uses ternary operators for conditional rendering
- [ ] Includes proper documentation
- [ ] Passes all tests
- [ ] Maintains performance standards

## 📋 Decision-Making Framework

### When Adding New Features
1. **Assess Impact**: How does it affect existing architecture?
2. **Follow Patterns**: Use existing patterns and conventions
3. **Consider Performance**: Will it impact app performance?
4. **Plan Testing**: How will it be tested?
5. **Document Changes**: Update this documentation
6. **Ensure English-Only**: All code and text must be in English

### When Refactoring Code
1. **Maintain SOLID Principles**: Ensure refactoring follows SOLID
2. **Preserve Functionality**: Don't break existing features
3. **Update Tests**: Ensure all tests pass
4. **Document Changes**: Update relevant documentation
5. **Maintain English-Only**: Keep all code in English

### When Choosing Technologies
1. **Expo Compatibility**: Must work with Expo SDK 53
2. **Community Support**: Prefer well-maintained libraries
3. **Performance Impact**: Consider bundle size and runtime performance
4. **TypeScript Support**: Prefer TypeScript-first libraries

## 🆕 Creating New Screens

### Step-by-Step Process

#### 1. **Define Navigation Type**
```typescript
// In src/types/navigation.ts
type MainStackParamList = {
  // ... existing routes
  NewScreen: { param1: string; param2?: number };
};
```

#### 2. **Create Screen Component**
```typescript
// src/screens/NewScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { MainStackNavigationProp } from '../types/navigation';
import { useAuth } from '../context/AuthContext';
import TopBar from '../components/TopBar';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';
import FormField from '../components/FormField';
import ActionButton from '../components/ActionButton';

interface NewScreenProps {
  navigation: MainStackNavigationProp;
  route: RouteProp<MainStackParamList, 'NewScreen'>;
}

const NewScreen: React.FC<NewScreenProps> = ({ navigation, route }) => {
  // State management
  const [formData, setFormData] = useState({
    field1: '',
    field2: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Event handlers
  const handleFieldChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Validation
      if (!formData.field1) {
        setError('Field 1 is required');
        return;
      }

      // API call or service operation
      await SomeService.createItem(formData);
      
      // Success handling
      Alert.alert('Success', 'Item created successfully', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      setError('Failed to create item');
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Error Messages */}
      {error ? (
        <ErrorMessage 
          message={error} 
          onDismiss={() => setError(null)}
        />
      ) : null}

      <TopBar 
        userName={user?.name || 'User'} 
        onAvatarPress={() => {}}
        showBackButton={true}
        onBackPress={handleBackPress}
        title="New Screen"
      />

      <ScrollView 
        style={styles.scrollView} 
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Welcome Section */}
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeTitle}>Create New Item</Text>
            <Text style={styles.welcomeSubtitle}>
              Fill in the details below to create a new item
            </Text>
          </View>

          {/* Form Section */}
          <View style={styles.formSection}>
            <FormField
              label="Field 1"
              value={formData.field1}
              onChangeText={(value) => handleFieldChange('field1', value)}
              placeholder="Enter field 1"
              error={error && !formData.field1 ? 'This field is required' : undefined}
            />

            <FormField
              label="Field 2"
              value={formData.field2}
              onChangeText={(value) => handleFieldChange('field2', value)}
              placeholder="Enter field 2 (optional)"
              isOptional={true}
            />
          </View>

          {/* Action Buttons */}
          <View style={styles.buttonSection}>
            <ActionButton
              title="Create Item"
              onPress={handleSubmit}
              disabled={isLoading}
            />
          </View>

          {/* Loading State */}
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <LoadingSpinner />
              <Text style={styles.loadingText}>Creating item...</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
  },
  welcomeSection: {
    marginBottom: 32,
  },
  welcomeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1a1a1a',
    marginBottom: 8,
  },
  welcomeSubtitle: {
    fontSize: 16,
    color: '#666',
    lineHeight: 22,
  },
  formSection: {
    marginBottom: 32,
  },
  buttonSection: {
    marginTop: 16,
  },
  loadingContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666',
  },
});

export default NewScreen;
```

#### 3. **Add to Navigation**
```typescript
// In src/navigation/MainNavigator.tsx
import NewScreen from '../screens/NewScreen';

const MainStack = createStackNavigator<MainStackParamList>();

const MainNavigator = () => {
  return (
    <MainStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      {/* ... existing screens */}
      <MainStack.Screen name="NewScreen" component={NewScreen} />
    </MainStack.Navigator>
  );
};
```

#### 4. **Create Service (if needed)**
```typescript
// src/services/NewService.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

interface NewItem {
  id: string;
  field1: string;
  field2?: string;
  createdAt: string;
}

class NewService {
  private readonly STORAGE_KEY = 'new_items_data';

  async getAllItems(): Promise<NewItem[]> {
    try {
      const data = await AsyncStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error('Error getting items:', error);
      return [];
    }
  }

  async createItem(item: Omit<NewItem, 'id' | 'createdAt'>): Promise<NewItem> {
    try {
      const items = await this.getAllItems();
      const newItem: NewItem = {
        id: this.generateGuid(),
        ...item,
        createdAt: new Date().toISOString(),
      };
      
      const updatedItems = [newItem, ...items];
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(updatedItems));
      
      return newItem;
    } catch (error) {
      console.error('Error creating item:', error);
      throw new Error('Failed to create item');
    }
  }

  private generateGuid(): string {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }
}

export default new NewService();
```

#### 5. **Add Types (if needed)**
```typescript
// In src/types/index.ts
export interface NewItem {
  id: string;
  field1: string;
  field2?: string;
  createdAt: string;
}

export interface NewFormData {
  field1: string;
  field2?: string;
}
```

### Screen Template Checklist

- [ ] **Navigation**: Added to MainStackParamList
- [ ] **Props Interface**: Defined screen props
- [ ] **State Management**: useState for form data and loading
- [ ] **Error Handling**: try-catch blocks and error state
- [ ] **Loading States**: LoadingSpinner component
- [ ] **Form Validation**: Client-side validation
- [ ] **User Feedback**: Alert messages for success/error
- [ ] **Styling**: Consistent with design system
- [ ] **English Text**: All text in English
- [ ] **Ternary Operators**: No `&&` conditional rendering
- [ ] **TypeScript**: Proper type definitions
- [ ] **Service Layer**: Business logic in services
- [ ] **Navigation**: Proper back button handling

## 📞 Support

For questions or issues:
- Create an issue in the repository
- Contact the development team
- Check the documentation first

---

**Last Updated**: December 2024  
**Version**: 1.0.0  
**Maintainer**: Development Team

This documentation should be updated whenever significant architectural changes are made to the application. 