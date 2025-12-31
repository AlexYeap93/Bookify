import React from 'react';
import { useAuth } from '../lib/auth-context';
import { useBookingStore } from '../lib/booking-store';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Calendar, MapPin, Clock, Building } from 'lucide-react';
import { BookingStatus } from '../types';
import { toast } from 'sonner';

const statusColors: Record<BookingStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  ACCEPTED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
  CANCELLED_BY_CUSTOMER: 'bg-gray-100 text-gray-800',
  CANCELLED_BY_BUSINESS: 'bg-gray-100 text-gray-800',
  COMPLETED: 'bg-blue-100 text-blue-800',
};

const statusLabels: Record<BookingStatus, string> = {
  PENDING: 'Pending',
  ACCEPTED: 'Accepted',
  REJECTED: 'Rejected',
  CANCELLED_BY_CUSTOMER: 'Cancelled by You',
  CANCELLED_BY_BUSINESS: 'Cancelled by Business',
  COMPLETED: 'Completed',
};

export function CustomerBookings() {
  const { currentUser } = useAuth();
  const { getBookingsWithDetails, cancelBooking } = useBookingStore();
  
  if (!currentUser) return null;

  const bookings = getBookingsWithDetails(currentUser.id);
  const sortedBookings = [...bookings].sort(
    (a, b) => new Date(b.startDateTime).getTime() - new Date(a.startDateTime).getTime()
  );

  const handleCancel = (bookingId: string) => {
    const success = cancelBooking(bookingId, currentUser.id);
    if (success) {
      toast.success('Booking cancelled');
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1>My Bookings</h1>
        <p className="text-gray-600 mt-2">
          View and manage your booking requests
        </p>
      </div>

      {sortedBookings.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Calendar className="size-12 mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500">You haven't made any bookings yet</p>
            <p className="text-sm text-gray-400 mt-2">
              Search for providers and request a booking to get started
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {sortedBookings.map(booking => {
            const canCancel = 
              booking.status === 'PENDING' || 
              booking.status === 'ACCEPTED';

            return (
              <Card key={booking.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Building className="size-5" />
                        <CardTitle>{booking.business.businessName}</CardTitle>
                      </div>
                      <CardDescription>
                        {booking.serviceType || 'Booking'}
                      </CardDescription>
                    </div>
                    <Badge className={statusColors[booking.status]}>
                      {statusLabels[booking.status]}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="size-4 text-gray-500" />
                        <span>{format(new Date(booking.startDateTime), 'EEEE, MMMM d, yyyy')}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="size-4 text-gray-500" />
                        <span>
                          {format(new Date(booking.startDateTime), 'h:mm a')} - {format(new Date(booking.endDateTime), 'h:mm a')}
                        </span>
                      </div>
                      {booking.locationText && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="size-4 text-gray-500" />
                          <span>{booking.locationText}</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2">
                      <div className="text-sm">
                        <span className="text-gray-500">Provider: </span>
                        <span>{booking.business.businessName}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Phone: </span>
                        <span>{booking.business.phone}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Requested: </span>
                        <span>{format(new Date(booking.createdAt), 'MMM d, yyyy')}</span>
                      </div>
                    </div>
                  </div>

                  {booking.notes && (
                    <div className="pt-2 border-t">
                      <p className="text-sm text-gray-500 mb-1">Notes:</p>
                      <p className="text-sm">{booking.notes}</p>
                    </div>
                  )}

                  {booking.status === 'PENDING' && (
                    <div className="pt-2 border-t">
                      <p className="text-sm text-yellow-700">
                        ⏱️ Waiting for provider to review your request
                      </p>
                    </div>
                  )}

                  {booking.status === 'REJECTED' && (
                    <div className="pt-2 border-t">
                      <p className="text-sm text-red-700">
                        This booking request was declined. You can search for another time slot.
                      </p>
                    </div>
                  )}

                  {canCancel && (
                    <div className="pt-2 flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleCancel(booking.id)}
                      >
                        Cancel Booking
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
