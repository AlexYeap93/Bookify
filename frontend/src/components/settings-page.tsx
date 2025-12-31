import React, { useState } from 'react';
import { useAuth } from '../lib/auth-context';
import { useBookingStore } from '../lib/booking-store';
import { BusinessCategory, DayOfWeek } from '../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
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
import { User, Building, Calendar, Clock } from 'lucide-react';
import { toast } from 'sonner';

const categoryLabels: Record<BusinessCategory, string> = {
  CONSTRUCTION: 'Construction',
  BARBER: 'Barber',
  RESTAURANT: 'Restaurant',
  CONSULTING: 'Consulting',
  HEALTHCARE: 'Healthcare',
  FITNESS: 'Fitness',
  BEAUTY: 'Beauty',
  AUTOMOTIVE: 'Automotive',
  HOME_SERVICES: 'Home Services',
  OTHER: 'Other',
};

const daysOfWeek = [
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
  { value: 0, label: 'Sunday' },
];

export function SettingsPage() {
  const { currentUser, upgradeToBusinessAccount } = useAuth();
  const { businesses, addBusinessProfile, updateAvailabilityRules, availabilityRules } = useBookingStore();

  // Business Profile Form State
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('OTHER');
  const [description, setDescription] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [phone, setPhone] = useState('');
  const [services, setServices] = useState('');

  // Availability Form State
  const [selectedDays, setSelectedDays] = useState<DayOfWeek[]>([1, 2, 3, 4, 5]);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState('30');

  if (!currentUser) return null;

  const myBusiness = businesses.find(b => b.ownerUserId === currentUser.id);
  const myRules = availabilityRules.filter(r => r.businessId === myBusiness?.id);

  const handleUpgradeToBusiness = () => {
    upgradeToBusinessAccount();
    toast.success('Account upgraded!', {
      description: 'You can now create a business profile and receive bookings.',
    });
  };

  const handleCreateBusinessProfile = () => {
    if (!businessName || !phone || !address) {
      toast.error('Please fill in all required fields');
      return;
    }

    const profile = addBusinessProfile({
      ownerUserId: currentUser.id,
      businessName,
      category,
      description,
      location: {
        address,
        city,
        state,
        zipCode,
      },
      phone,
      services: services.split(',').map(s => s.trim()).filter(s => s),
      isVerified: false,
    });

    toast.success('Business profile created!', {
      description: 'You can now manage your availability and receive bookings.',
    });

    // Reset form
    setBusinessName('');
    setDescription('');
    setAddress('');
    setCity('');
    setState('');
    setZipCode('');
    setPhone('');
    setServices('');
  };

  const handleSaveAvailability = () => {
    if (!myBusiness) {
      toast.error('Please create a business profile first');
      return;
    }

    const rules = selectedDays.map(day => ({
      dayOfWeek: day,
      startTime,
      endTime,
      slotDurationMinutes: parseInt(slotDuration),
      bufferMinutes: 0,
    }));

    updateAvailabilityRules(myBusiness.id, rules);

    toast.success('Availability updated!', {
      description: 'Your working hours have been saved.',
    });
  };

  const toggleDay = (day: DayOfWeek) => {
    setSelectedDays(prev => 
      prev.includes(day)
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <h1>Settings</h1>
        <p className="text-gray-600 mt-2">
          Manage your account and business settings
        </p>
      </div>

      <Tabs defaultValue="account">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="account">
            <User className="size-4 mr-2" />
            Account
          </TabsTrigger>
          <TabsTrigger value="business" disabled={currentUser.role !== 'BUSINESS'}>
            <Building className="size-4 mr-2" />
            Business Profile
          </TabsTrigger>
          <TabsTrigger value="availability" disabled={!myBusiness}>
            <Calendar className="size-4 mr-2" />
            Availability
          </TabsTrigger>
        </TabsList>

        {/* Account Tab */}
        <TabsContent value="account" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Account Information</CardTitle>
              <CardDescription>Your personal account details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Name</Label>
                <Input value={currentUser.name} disabled />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input value={currentUser.email} disabled />
              </div>
              <div className="space-y-2">
                <Label>Account Type</Label>
                <div className="flex items-center gap-2">
                  <Badge variant={currentUser.role === 'BUSINESS' ? 'default' : 'secondary'}>
                    {currentUser.role === 'BUSINESS' ? 'Business Account' : 'Customer Account'}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          {currentUser.role === 'USER' && (
            <Card>
              <CardHeader>
                <CardTitle>Upgrade to Business Account</CardTitle>
                <CardDescription>
                  Start receiving bookings and managing your own availability calendar
                </CardDescription>
              </CardHeader>
              <CardContent>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button>
                      <Building className="size-4 mr-2" />
                      Upgrade to Business Account
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Upgrade to Business Account</AlertDialogTitle>
                      <AlertDialogDescription>
                        You'll be able to:
                        <ul className="list-disc list-inside mt-2 space-y-1">
                          <li>Create a business profile</li>
                          <li>Receive and manage booking requests</li>
                          <li>Set your availability calendar</li>
                          <li>View incoming bookings dashboard</li>
                        </ul>
                        <p className="mt-4">
                          You can still book appointments with other providers.
                        </p>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleUpgradeToBusiness}>
                        Confirm Upgrade
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Business Profile Tab */}
        <TabsContent value="business" className="space-y-6 mt-6">
          {myBusiness ? (
            <Card>
              <CardHeader>
                <CardTitle>Your Business Profile</CardTitle>
                <CardDescription>
                  Your business is live and accepting bookings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>Business Name</Label>
                    <p>{myBusiness.businessName}</p>
                  </div>
                  <div>
                    <Label>Category</Label>
                    <p>{categoryLabels[myBusiness.category]}</p>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Description</Label>
                    <p>{myBusiness.description}</p>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Address</Label>
                    <p>
                      {myBusiness.location.address}, {myBusiness.location.city}, {myBusiness.location.state} {myBusiness.location.zipCode}
                    </p>
                  </div>
                  <div>
                    <Label>Phone</Label>
                    <p>{myBusiness.phone}</p>
                  </div>
                  <div>
                    <Label>Services</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {myBusiness.services.map(service => (
                        <Badge key={service} variant="outline">{service}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Create Business Profile</CardTitle>
                <CardDescription>
                  Set up your business to start receiving bookings
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="businessName">Business Name *</Label>
                    <Input
                      id="businessName"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g., Elite Construction Services"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={category} onValueChange={(v) => setCategory(v as BusinessCategory)}>
                      <SelectTrigger id="category">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.entries(categoryLabels).map(([value, label]) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe your services..."
                      rows={3}
                    />
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="address">Street Address *</Label>
                    <Input
                      id="address"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="123 Main St"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="city">City</Label>
                    <Input
                      id="city"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Austin"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="state">State</Label>
                    <Input
                      id="state"
                      value={state}
                      onChange={(e) => setState(e.target.value)}
                      placeholder="TX"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="zipCode">ZIP Code</Label>
                    <Input
                      id="zipCode"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value)}
                      placeholder="78701"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="(512) 555-0100"
                    />
                  </div>

                  <div className="md:col-span-2 space-y-2">
                    <Label htmlFor="services">Services (comma-separated)</Label>
                    <Input
                      id="services"
                      value={services}
                      onChange={(e) => setServices(e.target.value)}
                      placeholder="Service 1, Service 2, Service 3"
                    />
                  </div>
                </div>

                <Button onClick={handleCreateBusinessProfile} className="w-full">
                  Create Business Profile
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Availability Tab */}
        <TabsContent value="availability" className="space-y-6 mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Manage Availability</CardTitle>
              <CardDescription>
                Set your working hours and appointment duration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>Working Days</Label>
                <div className="flex flex-wrap gap-2">
                  {daysOfWeek.map(day => (
                    <Button
                      key={day.value}
                      variant={selectedDays.includes(day.value as DayOfWeek) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => toggleDay(day.value as DayOfWeek)}
                    >
                      {day.label}
                    </Button>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startTime">Start Time</Label>
                  <Input
                    id="startTime"
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endTime">End Time</Label>
                  <Input
                    id="endTime"
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="slotDuration">Appointment Duration</Label>
                <Select value={slotDuration} onValueChange={setSlotDuration}>
                  <SelectTrigger id="slotDuration">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">15 minutes</SelectItem>
                    <SelectItem value="30">30 minutes</SelectItem>
                    <SelectItem value="60">1 hour</SelectItem>
                    <SelectItem value="90">1.5 hours</SelectItem>
                    <SelectItem value="120">2 hours</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {myRules.length > 0 && (
                <div className="pt-4 border-t">
                  <Label className="mb-2 block">Current Availability</Label>
                  <div className="space-y-2">
                    {daysOfWeek.map(day => {
                      const rule = myRules.find(r => r.dayOfWeek === day.value);
                      if (!rule) return null;
                      
                      return (
                        <div key={day.value} className="flex items-center justify-between text-sm p-2 bg-gray-50 rounded">
                          <span>{day.label}</span>
                          <div className="flex items-center gap-2 text-gray-600">
                            <Clock className="size-4" />
                            <span>{rule.startTime} - {rule.endTime}</span>
                            <span>({rule.slotDurationMinutes} min slots)</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <Button onClick={handleSaveAvailability} className="w-full">
                Save Availability
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
