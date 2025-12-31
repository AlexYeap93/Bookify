import React, { useState } from 'react';
import { useAuth } from '../lib/auth-context';
import { useBookingStore } from '../lib/booking-store';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, startOfWeek, endOfWeek } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { cn } from './ui/utils';

export function BusinessCalendar() {
  const { currentUser } = useAuth();
  const { businesses, getBookingsWithDetails } = useBookingStore();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [viewMode, setViewMode] = useState<'customer' | 'business'>('customer');

  if (!currentUser) {
    return (
      <div className="max-w-7xl mx-auto p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">
              Please log in to view your calendar
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const isBusinessAccount = currentUser.role === 'BUSINESS';
  const myBusiness = businesses.find(b => b.ownerUserId === currentUser.id);

  // Get bookings based on view mode
  let allBookings: any[] = [];
  let acceptedBookings: any[] = [];

  if (viewMode === 'business' && myBusiness) {
    // Business calendar: show bookings FOR their business
    allBookings = getBookingsWithDetails(undefined, myBusiness.id);
    acceptedBookings = allBookings.filter(b => b.status === 'ACCEPTED');
  } else {
    // Customer calendar: show bookings BY this user
    allBookings = getBookingsWithDetails(currentUser.id);
    acceptedBookings = allBookings.filter(b => b.status === 'ACCEPTED');
  }

  // Calendar grid calculation
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Get bookings for selected date
  const selectedDateBookings = selectedDate
    ? acceptedBookings.filter(b => 
        isSameDay(new Date(b.startDateTime), selectedDate)
      )
    : [];

  const goToPreviousMonth = () => {
    setCurrentMonth(addMonths(currentMonth, -1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const getBookingsForDay = (day: Date) => {
    return acceptedBookings.filter(b => 
      isSameDay(new Date(b.startDateTime), day)
    );
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>Calendar</h1>
          <p className="text-gray-600 mt-2">
            {viewMode === 'business' && myBusiness
              ? `Confirmed bookings for ${myBusiness.businessName}`
              : 'Your confirmed bookings'}
          </p>
        </div>

        {/* Toggle for business accounts */}
        {isBusinessAccount && myBusiness && (
          <div className="flex gap-2">
            <Button
              variant={viewMode === 'customer' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('customer')}
            >
              My Bookings
            </Button>
            <Button
              variant={viewMode === 'business' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('business')}
            >
              Business Calendar
            </Button>
          </div>
        )}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>{format(currentMonth, 'MMMM yyyy')}</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={goToPreviousMonth}>
                  <ChevronLeft className="size-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={goToNextMonth}>
                  <ChevronRight className="size-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {/* Weekday headers */}
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-sm text-gray-500 py-2">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar grid */}
            <div className="grid grid-cols-7 gap-2">
              {calendarDays.map(day => {
                const dayBookings = getBookingsForDay(day);
                const isCurrentMonth = isSameMonth(day, currentMonth);
                const isSelected = selectedDate && isSameDay(day, selectedDate);
                const isToday = isSameDay(day, new Date());

                return (
                  <button
                    key={day.toISOString()}
                    onClick={() => setSelectedDate(day)}
                    className={cn(
                      "aspect-square p-2 rounded-lg border transition-colors text-left relative",
                      !isCurrentMonth && "text-gray-400 bg-gray-50",
                      isCurrentMonth && "hover:bg-gray-100",
                      isSelected && "bg-blue-100 border-blue-500",
                      isToday && !isSelected && "border-blue-500"
                    )}
                  >
                    <span className={cn(
                      "text-sm",
                      !isCurrentMonth && "text-gray-400"
                    )}>
                      {format(day, 'd')}
                    </span>
                    
                    {dayBookings.length > 0 && (
                      <div className="absolute bottom-1 left-1 right-1">
                        <div className="flex gap-0.5 flex-wrap">
                          {dayBookings.slice(0, 3).map((_, i) => (
                            <div key={i} className="size-1.5 rounded-full bg-green-500" />
                          ))}
                        </div>
                        {dayBookings.length > 3 && (
                          <span className="text-[10px] text-gray-600">
                            +{dayBookings.length - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <div className="size-3 rounded-full bg-green-500" />
                  <span>Confirmed Booking</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="size-3 rounded border-2 border-blue-500" />
                  <span>Today</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bookings for selected date */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="size-5" />
              {selectedDate ? format(selectedDate, 'MMM d, yyyy') : 'Select a date'}
            </CardTitle>
            <CardDescription>
              {selectedDateBookings.length} {selectedDateBookings.length === 1 ? 'booking' : 'bookings'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {selectedDateBookings.length === 0 ? (
              <p className="text-sm text-gray-500 text-center py-8">
                No bookings on this day
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDateBookings
                  .sort((a, b) => 
                    new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime()
                  )
                  .map(booking => (
                    <div key={booking.id} className="p-3 border rounded-lg space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <p>
                            {viewMode === 'business' 
                              ? booking.customer.name 
                              : booking.business.businessName}
                          </p>
                          <p className="text-sm text-gray-600">
                            {booking.serviceType || 'Booking'}
                          </p>
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          Confirmed
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="size-4" />
                        <span>
                          {format(new Date(booking.startDateTime), 'h:mm a')} - {format(new Date(booking.endDateTime), 'h:mm a')}
                        </span>
                      </div>

                      {booking.locationText && (
                        <p className="text-sm text-gray-600">
                          📍 {booking.locationText}
                        </p>
                      )}

                      {booking.notes && (
                        <p className="text-sm text-gray-600 pt-2 border-t">
                          "{booking.notes}"
                        </p>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Bookings Summary */}
      <Card>
        <CardHeader>
          <CardTitle>Upcoming Bookings</CardTitle>
          <CardDescription>Next 7 days</CardDescription>
        </CardHeader>
        <CardContent>
          {(() => {
            const now = new Date();
            const upcoming = acceptedBookings
              .filter(b => new Date(b.startDateTime) > now)
              .sort((a, b) => 
                new Date(a.startDateTime).getTime() - new Date(b.startDateTime).getTime()
              )
              .slice(0, 5);

            if (upcoming.length === 0) {
              return (
                <p className="text-sm text-gray-500 text-center py-4">
                  No upcoming bookings
                </p>
              );
            }

            return (
              <div className="space-y-3">
                {upcoming.map(booking => (
                  <div key={booking.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p>
                        {viewMode === 'business' 
                          ? booking.customer.name 
                          : booking.business.businessName}
                      </p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(booking.startDateTime), 'EEE, MMM d · h:mm a')}
                      </p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      Confirmed
                    </Badge>
                  </div>
                ))}
              </div>
            );
          })()}
        </CardContent>
      </Card>
    </div>
  );
}