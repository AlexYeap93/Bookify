import React, { createContext, useContext, useState, ReactNode } from 'react';
import { 
  BusinessProfile, 
  Booking, 
  AvailabilityRule, 
  AvailabilityException,
  BookingWithDetails,
  TimeSlot,
  BookingStatus
} from '../types';
import { mockBusinesses, mockBookings, mockAvailabilityRules, mockUsers } from './mock-data';
import { addMinutes, isBefore, isAfter, isEqual, startOfDay, addDays } from 'date-fns';

interface BookingStoreContextType {
  businesses: BusinessProfile[];
  bookings: Booking[];
  availabilityRules: AvailabilityRule[];
  availabilityExceptions: AvailabilityException[];
  getBusinessById: (id: string) => BusinessProfile | undefined;
  getAvailableSlots: (businessId: string, date: Date) => TimeSlot[];
  createBooking: (booking: Omit<Booking, 'id' | 'createdAt' | 'status'>) => Booking;
  acceptBooking: (bookingId: string, userId: string) => boolean;
  rejectBooking: (bookingId: string, userId: string) => boolean;
  cancelBooking: (bookingId: string, userId: string) => boolean;
  getBookingsWithDetails: (userId?: string, businessId?: string) => BookingWithDetails[];
  addBusinessProfile: (profile: Omit<BusinessProfile, 'id'>) => BusinessProfile;
  updateAvailabilityRules: (businessId: string, rules: Omit<AvailabilityRule, 'id' | 'businessId'>[]) => void;
}

const BookingStoreContext = createContext<BookingStoreContextType | undefined>(undefined);

export function BookingStoreProvider({ children }: { children: ReactNode }) {
  const [businesses, setBusinesses] = useState<BusinessProfile[]>(mockBusinesses);
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  const [availabilityRules, setAvailabilityRules] = useState<AvailabilityRule[]>(mockAvailabilityRules);
  const [availabilityExceptions, setAvailabilityExceptions] = useState<AvailabilityException[]>([]);

  const getBusinessById = (id: string) => {
    return businesses.find(b => b.id === id);
  };

  const getAvailableSlots = (businessId: string, date: Date): TimeSlot[] => {
    const dayOfWeek = date.getDay();
    const rules = availabilityRules.filter(
      r => r.businessId === businessId && r.dayOfWeek === dayOfWeek
    );

    if (rules.length === 0) return [];

    const slots: TimeSlot[] = [];
    const dateStart = startOfDay(date);

    rules.forEach(rule => {
      const [startHour, startMinute] = rule.startTime.split(':').map(Number);
      const [endHour, endMinute] = rule.endTime.split(':').map(Number);
      
      let currentSlotStart = new Date(dateStart);
      currentSlotStart.setHours(startHour, startMinute, 0, 0);
      
      const endTime = new Date(dateStart);
      endTime.setHours(endHour, endMinute, 0, 0);

      while (isBefore(currentSlotStart, endTime)) {
        const slotEnd = addMinutes(currentSlotStart, rule.slotDurationMinutes);
        
        if (isAfter(slotEnd, endTime)) break;

        // Check if slot is available (not blocked by accepted booking)
        const isBooked = bookings.some(booking => {
          if (booking.businessId !== businessId) return false;
          if (booking.status !== 'ACCEPTED') return false;
          
          const bookingStart = new Date(booking.startDateTime);
          const bookingEnd = new Date(booking.endDateTime);
          
          // Check for overlap
          return (
            (isBefore(currentSlotStart, bookingEnd) && isAfter(slotEnd, bookingStart)) ||
            isEqual(currentSlotStart, bookingStart)
          );
        });

        slots.push({
          startTime: new Date(currentSlotStart),
          endTime: new Date(slotEnd),
          available: !isBooked,
        });

        currentSlotStart = addMinutes(slotEnd, rule.bufferMinutes);
      }
    });

    return slots;
  };

  const createBooking = (bookingData: Omit<Booking, 'id' | 'createdAt' | 'status'>): Booking => {
    const newBooking: Booking = {
      ...bookingData,
      id: `booking-${Date.now()}`,
      status: 'PENDING',
      createdAt: new Date(),
    };
    setBookings(prev => [...prev, newBooking]);
    return newBooking;
  };

  const acceptBooking = (bookingId: string, userId: string): boolean => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return false;

    // Check for double-booking
    const hasConflict = bookings.some(b => {
      if (b.id === bookingId) return false;
      if (b.businessId !== booking.businessId) return false;
      if (b.status !== 'ACCEPTED') return false;

      const existingStart = new Date(b.startDateTime);
      const existingEnd = new Date(b.endDateTime);
      const newStart = new Date(booking.startDateTime);
      const newEnd = new Date(booking.endDateTime);

      return (
        (isBefore(newStart, existingEnd) && isAfter(newEnd, existingStart)) ||
        isEqual(newStart, existingStart)
      );
    });

    if (hasConflict) return false;

    setBookings(prev => prev.map(b => 
      b.id === bookingId 
        ? { ...b, status: 'ACCEPTED' as BookingStatus, decidedAt: new Date(), decidedByUserId: userId }
        : b
    ));
    return true;
  };

  const rejectBooking = (bookingId: string, userId: string): boolean => {
    setBookings(prev => prev.map(b => 
      b.id === bookingId 
        ? { ...b, status: 'REJECTED' as BookingStatus, decidedAt: new Date(), decidedByUserId: userId }
        : b
    ));
    return true;
  };

  const cancelBooking = (bookingId: string, userId: string): boolean => {
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return false;

    const status: BookingStatus = 
      booking.customerUserId === userId 
        ? 'CANCELLED_BY_CUSTOMER' 
        : 'CANCELLED_BY_BUSINESS';

    setBookings(prev => prev.map(b => 
      b.id === bookingId 
        ? { ...b, status, decidedAt: new Date(), decidedByUserId: userId }
        : b
    ));
    return true;
  };

  const getBookingsWithDetails = (userId?: string, businessId?: string): BookingWithDetails[] => {
    let filtered = bookings;

    if (userId) {
      filtered = filtered.filter(b => b.customerUserId === userId);
    }

    if (businessId) {
      filtered = filtered.filter(b => b.businessId === businessId);
    }

    return filtered.map(booking => {
      const business = businesses.find(b => b.id === booking.businessId)!;
      const customer = mockUsers.find(u => u.id === booking.customerUserId)!;
      
      return {
        ...booking,
        business,
        customer,
      };
    });
  };

  const addBusinessProfile = (profileData: Omit<BusinessProfile, 'id'>): BusinessProfile => {
    const newProfile: BusinessProfile = {
      ...profileData,
      id: `biz-${Date.now()}`,
    };
    setBusinesses(prev => [...prev, newProfile]);
    return newProfile;
  };

  const updateAvailabilityRules = (
    businessId: string, 
    newRules: Omit<AvailabilityRule, 'id' | 'businessId'>[]
  ) => {
    // Remove old rules for this business
    const filteredRules = availabilityRules.filter(r => r.businessId !== businessId);
    
    // Add new rules
    const rulesWithIds = newRules.map((rule, index) => ({
      ...rule,
      id: `rule-${businessId}-${Date.now()}-${index}`,
      businessId,
    }));

    setAvailabilityRules([...filteredRules, ...rulesWithIds]);
  };

  return (
    <BookingStoreContext.Provider value={{
      businesses,
      bookings,
      availabilityRules,
      availabilityExceptions,
      getBusinessById,
      getAvailableSlots,
      createBooking,
      acceptBooking,
      rejectBooking,
      cancelBooking,
      getBookingsWithDetails,
      addBusinessProfile,
      updateAvailabilityRules,
    }}>
      {children}
    </BookingStoreContext.Provider>
  );
}

export function useBookingStore() {
  const context = useContext(BookingStoreContext);
  if (!context) {
    throw new Error('useBookingStore must be used within BookingStoreProvider');
  }
  return context;
}
