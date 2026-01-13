import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Header } from '@/components/Header';
import { AddHostelModal } from '@/components/AddHostelModal';
import { EditHostelModal } from '@/components/EditHostelModal';
import { Building2, Users, MapPin, Plus, Edit2, Trash2, Eye } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Hostel } from '@/types/hostel';
import { supabase } from '@/integrations/supabase/client';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [hostels, setHostels] = useState<Hostel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedHostel, setSelectedHostel] = useState<Hostel | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editModalMode, setEditModalMode] = useState<'view' | 'edit'>('view');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [hostelToDelete, setHostelToDelete] = useState<string | null>(null);

  useEffect(() => {
    checkAuth();
  }, [navigate]);

  useEffect(() => {
    fetchHostels();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/admin');
      return;
    }

    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id)
      .eq('role', 'admin')
      .single();

    if (!roleData) {
      navigate('/admin');
    }
  };

  const fetchHostels = async () => {
    try {
      setLoading(true);
      
      // Optimized single query with JOIN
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
        description: 'Failed to load hostels.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const totalRooms = hostels.reduce((sum, hostel) => sum + hostel.totalRooms, 0);
  const totalAvailable = hostels.reduce((sum, hostel) => sum + hostel.availableRooms, 0);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({
      title: 'Logged Out',
      description: 'You have been successfully logged out.',
    });
    navigate('/admin');
  };

  const handleEditHostel = (hostelId: string) => {
    const hostel = hostels.find(h => h.id === hostelId);
    if (hostel) {
      setSelectedHostel(hostel);
      setEditModalMode('edit');
      setEditModalOpen(true);
    }
  };

  const handleDeleteHostel = (hostelId: string) => {
    setHostelToDelete(hostelId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!hostelToDelete) return;

    try {
      const { error } = await supabase
        .from('hostels')
        .delete()
        .eq('id', hostelToDelete);

      if (error) throw error;

      toast({
        title: 'Success',
        description: 'Hostel deleted successfully.',
      });

      fetchHostels();
    } catch (error) {
      console.error('Error deleting hostel:', error);
      toast({
        title: 'Error',
        description: 'Failed to delete hostel.',
        variant: 'destructive',
      });
    } finally {
      setDeleteDialogOpen(false);
      setHostelToDelete(null);
    }
  };

  const handleViewDetails = (hostelId: string) => {
    const hostel = hostels.find(h => h.id === hostelId);
    if (hostel) {
      setSelectedHostel(hostel);
      setEditModalMode('view');
      setEditModalOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage hostels and student accommodation</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Logout
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Hostels</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{hostels.length}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Rooms</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalRooms}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Available Rooms</CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-success">{totalAvailable}</div>
            </CardContent>
          </Card>
        </div>

        {/* Hostels Management */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Hostels Management</CardTitle>
                <CardDescription>Manage all registered hostels</CardDescription>
              </div>
              <AddHostelModal
                trigger={
                  <Button className="flex items-center space-x-2">
                    <Plus className="h-4 w-4" />
                    <span>Add New Hostel</span>
                  </Button>
                }
              />
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-center text-muted-foreground">Loading...</p>
            ) : (
              <div className="space-y-4">
                {hostels.map((hostel) => (
                <div key={hostel.id} className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div className="flex items-center space-x-4">
                    {hostel.images && hostel.images.length > 0 ? (
                      <img 
                        src={hostel.images[0]} 
                        alt={hostel.name}
                        className="w-16 h-16 object-cover rounded-lg"
                        onError={(e) => {
                          e.currentTarget.src = '/placeholder.svg';
                        }}
                      />
                    ) : (
                      <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center">
                        <Building2 className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <h3 className="font-semibold text-foreground">{hostel.name}</h3>
                      <p className="text-sm text-muted-foreground">{hostel.location}</p>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm">₵{hostel.startingPrice}+ per month</span>
                        <Badge variant={hostel.availableRooms > 0 ? "default" : "secondary"}>
                          {hostel.availableRooms} available
                        </Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleViewDetails(hostel.id)}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleEditHostel(hostel.id)}
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => handleDeleteHostel(hostel.id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit/View Hostel Modal */}
        <EditHostelModal
          hostel={selectedHostel}
          open={editModalOpen}
          onOpenChange={(open) => {
            setEditModalOpen(open);
            if (!open) fetchHostels();
          }}
          mode={editModalMode}
        />

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This action cannot be undone. This will permanently delete the hostel
                and all associated room types.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
};

export default AdminDashboard;