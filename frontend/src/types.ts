// User roles
export type UserRole = 'USER' | 'BUSINESS';

// Booking status
export type BookingStatus = 
  | 'PENDING' 
  | 'ACCEPTED' 
  | 'REJECTED' 
  | 'CANCELLED_BY_CUSTOMER' 
  | 'CANCELLED_BY_BUSINESS'
  | 'COMPLETED';

// Business categories
export type BusinessCategory = 
  | 'CONSTRUCTION' 
  | 'BARBER' 
  | 'RESTAURANT' 
  | 'CONSULTING'
  | 'HEALTHCARE'
  | 'FITNESS'
  | 'BEAUTY'
  | 'AUTOMOTIVE'
  | 'HOME_SERVICES'
  | 'OTHER';

// Day of week
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

// User
export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: Date;
}

// Business Profile
export interface BusinessProfile {
  id: string;
  ownerUserId: string;
  businessName: string;
  category: BusinessCategory;
  description: string;
  location: {
    address: string;
    city: string;
    state: string;
    zipCode: string;
    lat?: number;
    lng?: number;
  };
  phone: string;
  services: string[];
  isVerified: boolean;
  rating?: number;
  reviewCount?: number;
  priceRange?: '$' | '$$' | '$$$' | '$$$$';
}

// Availability Rule
export interface AvailabilityRule {
  id: string;
  businessId: string;
  dayOfWeek: DayOfWeek;
  startTime: string; // HH:MM format
  endTime: string; // HH:MM format
  slotDurationMinutes: number;
  bufferMinutes: number;
}

// Availability Exception (blocked time)
export interface AvailabilityException {
  id: string;
  businessId: string;
  startDateTime: Date;
  endDateTime: Date;
  reason: string;
}

// Booking
export interface Booking {
  id: string;
  businessId: string;
  customerUserId: string;
  startDateTime: Date;
  endDateTime: Date;
  locationText?: string;
  notes?: string;
  serviceType?: string;
  status: BookingStatus;
  createdAt: Date;
  decidedAt?: Date;
  decidedByUserId?: string;
}

// Extended types with joined data for UI
export interface BookingWithDetails extends Booking {
  business: BusinessProfile;
  customer: User;
}

export interface TimeSlot {
  startTime: Date;
  endTime: Date;
  available: boolean;
}
