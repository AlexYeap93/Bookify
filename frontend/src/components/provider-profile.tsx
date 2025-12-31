import React, { useState } from 'react';
import { useBookingStore } from '../lib/booking-store';
import { useAuth } from '../lib/auth-context';
import { format, addDays, startOfWeek } from 'date-fns';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { MapPin, Phone, Star, Building, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface ProviderProfileProps {
  businessId: string;
  onBack: () => void;
}

export function ProviderProfile({ businessId, onBack }: ProviderProfileProps) {
  const { getBusinessById, getAvailableSlots, createBooking } = useBookingStore();
  const { currentUser } = useAuth();
  const business = getBusinessById(businessId);

  const [selectedDate, setSelectedDate] = useState(new Date());
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);
  const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
  
  // Booking form
  const [locationText, setLocationText] = useState('');
  const [notes, setNotes] = useState('');
  const [serviceType, setServiceType] = useState('');

  if (!business) {
    return <div className="p-6">Business not found</div>;
  }

  const availableSlots = getAvailableSlots(businessId, selectedDate);
  const weekStart = startOfWeek(selectedDate, { weekStartsOn: 1 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
    setSelectedSlot(null);
  };

  const handleSlotSelect = (slotStart: Date) => {
    setSelectedSlot(slotStart);
  };

  const handleSubmitBooking = () => {
    if (!selectedSlot || !currentUser) return;

    const slot = availableSlots.find(s => s.startTime.getTime() === selectedSlot.getTime());
    if (!slot) return;

    createBooking({
      businessId,
      customerUserId: currentUser.id,
      startDateTime: slot.startTime,
      endDateTime: slot.endTime,
      locationText: locationText || undefined,
      notes: notes || undefined,
      serviceType: serviceType || undefined,
    });

    toast.success('Booking request submitted!', {
      description: 'The provider will review and respond to your request.',
    });

    setIsBookingDialogOpen(false);
    setSelectedSlot(null);
    setLocationText('');
    setNotes('');
    setServiceType('');
  };

  const goToPreviousWeek = () => {
    setSelectedDate(addDays(selectedDate, -7));
  };

  const goToNextWeek = () => {
    setSelectedDate(addDays(selectedDate, 7));
  };

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Back Button */}
      <Button variant="ghost" onClick={onBack}>
        <ChevronLeft className="size-4 mr-2" />
        Back to Search
      </Button>

      {/* Business Header */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Building className="size-6" />
                <CardTitle>{business.businessName}</CardTitle>
                {business.isVerified && (
                  <Badge variant="secondary">Verified</Badge>
                )}
              </div>
              <CardDescription>{business.description}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="size-4 text-gray-500" />
                <span>
                  {business.location.address}, {business.location.city}, {business.location.state} {business.location.zipCode}
                </span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="size-4 text-gray-500" />
                <span>{business.phone}</span>
              </div>
              {business.rating && (
                <div className="flex items-center gap-2">
                  <Star className="size-4 fill-yellow-400 text-yellow-400" />
                  <span>{business.rating.toFixed(1)}</span>
                  <span className="text-sm text-gray-500">
                    ({business.reviewCount} reviews)
                  </span>
                  {business.priceRange && (
                    <span className="ml-2">{business.priceRange}</span>
                  )}
                </div>
              )}
            </div>

            <div>
              <p className="text-sm mb-2">Services Offered:</p>
              <div className="flex flex-wrap gap-2">
                {business.services.map(service => (
                  <Badge key={service} variant="outline">
                    {service}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Availability Calendar */}
      <Card>
        <CardHeader>
          <CardTitle>Select Date & Time</CardTitle>
          <CardDescription>Choose an available time slot to request a booking</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Week Selector */}
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
              <ChevronLeft className="size-4" />
            </Button>
            <span>
              Week of {format(weekStart, 'MMM d, yyyy')}
            </span>
            <Button variant="outline" size="sm" onClick={goToNextWeek}>
              <ChevronRight className="size-4" />
            </Button>
          </div>

          {/* Day Selector */}
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map(day => {
              const isSelected = format(day, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd');
              const isPast = day < new Date() && format(day, 'yyyy-MM-dd') !== format(new Date(), 'yyyy-MM-dd');
              
              return (
                <Button
                  key={day.toISOString()}
                  variant={isSelected ? 'default' : 'outline'}
                  className="flex flex-col h-auto py-2"
                  onClick={() => handleDateSelect(day)}
                  disabled={isPast}
                >
                  <span className="text-xs">{format(day, 'EEE')}</span>
                  <span>{format(day, 'd')}</span>
                </Button>
              );
            })}
          </div>

          {/* Time Slots */}
          <div>
            <p className="mb-3">Available Times on {format(selectedDate, 'MMMM d, yyyy')}</p>
            {availableSlots.length > 0 ? (
              <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {availableSlots.map(slot => {
                  const isSelected = selectedSlot?.getTime() === slot.startTime.getTime();
                  
                  return (
                    <Button
                      key={slot.startTime.toISOString()}
                      variant={isSelected ? 'default' : 'outline'}
                      size="sm"
                      disabled={!slot.available}
                      onClick={() => handleSlotSelect(slot.startTime)}
                      className="text-xs"
                    >
                      <Clock className="size-3 mr-1" />
                      {format(slot.startTime, 'h:mm a')}
                    </Button>
                  );
                })}
              </div>
            ) : (
              <p className="text-sm text-gray-500 text-center py-4">
                No available slots on this day
              </p>
            )}
          </div>

          {/* Booking Dialog */}
          {selectedSlot && (
            <Dialog open={isBookingDialogOpen} onOpenChange={setIsBookingDialogOpen}>
              <DialogTrigger asChild>
                <Button className="w-full" size="lg">
                  Request Booking for {format(selectedSlot, 'MMM d, h:mm a')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Complete Your Booking Request</DialogTitle>
                  <DialogDescription>
                    Requesting {format(selectedSlot, 'EEEE, MMMM d, yyyy')} at {format(selectedSlot, 'h:mm a')}
                  </DialogDescription>
                </DialogHeader>
                
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="service">Service Type (Optional)</Label>
                    <Select value={serviceType} onValueChange={setServiceType}>
                      <SelectTrigger id="service">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {business.services.map(service => (
                          <SelectItem key={service} value={service}>
                            {service}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="location">Location (Optional)</Label>
                    <Input
                      id="location"
                      placeholder="e.g., 123 Main St, Austin, TX"
                      value={locationText}
                      onChange={(e) => setLocationText(e.target.value)}
                    />
                    <p className="text-xs text-gray-500">
                      Provide a location if the service is at your site
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      placeholder="Any additional information for the provider..."
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      rows={3}
                    />
                  </div>
                </div>

                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsBookingDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleSubmitBooking}>
                    Submit Request
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
