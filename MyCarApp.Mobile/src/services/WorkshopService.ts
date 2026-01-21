import { WorkshopSearchResult, FindWorkshopFormData, WorkshopDetail, DayAvailability, TimeSlot } from '../types';

class WorkshopService {
  private readonly MOCK_WORKSHOPS: WorkshopSearchResult[] = [
    {
      id: '1',
      name: 'Central Auto Repair',
      address: '123 Main St, Downtown',
      phone: '+1 (555) 123-4567',
      rating: 4.5,
      distance: 2.3,
      services: ['oil-change', 'brake-service', 'engine-diagnostic'],
      isOpen: true,
      estimatedWaitTime: '2-3 hours',
      latitude: -34.6037,
      longitude: -58.3816,
    },
    {
      id: '2',
      name: 'Express Auto Service',
      address: '456 Oak Ave, Midtown',
      phone: '+1 (555) 234-5678',
      rating: 4.2,
      distance: 1.8,
      services: ['oil-change', 'brake-service', 'suspension-repair'],
      isOpen: true,
      estimatedWaitTime: '1-2 hours',
      latitude: -34.6087,
      longitude: -58.3786,
    },
    {
      id: '3',
      name: 'North Auto Shop',
      address: '789 Pine Rd, Uptown',
      phone: '+1 (555) 345-6789',
      rating: 4.8,
      distance: 3.1,
      services: ['engine-repair', 'electrical-repair', 'ac-repair'],
      isOpen: false,
      estimatedWaitTime: '3-4 hours',
      latitude: -34.5987,
      longitude: -58.3866,
    },
    {
      id: '4',
      name: 'Quick Fix Garage',
      address: '321 Elm St, Westside',
      phone: '+1 (555) 456-7890',
      rating: 4.0,
      distance: 2.7,
      services: ['computer-diagnostic', 'engine-diagnostic', 'oil-change'],
      isOpen: true,
      estimatedWaitTime: '1-1.5 hours',
      latitude: -34.6137,
      longitude: -58.3766,
    },
    {
      id: '5',
      name: 'Specialized Auto Works',
      address: '654 Maple Dr, Eastside',
      phone: '+1 (555) 567-8901',
      rating: 4.6,
      distance: 4.2,
      services: ['engine-repair', 'transmission-repair', 'electrical-diagnostic'],
      isOpen: true,
      estimatedWaitTime: '4-6 hours',
      latitude: -34.5937,
      longitude: -58.3916,
    },
  ];

  async searchWorkshops(formData: FindWorkshopFormData): Promise<WorkshopSearchResult[]> {
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Filter workshops based on service type
    return this.MOCK_WORKSHOPS.filter(workshop => {
      if (!formData.serviceType) return true;
      return workshop.services.some(service => 
        service.toLowerCase().includes(formData.serviceType.toLowerCase())
      );
    });
  }

  async getWorkshopById(id: string): Promise<WorkshopSearchResult | null> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.MOCK_WORKSHOPS.find(workshop => workshop.id === id) || null;
  }

  async getWorkshopDetail(id: string): Promise<WorkshopDetail> {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const workshop = this.MOCK_WORKSHOPS.find(w => w.id === id);
    if (!workshop) {
      throw new Error('Workshop not found');
    }

    // Generate mock availability for the next 7 days
    const availability: DayAvailability[] = this.generateMockAvailability();

    return {
      ...workshop,
      workshopServices: {
        towService: Math.random() > 0.5,
        mercadoPago: Math.random() > 0.3,
        bankCards: Math.random() > 0.2,
        invoiceA: Math.random() > 0.4,
      },
      availability,
    };
  }

  private generateMockAvailability(): DayAvailability[] {
    const availability: DayAvailability[] = [];
    const timeSlots = ['9:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00', '18:00'];

    for (let i = 0; i < 60; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      const dateString = date.toISOString().split('T')[0];
      
      // Randomly determine if the day is available
      const isAvailable = Math.random() > 0.3; // 70% chance of being available
      
      // Generate random available time slots
      const availableSlots = timeSlots.filter(() => Math.random() > 0.4); // 60% chance each slot is available
      
      const dayAvailability: DayAvailability = {
        date: dateString,
        available: isAvailable,
        timeSlots: timeSlots.map(hour => ({
          hour,
          available: isAvailable && availableSlots.includes(hour),
        })),
      };
      
      availability.push(dayAvailability);
    }

    return availability;
  }

  async getNearbyWorkshops(latitude: number, longitude: number, radiusKm: number = 10): Promise<WorkshopSearchResult[]> {
    await new Promise(resolve => setTimeout(resolve, 800));
    return this.MOCK_WORKSHOPS.slice(0, 3); // Return first 3 workshops as nearby
  }

  async getWorkshopsByService(serviceType: string): Promise<WorkshopSearchResult[]> {
    await new Promise(resolve => setTimeout(resolve, 600));
    return this.MOCK_WORKSHOPS.filter(workshop => 
      workshop.services.some(service => 
        service.toLowerCase().includes(serviceType.toLowerCase())
      )
    );
  }

  validateSearchForm(formData: FindWorkshopFormData): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Check if either a car is selected OR brand and model are provided
    if (!formData.selectedCarId && (!formData.brand || !formData.model)) {
      errors.push('Please select a car or enter brand and model');
    }

    if (!formData.serviceType) {
      errors.push('Service type is required');
    }

    return {
      isValid: errors.length === 0,
      errors,
    };
  }

  async getWorkshopContact(workshopId: string): Promise<{ phone: string; email?: string; website?: string } | null> {
    await new Promise(resolve => setTimeout(resolve, 300));
    const workshop = this.MOCK_WORKSHOPS.find(w => w.id === workshopId);
    
    if (!workshop) return null;
    
    return {
      phone: workshop.phone,
      email: `${workshop.name.toLowerCase().replace(/\s+/g, '')}@example.com`,
      website: `https://www.${workshop.name.toLowerCase().replace(/\s+/g, '')}.com`,
    };
  }
}

export default new WorkshopService(); 