import { MapPin, Users, Banknote, Building2, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Hostel } from '@/types/hostel';

interface HostelCardProps {
  hostel: Hostel;
  onViewDetails: (hostelId: string) => void;
  index?: number;
}

export const HostelCard = ({ hostel, onViewDetails, index = 0 }: HostelCardProps) => {
  return (
    <Card 
      className="group overflow-hidden border-0 shadow-card hover:shadow-card-hover transition-all duration-500 hover:-translate-y-2 opacity-0 animate-fade-in-up"
      style={{ animationDelay: `${index * 100}ms`, animationFillMode: 'forwards' }}
    >
      <div className="relative overflow-hidden">
        {hostel.images && hostel.images.length > 0 ? (
          <img 
            src={hostel.images[0]} 
            alt={hostel.name}
            className="w-full h-52 object-cover transition-transform duration-700 group-hover:scale-110"
            onError={(e) => {
              e.currentTarget.src = '/placeholder.svg';
            }}
          />
        ) : (
          <div className="w-full h-52 bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
            <Building2 className="h-16 w-16 text-muted-foreground/50" />
          </div>
        )}
        
        {/* Overlay gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Badge */}
        <Badge className="absolute top-3 right-3 bg-success text-success-foreground shadow-lg animate-bounce-subtle">
          {hostel.availableRooms} Available
        </Badge>
        
        {/* Price tag */}
        <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
          <div className="px-3 py-1.5 rounded-full bg-accent text-accent-foreground font-semibold text-sm shadow-glow-accent">
            From ₵{hostel.startingPrice.toLocaleString()}
          </div>
        </div>
      </div>
      
      <CardContent className="p-5">
        <div className="space-y-4">
          <div>
            <h3 className="font-display font-semibold text-lg text-foreground group-hover:text-primary transition-colors duration-300">
              {hostel.name}
            </h3>
            <div className="flex items-center text-muted-foreground text-sm mt-1.5 gap-1.5">
              <MapPin className="h-4 w-4 text-primary/70" />
              <span>{hostel.location}</span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
            {hostel.description}
          </p>

          <div className="flex items-center justify-between pt-2 border-t border-border/50">
            <div className="flex items-center gap-4">
              <div className="flex items-center text-sm text-muted-foreground gap-1">
                <Users className="h-4 w-4" />
                <span>{hostel.totalRooms} rooms</span>
              </div>
              <div className="flex items-center text-sm font-semibold text-accent gap-1">
                <Banknote className="h-4 w-4" />
                <span>₵{hostel.startingPrice.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <Button 
            onClick={() => onViewDetails(hostel.id)}
            className="w-full group/btn overflow-hidden relative"
            variant="default"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              View Details
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1" />
            </span>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};
