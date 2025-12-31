import React, { useState } from 'react';
import { AuthProvider, useAuth } from './lib/auth-context';
import { BookingStoreProvider } from './lib/booking-store';
import { AuthPage } from './components/auth-page';
import { SearchPage } from './components/search-page';
import { ProviderProfile } from './components/provider-profile';
import { CustomerBookings } from './components/customer-bookings';
import { BusinessIncoming } from './components/business-incoming';
import { BusinessCalendar } from './components/business-calendar';
import { SettingsPage } from './components/settings-page';
import { Button } from './components/ui/button';
import { Badge } from './components/ui/badge';
import { Search, Calendar, Settings, Building, LogOut } from 'lucide-react';
import { Toaster } from './components/ui/sonner';
import logoImage from 'figma:asset/d0acd3c14d6bfb4c4e3a893a669af3c66fac7d65.png';

type Page = 
  | 'search' 
  | 'provider-profile' 
  | 'bookings' 
  | 'incoming' 
  | 'calendar' 
  | 'settings';

function AppContent() {
  const { currentUser, logout } = useAuth();
  const isBusinessAccount = currentUser?.role === 'BUSINESS';
  
  // All users start on search page
  const [currentPage, setCurrentPage] = useState<Page>('search');
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | null>(null);

  if (!currentUser) {
    return <AuthPage />;
  }

  const handleSelectBusiness = (businessId: string) => {
    setSelectedBusinessId(businessId);
    setCurrentPage('provider-profile');
  };

  const handleBackToSearch = () => {
    setCurrentPage('search');
    setSelectedBusinessId(null);
  };

  const navigateTo = (page: Page) => {
    setCurrentPage(page);
    if (page !== 'provider-profile') {
      setSelectedBusinessId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left spacer for balance */}
            <div className="flex-1"></div>

            {/* Centered logo */}
            <div className="flex items-center justify-center">
              <img src={logoImage} alt="Bookify" className="h-10" />
            </div>

            {/* Right side - User info and logout */}
            <div className="flex-1 flex items-center justify-end gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-sm">{currentUser.name}</p>
                <Badge variant={isBusinessAccount ? 'default' : 'secondary'} className="text-xs">
                  {isBusinessAccount ? 'Business' : 'Customer'}
                </Badge>
              </div>
              <Button variant="ghost" size="sm" onClick={logout}>
                <LogOut className="size-4" />
              </Button>
            </div>
          </div>

          {/* Navigation - Different for Business vs Customer */}
          <nav className="flex gap-1 -mb-px overflow-x-auto">
            {/* All users get these tabs */}
            <button
              onClick={() => navigateTo('search')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                currentPage === 'search' || currentPage === 'provider-profile'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Search className="size-4" />
              <span>Search</span>
            </button>

            <button
              onClick={() => navigateTo('bookings')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                currentPage === 'bookings'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Calendar className="size-4" />
              <span>My Bookings</span>
            </button>

            <button
              onClick={() => navigateTo('calendar')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                currentPage === 'calendar'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Calendar className="size-4" />
              <span>Calendar</span>
            </button>

            {/* Business-only tab */}
            {isBusinessAccount && (
              <button
                onClick={() => navigateTo('incoming')}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                  currentPage === 'incoming'
                    ? 'border-blue-600 text-blue-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <Building className="size-4" />
                <span>Incoming Requests</span>
              </button>
            )}

            <button
              onClick={() => navigateTo('settings')}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors whitespace-nowrap ${
                currentPage === 'settings'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <Settings className="size-4" />
              <span>Settings</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main>
        {currentPage === 'search' && (
          <SearchPage onSelectBusiness={handleSelectBusiness} />
        )}
        
        {currentPage === 'provider-profile' && selectedBusinessId && (
          <ProviderProfile 
            businessId={selectedBusinessId} 
            onBack={handleBackToSearch}
          />
        )}

        {currentPage === 'bookings' && <CustomerBookings />}
        
        {currentPage === 'incoming' && <BusinessIncoming />}
        
        {currentPage === 'calendar' && <BusinessCalendar />}
        
        {currentPage === 'settings' && <SettingsPage />}
      </main>

      <Toaster />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BookingStoreProvider>
        <AppContent />
      </BookingStoreProvider>
    </AuthProvider>
  );
}