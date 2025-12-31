import React, { useState } from 'react';
import { useAuth } from '../lib/auth-context';
import { useBookingStore } from '../lib/booking-store';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Calendar, MapPin, Clock, User, Check, X } from 'lucide-react';
import { toast } from 'sonner';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from './ui/alert-dialog';

export function BusinessIncoming() {
  const { currentUser } = useAuth();
  const { getBookingsWithDetails, acceptBooking, rejectBooking, businesses } = useBookingStore();
  
  if (!currentUser || currentUser.role !== 'BUSINESS') {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">
              You need a Business account to access this feature
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Find business profile for current user
  const myBusiness = businesses.find(b => b.ownerUserId === currentUser.id);
  
  if (!myBusiness) {
    return (
      <div className="max-w-5xl mx-auto p-6">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-gray-500">
              Please complete your business profile in Settings
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const allBookings = getBookingsWithDetails(undefined, myBusiness.id);
  const pendingBookings = allBookings.filter(b => b.status === 'PENDING');
  const acceptedBookings = allBookings.filter(b => b.status === 'ACCEPTED');
  const pastBookings = allBookings.filter(b => 
    b.status === 'REJECTED' || 
    b.status === 'CANCELLED_BY_CUSTOMER' || 
    b.status === 'CANCELLED_BY_BUSINESS' ||
    b.status === 'COMPLETED'
  );

  const handleAccept = (bookingId: string) => {
    const success = acceptBooking(bookingId, currentUser.id);
    if (success) {
      toast.success('Booking accepted!', {
        description: 'The customer will be notified.',
      });
    } else {
      toast.error('Cannot accept booking', {
        description: 'This time slot conflicts with another accepted booking.',
      });
    }
  };

  const handleReject = (bookingId: string) => {
    rejectBooking(bookingId, currentUser.id);
    toast.info('Booking rejected', {
      description: 'The customer will be notified.',
    });
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div>
        <h1>Incoming Bookings</h1>
        <p className="text-gray-600 mt-2">
          Manage booking requests for {myBusiness.businessName}
        </p>
      </div>

      <Tabs defaultValue="pending">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending">
            Pending ({pendingBookings.length})
          </TabsTrigger>
          <TabsTrigger value="accepted">
            Confirmed ({acceptedBookings.length})
          </TabsTrigger>
          <TabsTrigger value="past">
            Past ({pastBookings.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4 mt-6">
          {pendingBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="size-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">No pending requests</p>
              </CardContent>
            </Card>
          ) : (
            pendingBookings.map(booking => (
              <Card key={booking.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="size-5" />
                        <CardTitle>{booking.customer.name}</CardTitle>
                      </div>
                      <CardDescription>
                        {booking.serviceType || 'Booking Request'}
                      </CardDescription>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">
                      Pending
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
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
                        <span className="text-gray-500">Customer: </span>
                        <span>{booking.customer.name}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Email: </span>
                        <span>{booking.customer.email}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Requested: </span>
                        <span>{format(new Date(booking.createdAt), 'MMM d, h:mm a')}</span>
                      </div>
                    </div>
                  </div>

                  {booking.notes && (
                    <div className="pt-2 border-t">
                      <p className="text-sm text-gray-500 mb-1">Customer Notes:</p>
                      <p className="text-sm">{booking.notes}</p>
                    </div>
                  )}

                  <div className="flex gap-2 pt-2">
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="default" className="flex-1">
                          <Check className="size-4 mr-2" />
                          Accept
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Accept Booking Request</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will confirm the booking for {format(new Date(booking.startDateTime), 'MMMM d, yyyy')} at {format(new Date(booking.startDateTime), 'h:mm a')}. 
                            The time slot will be blocked and the customer will be notified.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleAccept(booking.id)}>
                            Confirm
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>

                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="outline" className="flex-1">
                          <X className="size-4 mr-2" />
                          Reject
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Reject Booking Request</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will decline the booking request. The customer will be notified and can search for another time slot.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleReject(booking.id)}>
                            Reject
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="accepted" className="space-y-4 mt-6">
          {acceptedBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="size-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">No confirmed bookings</p>
              </CardContent>
            </Card>
          ) : (
            acceptedBookings.map(booking => (
              <Card key={booking.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="size-5" />
                        <CardTitle>{booking.customer.name}</CardTitle>
                      </div>
                      <CardDescription>
                        {booking.serviceType || 'Confirmed Booking'}
                      </CardDescription>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      Confirmed
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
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
                        <span className="text-gray-500">Customer: </span>
                        <span>{booking.customer.name}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-gray-500">Email: </span>
                        <span>{booking.customer.email}</span>
                      </div>
                    </div>
                  </div>

                  {booking.notes && (
                    <div className="pt-3 mt-3 border-t">
                      <p className="text-sm text-gray-500 mb-1">Notes:</p>
                      <p className="text-sm">{booking.notes}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="past" className="space-y-4 mt-6">
          {pastBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="size-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-500">No past bookings</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {pastBookings.map(booking => (
                <Card key={booking.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <CardTitle className="text-base">{booking.customer.name}</CardTitle>
                        <CardDescription>
                          {format(new Date(booking.startDateTime), 'MMM d, yyyy · h:mm a')}
                        </CardDescription>
                      </div>
                      <Badge variant="secondary">{booking.status.replace(/_/g, ' ')}</Badge>
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
