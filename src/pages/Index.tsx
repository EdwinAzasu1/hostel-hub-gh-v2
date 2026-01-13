import { useState, useMemo, useEffect } from 'react';
import { Header } from '@/components/Header';
import { HostelCard } from '@/components/HostelCard';
import { HostelFilters } from '@/components/HostelFilters';
import { HostelDetailsModal } from '@/components/HostelDetailsModal';
import { FilterOptions, Hostel } from '@/types/hostel';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { Building2, MapPin, Sparkles, TrendingUp, Users } from 'lucide-react';

const Index = () => {
  const { toast } = useToast();
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>({
    location: '',
    minPrice: 2000,
    maxPrice: 12000,
    roomTypes: [],
    searchQuery: ''
  });
  const [selectedHostel, setSelectedHostel] = useState<Hostel | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchHostels();
  }, []);

  const fetchHostels = async () => {
    try {
      setLoading(true);
      
      const { data: hostelsData, error } = await supabase
        .from('hostels')
        .select(`
          *,
          room_types (
            id,
            type,
            price_per_student,
            available_rooms
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      const hostelsWithRooms: Hostel[] = (hostelsData || []).map(hostel => ({
        id: hostel.id,
        name: hostel.name,
        description: hostel.description,
        location: hostel.location,
        address: hostel.address,
        googleMapsLink: hostel.google_maps_link || undefined,
        managerName: hostel.manager_name,
        managerPhone: hostel.manager_phone,
        managerEmail: hostel.manager_email,
        images: Array.isArray(hostel.images) ? hostel.images : [],
        roomTypes: (hostel.room_types || []).map((rt: any) => ({
          id: rt.id,
          type: rt.type as 'Single (1-in-1)' | 'Double (2-in-1)' | 'Quad (4-in-1)',
          pricePerStudent: rt.price_per_student,
          availableRooms: rt.available_rooms
        })),
        totalRooms: hostel.total_rooms,
        startingPrice: hostel.starting_price,
        availableRooms: hostel.available_rooms,
        createdAt: new Date(hostel.created_at),
        updatedAt: new Date(hostel.updated_at)
      }));

      setHostels(hostelsWithRooms);
    } catch (error) {
      console.error('Error fetching hostels:', error);
      toast({
        title: 'Error',
        description: 'Failed to load hostels. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredHostels = useMemo(() => {
    return hostels.filter(hostel => {
      if (filters.location && hostel.location !== filters.location) {
        return false;
      }

      if (hostel.startingPrice < filters.minPrice || hostel.startingPrice > filters.maxPrice) {
        return false;
      }

      if (filters.roomTypes.length > 0) {
        const hasMatchingRoomType = hostel.roomTypes.some(room => 
          filters.roomTypes.includes(room.type)
        );
        if (!hasMatchingRoomType) return false;
      }

      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        return hostel.name.toLowerCase().includes(query) ||
               hostel.location.toLowerCase().includes(query) ||
               hostel.description.toLowerCase().includes(query);
      }

      return true;
    });
  }, [filters, hostels]);

  const handleViewDetails = (hostelId: string) => {
    const hostel = hostels.find(h => h.id === hostelId);
    if (hostel) {
      setSelectedHostel(hostel);
      setIsModalOpen(true);
    }
  };

  const handleFiltersReset = () => {
    setFilters({
      location: '',
      minPrice: 2000,
      maxPrice: 12000,
      roomTypes: [],
      searchQuery: ''
    });
  };

  // Calculate stats
  const totalRooms = hostels.reduce((acc, h) => acc + h.totalRooms, 0);
  const availableRooms = hostels.reduce((acc, h) => acc + h.availableRooms, 0);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-16 overflow-hidden">
        {/* Animated background */}
        <div className="absolute inset-0 animated-gradient opacity-90" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wNSI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        
        <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
          <div className="max-w-4xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-white/90 text-sm font-medium mb-8 animate-fade-in-down">
              <Sparkles className="h-4 w-4" />
              <span>Find Your Perfect Student Home</span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-white mb-6 animate-fade-in-up leading-tight">
              Discover Quality
              <span className="block text-white/90">Student Hostels</span>
            </h1>
            
            <p className="text-lg md:text-xl text-white/80 max-w-2xl mx-auto mb-10 animate-fade-in-up leading-relaxed" style={{ animationDelay: '0.1s' }}>
              Browse through verified hostels near Central University Ghana. 
              Compare prices, amenities, and find your ideal accommodation today.
            </p>
            
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 md:gap-8 max-w-lg mx-auto animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
              <div className="text-center p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                <div className="flex justify-center mb-2">
                  <Building2 className="h-6 w-6 text-white/80" />
                </div>
                <div className="text-2xl md:text-3xl font-bold text-white">{hostels.length}</div>
                <div className="text-xs md:text-sm text-white/70">Hostels</div>
              </div>
              <div className="text-center p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                <div className="flex justify-center mb-2">
                  <Users className="h-6 w-6 text-white/80" />
                </div>
                <div className="text-2xl md:text-3xl font-bold text-white">{totalRooms}</div>
                <div className="text-xs md:text-sm text-white/70">Total Rooms</div>
              </div>
              <div className="text-center p-4 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/20">
                <div className="flex justify-center mb-2">
                  <TrendingUp className="h-6 w-6 text-white/80" />
                </div>
                <div className="text-2xl md:text-3xl font-bold text-white">{availableRooms}</div>
                <div className="text-xs md:text-sm text-white/70">Available</div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Wave divider */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto">
            <path d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" fill="hsl(var(--background))"/>
          </svg>
        </div>
      </section>

      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <div className="lg:sticky lg:top-24">
              <HostelFilters 
                filters={filters}
                onFiltersChange={setFilters}
                onReset={handleFiltersReset}
              />
            </div>
          </div>

          {/* Hostels Grid */}
          <div className="lg:col-span-3">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">
                  Available Hostels
                </h2>
                <p className="text-muted-foreground mt-1">
                  {filteredHostels.length} {filteredHostels.length === 1 ? 'hostel' : 'hostels'} found
                </p>
              </div>
              {filters.location && (
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-sm">
                  <MapPin className="h-4 w-4" />
                  <span>{filters.location}</span>
                </div>
              )}
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-muted rounded-2xl h-52 mb-4" />
                    <div className="space-y-3 p-4">
                      <div className="h-5 bg-muted rounded-lg w-3/4" />
                      <div className="h-4 bg-muted rounded-lg w-1/2" />
                      <div className="h-4 bg-muted rounded-lg w-full" />
                      <div className="h-10 bg-muted rounded-lg w-full" />
                    </div>
                  </div>
                ))}
              </div>
            ) : filteredHostels.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {filteredHostels.map((hostel, index) => (
                  <HostelCard
                    key={hostel.id}
                    hostel={hostel}
                    onViewDetails={handleViewDetails}
                    index={index}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 px-4">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                  <Building2 className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-2">No hostels found</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Try adjusting your filters or search terms to find available hostels.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-muted/30 mt-16">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary">
                <Building2 className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-display font-semibold text-foreground">CU Hostel Finder</span>
            </div>
            <p className="text-sm text-muted-foreground text-center">
              © {new Date().getFullYear()} Central University Ghana. All rights reserved.
            </p>
          </div>
        </div>
      </footer>

      <HostelDetailsModal
        hostel={selectedHostel}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </div>
  );
};

export default Index;
