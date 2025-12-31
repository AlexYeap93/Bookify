import { User, BusinessProfile, Booking, AvailabilityRule } from '../types';

// Mock users
export const mockUsers: User[] = [
  {
    id: 'user-1',
    name: 'John Customer',
    email: 'john@example.com',
    role: 'USER',
    createdAt: new Date('2025-01-01'),
  },
  {
    id: 'user-2',
    name: 'Sarah Johnson',
    email: 'sarah@example.com',
    role: 'BUSINESS',
    createdAt: new Date('2025-01-05'),
  },
  {
    id: 'user-3',
    name: 'Mike Builder',
    email: 'mike@example.com',
    role: 'BUSINESS',
    createdAt: new Date('2025-01-10'),
  },
  {
    id: 'user-4',
    name: 'Emma Styles',
    email: 'emma@example.com',
    role: 'BUSINESS',
    createdAt: new Date('2025-01-15'),
  },
];

// Mock business profiles
export const mockBusinesses: BusinessProfile[] = [
  {
    id: 'biz-1',
    ownerUserId: 'user-2',
    businessName: 'Elite Construction Services',
    category: 'CONSTRUCTION',
    description: 'Professional construction and renovation services. Free estimates for all projects.',
    location: {
      address: '123 Builder Ave',
      city: 'Austin',
      state: 'TX',
      zipCode: '78701',
    },
    phone: '(512) 555-0100',
    services: ['Site Visits', 'Job Estimates', 'Consultations', 'Project Planning'],
    isVerified: true,
    rating: 4.8,
    reviewCount: 127,
    priceRange: '$$$',
  },
  {
    id: 'biz-2',
    ownerUserId: 'user-3',
    businessName: 'The Cutting Edge Barber',
    category: 'BARBER',
    description: 'Modern barbershop offering precision cuts, beard trims, and grooming services.',
    location: {
      address: '456 Style Street',
      city: 'Austin',
      state: 'TX',
      zipCode: '78702',
    },
    phone: '(512) 555-0200',
    services: ['Haircut', 'Beard Trim', 'Hot Towel Shave', 'Kids Cut'],
    isVerified: true,
    rating: 4.9,
    reviewCount: 342,
    priceRange: '$$',
  },
  {
    id: 'biz-3',
    ownerUserId: 'user-4',
    businessName: 'Bella Vista Restaurant',
    category: 'RESTAURANT',
    description: 'Italian fine dining with reservations recommended. Experience authentic Italian cuisine.',
    location: {
      address: '789 Dining Blvd',
      city: 'Austin',
      state: 'TX',
      zipCode: '78703',
    },
    phone: '(512) 555-0300',
    services: ['Dinner Reservations', 'Private Events', 'Tasting Menu', 'Wine Pairing'],
    isVerified: true,
    rating: 4.7,
    reviewCount: 256,
    priceRange: '$$$$',
  },
];

// Mock availability rules
export const mockAvailabilityRules: AvailabilityRule[] = [
  // Elite Construction - Mon-Fri 8am-5pm, 60min slots
  { id: 'rule-1', businessId: 'biz-1', dayOfWeek: 1, startTime: '08:00', endTime: '17:00', slotDurationMinutes: 60, bufferMinutes: 0 },
  { id: 'rule-2', businessId: 'biz-1', dayOfWeek: 2, startTime: '08:00', endTime: '17:00', slotDurationMinutes: 60, bufferMinutes: 0 },
  { id: 'rule-3', businessId: 'biz-1', dayOfWeek: 3, startTime: '08:00', endTime: '17:00', slotDurationMinutes: 60, bufferMinutes: 0 },
  { id: 'rule-4', businessId: 'biz-1', dayOfWeek: 4, startTime: '08:00', endTime: '17:00', slotDurationMinutes: 60, bufferMinutes: 0 },
  { id: 'rule-5', businessId: 'biz-1', dayOfWeek: 5, startTime: '08:00', endTime: '17:00', slotDurationMinutes: 60, bufferMinutes: 0 },
  
  // Barber - Mon-Sat 9am-7pm, 30min slots
  { id: 'rule-6', businessId: 'biz-2', dayOfWeek: 1, startTime: '09:00', endTime: '19:00', slotDurationMinutes: 30, bufferMinutes: 5 },
  { id: 'rule-7', businessId: 'biz-2', dayOfWeek: 2, startTime: '09:00', endTime: '19:00', slotDurationMinutes: 30, bufferMinutes: 5 },
  { id: 'rule-8', businessId: 'biz-2', dayOfWeek: 3, startTime: '09:00', endTime: '19:00', slotDurationMinutes: 30, bufferMinutes: 5 },
  { id: 'rule-9', businessId: 'biz-2', dayOfWeek: 4, startTime: '09:00', endTime: '19:00', slotDurationMinutes: 30, bufferMinutes: 5 },
  { id: 'rule-10', businessId: 'biz-2', dayOfWeek: 5, startTime: '09:00', endTime: '19:00', slotDurationMinutes: 30, bufferMinutes: 5 },
  { id: 'rule-11', businessId: 'biz-2', dayOfWeek: 6, startTime: '09:00', endTime: '19:00', slotDurationMinutes: 30, bufferMinutes: 5 },
  
  // Restaurant - Tue-Sun 5pm-10pm, 120min slots (dinner reservations)
  { id: 'rule-12', businessId: 'biz-3', dayOfWeek: 2, startTime: '17:00', endTime: '22:00', slotDurationMinutes: 120, bufferMinutes: 0 },
  { id: 'rule-13', businessId: 'biz-3', dayOfWeek: 3, startTime: '17:00', endTime: '22:00', slotDurationMinutes: 120, bufferMinutes: 0 },
  { id: 'rule-14', businessId: 'biz-3', dayOfWeek: 4, startTime: '17:00', endTime: '22:00', slotDurationMinutes: 120, bufferMinutes: 0 },
  { id: 'rule-15', businessId: 'biz-3', dayOfWeek: 5, startTime: '17:00', endTime: '22:00', slotDurationMinutes: 120, bufferMinutes: 0 },
  { id: 'rule-16', businessId: 'biz-3', dayOfWeek: 6, startTime: '17:00', endTime: '22:00', slotDurationMinutes: 120, bufferMinutes: 0 },
  { id: 'rule-17', businessId: 'biz-3', dayOfWeek: 0, startTime: '17:00', endTime: '22:00', slotDurationMinutes: 120, bufferMinutes: 0 },
];

// Mock bookings
export const mockBookings: Booking[] = [
  {
    id: 'booking-1',
    businessId: 'biz-1',
    customerUserId: 'user-1',
    startDateTime: new Date('2026-01-05T10:00:00'),
    endDateTime: new Date('2026-01-05T11:00:00'),
    locationText: '456 Oak Street, Austin, TX',
    notes: 'Need estimate for kitchen remodel',
    serviceType: 'Job Estimates',
    status: 'PENDING',
    createdAt: new Date('2025-12-28'),
  },
  {
    id: 'booking-2',
    businessId: 'biz-2',
    customerUserId: 'user-1',
    startDateTime: new Date('2026-01-03T14:00:00'),
    endDateTime: new Date('2026-01-03T14:30:00'),
    serviceType: 'Haircut',
    status: 'ACCEPTED',
    createdAt: new Date('2025-12-27'),
    decidedAt: new Date('2025-12-27T15:00:00'),
    decidedByUserId: 'user-3',
  },
  {
    id: 'booking-3',
    businessId: 'biz-3',
    customerUserId: 'user-1',
    startDateTime: new Date('2026-01-08T19:00:00'),
    endDateTime: new Date('2026-01-08T21:00:00'),
    serviceType: 'Dinner Reservations',
    notes: 'Table for 4, anniversary dinner',
    status: 'ACCEPTED',
    createdAt: new Date('2025-12-29'),
    decidedAt: new Date('2025-12-29T10:00:00'),
    decidedByUserId: 'user-4',
  },
  {
    id: 'booking-4',
    businessId: 'biz-2',
    customerUserId: 'user-2',
    startDateTime: new Date('2026-01-06T10:00:00'),
    endDateTime: new Date('2026-01-06T10:30:00'),
    serviceType: 'Haircut',
    status: 'ACCEPTED',
    createdAt: new Date('2025-12-30'),
    decidedAt: new Date('2025-12-30T12:00:00'),
    decidedByUserId: 'user-3',
  },
  {
    id: 'booking-5',
    businessId: 'biz-1',
    customerUserId: 'user-4',
    startDateTime: new Date('2026-01-07T09:00:00'),
    endDateTime: new Date('2026-01-07T10:00:00'),
    locationText: '789 Main St, Austin, TX',
    notes: 'Bathroom renovation consultation',
    serviceType: 'Consultations',
    status: 'PENDING',
    createdAt: new Date('2025-12-30'),
  },
];