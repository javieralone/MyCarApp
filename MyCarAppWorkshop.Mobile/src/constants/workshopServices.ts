import { WorkshopServiceType } from '../types';

export const WORKSHOP_SERVICE_TYPES: WorkshopServiceType[] = [
  // Maintenance Services
  {
    id: 'oil-change',
    name: 'Oil Change',
    description: 'Engine oil and filter replacement',
    category: 'maintenance'
  },
  {
    id: 'brake-service',
    name: 'Brake Service',
    description: 'Brake pad replacement and brake system maintenance',
    category: 'maintenance'
  },
  {
    id: 'tire-rotation',
    name: 'Tire Rotation',
    description: 'Tire rotation and balancing',
    category: 'maintenance'
  },
  {
    id: 'air-filter',
    name: 'Air Filter Replacement',
    description: 'Engine and cabin air filter replacement',
    category: 'maintenance'
  },
  {
    id: 'transmission-service',
    name: 'Transmission Service',
    description: 'Transmission fluid change and maintenance',
    category: 'maintenance'
  },
  {
    id: 'coolant-service',
    name: 'Coolant Service',
    description: 'Coolant system flush and refill',
    category: 'maintenance'
  },
  {
    id: 'spark-plugs',
    name: 'Spark Plugs',
    description: 'Spark plug replacement',
    category: 'maintenance'
  },
  {
    id: 'timing-belt',
    name: 'Timing Belt',
    description: 'Timing belt replacement',
    category: 'maintenance'
  },

  // Repair Services
  {
    id: 'engine-repair',
    name: 'Engine Repair',
    description: 'Engine diagnostics and repair',
    category: 'repair'
  },
  {
    id: 'transmission-repair',
    name: 'Transmission Repair',
    description: 'Transmission diagnostics and repair',
    category: 'repair'
  },
  {
    id: 'electrical-repair',
    name: 'Electrical Repair',
    description: 'Electrical system diagnostics and repair',
    category: 'repair'
  },
  {
    id: 'ac-repair',
    name: 'AC Repair',
    description: 'Air conditioning system repair',
    category: 'repair'
  },
  {
    id: 'suspension-repair',
    name: 'Suspension Repair',
    description: 'Suspension and steering repair',
    category: 'repair'
  },
  {
    id: 'exhaust-repair',
    name: 'Exhaust Repair',
    description: 'Exhaust system repair and replacement',
    category: 'repair'
  },

  // Diagnostic Services
  {
    id: 'engine-diagnostic',
    name: 'Engine Diagnostic',
    description: 'Engine performance and emission diagnostics',
    category: 'diagnostic'
  },
  {
    id: 'computer-diagnostic',
    name: 'Computer Diagnostic',
    description: 'On-board computer system diagnostics',
    category: 'diagnostic'
  },
  {
    id: 'electrical-diagnostic',
    name: 'Electrical Diagnostic',
    description: 'Electrical system diagnostics',
    category: 'diagnostic'
  },

  // Inspection Services
  {
    id: 'safety-inspection',
    name: 'Safety Inspection',
    description: 'Comprehensive safety inspection',
    category: 'inspection'
  },
  {
    id: 'emissions-inspection',
    name: 'Emissions Inspection',
    description: 'Emissions testing and certification',
    category: 'inspection'
  },
  {
    id: 'pre-purchase-inspection',
    name: 'Pre-Purchase Inspection',
    description: 'Comprehensive vehicle inspection before purchase',
    category: 'inspection'
  },

  // Other Services
  {
    id: 'towing',
    name: 'Towing Service',
    description: 'Emergency towing and roadside assistance',
    category: 'other'
  },
  {
    id: 'battery-service',
    name: 'Battery Service',
    description: 'Battery testing, charging, and replacement',
    category: 'other'
  },
  {
    id: 'glass-repair',
    name: 'Glass Repair',
    description: 'Windshield and glass repair',
    category: 'other'
  },
  {
    id: 'detailing',
    name: 'Detailing',
    description: 'Interior and exterior detailing',
    category: 'other'
  }
];

export const getServiceTypesByCategory = (category: WorkshopServiceType['category']): WorkshopServiceType[] => {
  return WORKSHOP_SERVICE_TYPES.filter(service => service.category === category);
};

export const getAllServiceTypes = (): WorkshopServiceType[] => {
  return WORKSHOP_SERVICE_TYPES;
};

export const getServiceTypeById = (id: string): WorkshopServiceType | undefined => {
  return WORKSHOP_SERVICE_TYPES.find(service => service.id === id);
};

export const getServiceCategories = (): { id: string; name: string }[] => {
  const categories = [
    { id: 'maintenance', name: 'Maintenance' },
    { id: 'repair', name: 'Repair' },
    { id: 'diagnostic', name: 'Diagnostic' },
    { id: 'inspection', name: 'Inspection' },
    { id: 'other', name: 'Other Services' }
  ];
  return categories;
}; 