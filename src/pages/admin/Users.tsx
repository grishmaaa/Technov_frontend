import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, Edit, Loader2, Shield, Search } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";

interface User {
  id: string;
  email: string;
  plan: "basic" | "elite";
  credits: number;
  role: "user" | "admin";
  createdAt: string;
}

// Mock data for UI preview
const MOCK_USERS: User[] = [
  { id: "1", email: "admin@aicinema.io", plan: "elite", credits: 500, role: "admin", createdAt: "2024-12-01T10:00:00Z" },
  { id: "2", email: "john.doe@example.com", plan: "basic", credits: 50, role: "user", createdAt: "2024-12-15T14:30:00Z" },
  { id: "3", email: "jane.smith@example.com", plan: "elite", credits: 320, role: "user", createdAt: "2025-01-02T09:15:00Z" },
  { id: "4", email: "filmmaker@studio.com", plan: "basic", credits: 0, role: "user", createdAt: "2024-11-20T16:45:00Z" },
  { id: "5", email: "creator@youtube.com", plan: "elite", credits: 150, role: "user", createdAt: "2024-10-05T11:00:00Z" },
  { id: "6", email: "director@hollywood.com", plan: "basic", credits: 25, role: "user", createdAt: "2025-01-01T08:00:00Z" },
];

const USE_MOCK_DATA = true; // Set to false when backend is ready

export default function AdminUsers() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Edit modal state
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [editPlan, setEditPlan] = useState<"basic" | "elite">("basic");
  const [editCredits, setEditCredits] = useState(0);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    checkAdminAndFetchUsers();
  }, []);

  const checkAdminAndFetchUsers = async () => {
    // Use mock data for UI preview
    if (USE_MOCK_DATA) {
      setIsAdmin(true);
      setUsers(MOCK_USERS);
      setIsLoading(false);
      return;
    }

    try {
      // First check if user is admin
      const meResponse = await api.get('/auth/me');
      if (meResponse.data.role !== 'admin') {
        toast({
          variant: "destructive",
          title: "Access denied",
          description: "You don't have permission to view this page.",
        });
        navigate('/dashboard');
        return;
      }
      setIsAdmin(true);

      // Fetch all users
      const usersResponse = await api.get('/admin/users');
      setUsers(usersResponse.data);
    } catch (error: any) {
      console.error("Failed to fetch users:", error);
      if (error.response?.status === 403) {
        toast({
          variant: "destructive",
          title: "Access denied",
          description: "You don't have permission to view this page.",
        });
        navigate('/dashboard');
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: "Failed to load users.",
        });
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setEditPlan(user.plan);
    setEditCredits(user.credits);
    setEditDialogOpen(true);
  };

  const handleSaveChanges = async () => {
    if (!selectedUser) return;
    setIsSaving(true);

    try {
      await api.put(`/admin/users/${selectedUser.id}`, {
        plan: editPlan,
        credits: editCredits,
      });

      // Update local state
      setUsers(users.map(u => 
        u.id === selectedUser.id 
          ? { ...u, plan: editPlan, credits: editCredits }
          : u
      ));

      toast({
        title: "User updated",
        description: `${selectedUser.email} has been updated successfully.`,
      });
      setEditDialogOpen(false);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Update failed",
        description: error.response?.data?.error || "Failed to update user.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const filteredUsers = users.filter(user =>
    user.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isAdmin && !isLoading) {
    return null;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center">
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-2xl font-display font-bold">User Management</h1>
            <p className="text-muted-foreground mt-1">Manage all users and their subscriptions</p>
          </div>
        </div>
        <Badge variant="default" className="text-sm">
          <Users className="h-4 w-4 mr-1" />
          {users.length} Users
        </Badge>
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by email..."
          className="pl-9"
          variant="glass"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Users Table */}
      <Card variant="glass">
        <CardHeader>
          <CardTitle className="text-lg">All Users</CardTitle>
          <CardDescription>View and manage user accounts, plans, and credits</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 flex-1" />
                  <Skeleton className="h-10 w-20" />
                  <Skeleton className="h-10 w-20" />
                  <Skeleton className="h-10 w-16" />
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border overflow-hidden overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-secondary/50">
                    <TableHead>User Email</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Credits</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                        {searchQuery ? `No users found matching "${searchQuery}"` : "No users found"}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow key={user.id} className="hover:bg-secondary/30 transition-colors">
                        <TableCell className="font-medium">{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={user.plan === "elite" ? "default" : "secondary"}>
                            {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>{user.credits}</TableCell>
                        <TableCell>
                          <Badge variant={user.role === "admin" ? "warning" : "outline"}>
                            {user.role}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditUser(user)}
                            className="focus-ring"
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit User Dialog */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update plan and credits for {selectedUser?.email}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="plan">Plan</Label>
              <Select value={editPlan} onValueChange={(v) => setEditPlan(v as "basic" | "elite")}>
                <SelectTrigger id="plan">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="basic">Basic</SelectItem>
                  <SelectItem value="elite">Elite</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="credits">Credits</Label>
              <Input
                id="credits"
                type="number"
                min={0}
                value={editCredits}
                onChange={(e) => setEditCredits(parseInt(e.target.value) || 0)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="hero" onClick={handleSaveChanges} disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
