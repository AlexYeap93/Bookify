import React, { useState, useMemo } from 'react';
import { useBookingStore } from '../lib/booking-store';
import { BusinessCategory } from '../types';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Search, MapPin, Star, Phone, Building } from 'lucide-react';

interface SearchPageProps {
  onSelectBusiness: (businessId: string) => void;
}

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

export function SearchPage({ onSelectBusiness }: SearchPageProps) {
  const { businesses } = useBookingStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPriceRange, setSelectedPriceRange] = useState<string>('all');

  const filteredBusinesses = useMemo(() => {
    return businesses.filter(business => {
      // Search query filter
      const matchesSearch = 
        searchQuery === '' ||
        business.businessName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        business.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        business.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        business.services.some(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category filter
      const matchesCategory = 
        selectedCategory === 'all' || 
        business.category === selectedCategory;

      // Price range filter
      const matchesPriceRange = 
        selectedPriceRange === 'all' || 
        business.priceRange === selectedPriceRange;

      return matchesSearch && matchesCategory && matchesPriceRange;
    });
  }, [businesses, searchQuery, selectedCategory, selectedPriceRange]);

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      {/* Search Header */}
      <div className="space-y-4">
        <div>
          <h1>Find Service Providers</h1>
          <p className="text-gray-600 mt-2">
            Search for construction estimates, barber appointments, restaurant reservations, and more
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-5" />
          <Input
            type="text"
            placeholder="Search by business name, category, or service..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {Object.entries(categoryLabels).map(([value, label]) => (
                <SelectItem key={value} value={value}>{label}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedPriceRange} onValueChange={setSelectedPriceRange}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="All Prices" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Prices</SelectItem>
              <SelectItem value="$">$ - Budget</SelectItem>
              <SelectItem value="$$">$$ - Moderate</SelectItem>
              <SelectItem value="$$$">$$$ - Premium</SelectItem>
              <SelectItem value="$$$$">$$$$ - Luxury</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Results */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-gray-600">
            {filteredBusinesses.length} {filteredBusinesses.length === 1 ? 'provider' : 'providers'} found
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredBusinesses.map(business => (
            <Card key={business.id} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => onSelectBusiness(business.id)}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <Building className="size-5" />
                      {business.businessName}
                    </CardTitle>
                    <CardDescription className="mt-1">
                      {categoryLabels[business.category]}
                    </CardDescription>
                  </div>
                  {business.isVerified && (
                    <Badge variant="secondary">Verified</Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-gray-600 line-clamp-2">
                  {business.description}
                </p>

                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <MapPin className="size-4" />
                  <span>{business.location.city}, {business.location.state}</span>
                </div>

                {business.rating && (
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Star className="size-4 fill-yellow-400 text-yellow-400" />
                      <span>{business.rating.toFixed(1)}</span>
                    </div>
                    <span className="text-sm text-gray-500">
                      ({business.reviewCount} reviews)
                    </span>
                    {business.priceRange && (
                      <span className="ml-auto">{business.priceRange}</span>
                    )}
                  </div>
                )}

                <div className="flex flex-wrap gap-1">
                  {business.services.slice(0, 3).map(service => (
                    <Badge key={service} variant="outline" className="text-xs">
                      {service}
                    </Badge>
                  ))}
                  {business.services.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{business.services.length - 3} more
                    </Badge>
                  )}
                </div>

                <Button className="w-full mt-2" onClick={() => onSelectBusiness(business.id)}>
                  View & Book
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredBusinesses.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No providers found matching your criteria</p>
          </div>
        )}
      </div>
    </div>
  );
}
