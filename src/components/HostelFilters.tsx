import { useState, useEffect } from 'react';
import { Search, SlidersHorizontal, X, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { FilterOptions } from '@/types/hostel';
import { supabase } from '@/integrations/supabase/client';

interface HostelFiltersProps {
  filters: FilterOptions;
  onFiltersChange: (filters: FilterOptions) => void;
  onReset: () => void;
}

export const HostelFilters = ({ filters, onFiltersChange, onReset }: HostelFiltersProps) => {
  const [showFilters, setShowFilters] = useState(false);
  const [locations, setLocations] = useState<string[]>([]);

  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    const { data } = await supabase
      .from('hostels')
      .select('location');
    
    if (data) {
      const uniqueLocations = [...new Set(data.map(h => h.location))].sort();
      setLocations(uniqueLocations);
    }
  };

  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, searchQuery: value });
  };

  const handleLocationChange = (value: string) => {
    onFiltersChange({ ...filters, location: value });
  };

  const handlePriceChange = (values: number[]) => {
    onFiltersChange({ 
      ...filters, 
      minPrice: values[0], 
      maxPrice: values[1] 
    });
  };

  const handleRoomTypeChange = (roomType: string, checked: boolean) => {
    const newRoomTypes = checked 
      ? [...filters.roomTypes, roomType]
      : filters.roomTypes.filter(type => type !== roomType);
    
    onFiltersChange({ ...filters, roomTypes: newRoomTypes });
  };

  const roomTypes = ['Single (1-in-1)', 'Double (2-in-1)', 'Quad (4-in-1)'];

  return (
    <div className="space-y-4">
      {/* Toggle Button */}
      <Button
        variant="outline"
        onClick={() => setShowFilters(!showFilters)}
        className="w-full justify-between h-12 border-2 hover:border-primary/50 hover:shadow-glow transition-all duration-300 group"
      >
        <span className="flex items-center gap-2">
          <Search className="h-4 w-4 text-primary" />
          <span className="font-medium">Search & Filter</span>
        </span>
        <div className="flex items-center gap-2">
          {(filters.searchQuery || filters.location || filters.roomTypes.length > 0) && (
            <span className="px-2 py-0.5 text-xs rounded-full bg-primary text-primary-foreground">
              Active
            </span>
          )}
          {showFilters ? (
            <X className="h-4 w-4 transition-transform group-hover:rotate-90" />
          ) : (
            <SlidersHorizontal className="h-4 w-4 transition-transform group-hover:rotate-12" />
          )}
        </div>
      </Button>

      {/* Search and Filters Panel */}
      {showFilters && (
        <div className="space-y-4 animate-fade-in-up" style={{ animationDuration: '0.3s' }}>
          {/* Search Bar */}
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4 transition-colors group-focus-within:text-primary" />
            <Input
              placeholder="Search hostels by name, location..."
              value={filters.searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-11 h-12 border-2 focus:border-primary/50 focus:shadow-glow transition-all duration-300"
            />
          </div>

          {/* Filters Card */}
          <Card className="border-2 shadow-card overflow-hidden">
            <CardHeader className="pb-4 bg-gradient-to-r from-primary/5 to-accent/5">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-accent" />
                  Filter Options
                </CardTitle>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={onReset}
                  className="text-muted-foreground hover:text-destructive transition-colors"
                >
                  Clear All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              {/* Location Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-primary" />
                  Location
                </label>
                <Select value={filters.location || '__all__'} onValueChange={(v) => handleLocationChange(v === '__all__' ? '' : v)}>
                  <SelectTrigger className="h-11 border-2 focus:border-primary/50 transition-all">
                    <SelectValue placeholder="Select location" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__all__">All Locations</SelectItem>
                    {locations.map((location) => (
                      <SelectItem key={location} value={location}>
                        {location}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Price Range */}
              <div className="space-y-4">
                <label className="text-sm font-medium flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-accent" />
                  Price Range
                </label>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-semibold text-primary px-3 py-1 rounded-full bg-primary/10">
                    ₵{filters.minPrice.toLocaleString()}
                  </span>
                  <span className="text-xs text-muted-foreground">to</span>
                  <span className="text-sm font-semibold text-accent px-3 py-1 rounded-full bg-accent/10">
                    ₵{filters.maxPrice.toLocaleString()}
                  </span>
                </div>
                <Slider
                  value={[filters.minPrice, filters.maxPrice]}
                  onValueChange={handlePriceChange}
                  max={12000}
                  min={2000}
                  step={100}
                  className="w-full"
                />
              </div>

              {/* Room Types */}
              <div className="space-y-3">
                <label className="text-sm font-medium flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-success" />
                  Room Types
                </label>
                <div className="space-y-3">
                  {roomTypes.map((roomType) => (
                    <label 
                      key={roomType} 
                      className="flex items-center space-x-3 p-3 rounded-lg border-2 border-transparent hover:border-primary/20 hover:bg-primary/5 cursor-pointer transition-all duration-200"
                    >
                      <Checkbox
                        id={roomType}
                        checked={filters.roomTypes.includes(roomType)}
                        onCheckedChange={(checked) => 
                          handleRoomTypeChange(roomType, checked as boolean)
                        }
                        className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <span className="text-sm font-medium">{roomType}</span>
                    </label>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
