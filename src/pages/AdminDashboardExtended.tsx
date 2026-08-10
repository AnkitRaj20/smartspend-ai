import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Users, DollarSign, TrendingUp, Activity, Download, Plus } from 'lucide-react';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '@/services/api';

const AdminDashboardExtended = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [featureFlags, setFeatureFlags] = useState([]);
  const [promoCodes, setPromoCodes] = useState([]);
  const [health, setHealth] = useState(null);
  
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const promises = [
        api.get('/admin/stats'),
        api.get('/admin/users?page=1'),
        api.get('/admin/health')
      ];

      if (activeTab === 'analytics') promises.push(api.get('/admin/analytics?days=30'));
      if (activeTab === 'announcements') promises.push(api.get('/admin/announcements'));
      if (activeTab === 'features') promises.push(api.get('/admin/feature-flags'));
      if (activeTab === 'promo') promises.push(api.get('/admin/promo-codes'));

      const results = await Promise.all(promises);
      
      setStats(results[0].data.data);
      setUsers(results[1].data.data);
      setHealth(results[2].data.data);

      let idx = 3;
      if (activeTab === 'analytics') setAnalytics(results[idx++].data.data);
      if (activeTab === 'announcements') setAnnouncements(results[idx++].data.data);
      if (activeTab === 'features') setFeatureFlags(results[idx++].data.data);
      if (activeTab === 'promo') setPromoCodes(results[idx++].data.data);

    } catch (error) {
      if (error.response?.status === 403) {
        toast({ title: 'Access Denied', variant: 'destructive' });
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
    }
  };

  const createAnnouncement = async (data) => {
    try {
      await api.post('/admin/announcements', data);
      toast({ title: 'Announcement created' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const createFeatureFlag = async (data) => {
    try {
      await api.post('/admin/feature-flags', data);
      toast({ title: 'Feature flag created' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const createPromoCode = async (data) => {
    try {
      await api.post('/admin/promo-codes', data);
      toast({ title: 'Promo code created' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const bulkUpdate = async (action, value) => {
    if (!selectedUsers || selectedUsers.length === 0) {
      toast({ title: 'Select users first', variant: 'destructive' });
      return;
    }
    if (!value) {
      toast({ title: 'Select a value', variant: 'destructive' });
      return;
    }
    try {
      await api.post('/admin/users/bulk-update', { userIds: selectedUsers, action, value });
      toast({ title: `${selectedUsers.length} users updated` });
      setSelectedUsers([]);
      fetchData();
    } catch (error) {
      toast({ title: error.response?.data?.message || 'Error', variant: 'destructive' });
    }
  };

  const exportUsers = async () => {
    try {
      const res = await api.get('/admin/users/export');
      const csv = convertToCSV(res.data.data);
      downloadCSV(csv, 'users-export.csv');
      toast({ title: 'Users exported' });
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const convertToCSV = (data) => {
    const headers = Object.keys(data[0]).join(',');
    const rows = data.map(row => Object.values(row).join(','));
    return [headers, ...rows].join('\n');
  };

  const downloadCSV = (csv, filename) => {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>
  );

  return (
    <AppSidebar>
      <header className="glass border-b border-border safe-top">
        <div className="flex items-center justify-between p-4 container-mobile">
          <div>
            <h1 className="font-display text-responsive-xl font-bold text-foreground">Admin Dashboard</h1>
            <p className="text-responsive-xs text-muted-foreground">Manage your SaaS platform</p>
          </div>
          <div className="hidden lg:flex items-center gap-2">
            <ThemeToggle />
            <NotificationBell />
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-6 space-y-6 overflow-auto pb-20 md:pb-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <Card className="card-interactive">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Users</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.users.total}</div>
              <p className="text-xs text-muted-foreground">+{stats?.users.new} this month</p>
            </CardContent>
          </Card>

          <Card className="card-interactive">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{stats?.revenue.total.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground">From subscriptions</p>
            </CardContent>
          </Card>

          <Card className="card-interactive">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.expenses.total}</div>
              <p className="text-xs text-muted-foreground">₹{stats?.expenses.totalAmount.toFixed(2)}</p>
            </CardContent>
          </Card>

          <Card className="card-interactive">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">System Health</CardTitle>
              <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{health?.database.sizeFormatted}</div>
              <p className="text-xs text-muted-foreground">Database size</p>
            </CardContent>
          </Card>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-5">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="announcements">Announce</TabsTrigger>
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="promo">Promo</TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <CardTitle>User Management</CardTitle>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={exportUsers}><Download className="h-4 w-4 mr-2" />Export</Button>
                    {selectedUsers.length > 0 && (
                      <Badge variant="secondary">{selectedUsers.length} selected</Badge>
                    )}
                  </div>
                </div>
                {selectedUsers.length > 0 && (
                  <div className="flex gap-2 mt-2">
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" onClick={() => bulkUpdate('status', 'active')}>Set Active</Button>
                      <Button size="sm" variant="outline" onClick={() => bulkUpdate('status', 'inactive')}>Set Inactive</Button>
                      <Button size="sm" variant="outline" onClick={() => bulkUpdate('status', 'blocked')}>Block</Button>
                    </div>
                    <div className="flex gap-1">
                      <Button size="sm" variant="outline" onClick={() => bulkUpdate('plan', 'free')}>Free</Button>
                      <Button size="sm" variant="outline" onClick={() => bulkUpdate('plan', 'pro')}>Pro</Button>
                      <Button size="sm" variant="outline" onClick={() => bulkUpdate('plan', 'premium')}>Premium</Button>
                    </div>
                  </div>
                )}
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead><Checkbox onCheckedChange={(checked) => {
                        if (checked) setSelectedUsers(users.users?.map(u => u.id) || []);
                        else setSelectedUsers([]);
                      }} /></TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Plan</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.users?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <Checkbox 
                            checked={selectedUsers.includes(user.id)}
                            onCheckedChange={(checked) => {
                              if (checked) setSelectedUsers([...selectedUsers, user.id]);
                              else setSelectedUsers(selectedUsers.filter(id => id !== user.id));
                            }}
                          />
                        </TableCell>
                        <TableCell>{user.email}</TableCell>
                        <TableCell><Badge>{user.status}</Badge></TableCell>
                        <TableCell><Badge variant="outline">{user.plan}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics">
            <Card>
              <CardHeader><CardTitle>User Growth (Last 30 Days)</CardTitle></CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analytics?.userGrowth || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#8884d8" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="announcements">
            <Card>
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle>Announcements</CardTitle>
                  <AnnouncementDialog onCreate={createAnnouncement} />
                </div>
              </CardHeader>
              <CardContent>
                {announcements.map(a => (
                  <div key={a.id} className="p-4 border rounded mb-2">
                    <h3 className="font-bold">{a.title}</h3>
                    <p className="text-sm">{a.message}</p>
                    <Badge>{a.type}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features">
            <Card>
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle>Feature Flags</CardTitle>
                  <FeatureFlagDialog onCreate={createFeatureFlag} />
                </div>
              </CardHeader>
              <CardContent>
                {featureFlags.map(f => (
                  <div key={f.id} className="flex justify-between items-center p-3 border rounded mb-2">
                    <div>
                      <h3 className="font-bold">{f.name}</h3>
                      <p className="text-sm text-muted-foreground">{f.description}</p>
                    </div>
                    <Badge variant={f.is_enabled ? "default" : "secondary"}>
                      {f.is_enabled ? 'Enabled' : 'Disabled'}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="promo">
            <Card>
              <CardHeader>
                <div className="flex justify-between">
                  <CardTitle>Promo Codes</CardTitle>
                  <PromoCodeDialog onCreate={createPromoCode} />
                </div>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Code</TableHead>
                      <TableHead>Discount</TableHead>
                      <TableHead>Uses</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {promoCodes.map(p => (
                      <TableRow key={p.id}>
                        <TableCell className="font-mono">{p.code}</TableCell>
                        <TableCell>{p.discount_type === 'percentage' ? `${p.discount_value}%` : `₹${p.discount_value}`}</TableCell>
                        <TableCell>{p.current_uses}/{p.max_uses || '∞'}</TableCell>
                        <TableCell><Badge variant={p.is_active ? "default" : "secondary"}>{p.is_active ? 'Active' : 'Inactive'}</Badge></TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </AppSidebar>
  );
};

const AnnouncementDialog = ({ onCreate }) => {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ title: '', message: '', type: 'info', targetUsers: 'all' });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-2" />New</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Create Announcement</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div><Label>Title</Label><Input value={data.title} onChange={e => setData({...data, title: e.target.value})} /></div>
          <div><Label>Message</Label><Textarea value={data.message} onChange={e => setData({...data, message: e.target.value})} /></div>
          <div><Label>Type</Label>
            <Select value={data.type} onValueChange={v => setData({...data, type: v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="warning">Warning</SelectItem>
                <SelectItem value="success">Success</SelectItem>
                <SelectItem value="error">Error</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={() => { onCreate(data); setOpen(false); }}>Create</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const FeatureFlagDialog = ({ onCreate }) => {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ name: '', description: '', isEnabled: false });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-2" />New</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Create Feature Flag</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div><Label>Name</Label><Input value={data.name} onChange={e => setData({...data, name: e.target.value})} /></div>
          <div><Label>Description</Label><Input value={data.description} onChange={e => setData({...data, description: e.target.value})} /></div>
          <Button onClick={() => { onCreate(data); setOpen(false); }}>Create</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const PromoCodeDialog = ({ onCreate }) => {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState({ code: '', discountType: 'percentage', discountValue: 0, maxUses: 100 });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button size="sm"><Plus className="h-4 w-4 mr-2" />New</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Create Promo Code</DialogTitle></DialogHeader>
        <div className="space-y-4">
          <div><Label>Code</Label><Input value={data.code} onChange={e => setData({...data, code: e.target.value.toUpperCase()})} /></div>
          <div><Label>Type</Label>
            <Select value={data.discountType} onValueChange={v => setData({...data, discountType: v})}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="percentage">Percentage</SelectItem>
                <SelectItem value="fixed">Fixed Amount</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div><Label>Value</Label><Input type="number" value={data.discountValue} onChange={e => setData({...data, discountValue: parseFloat(e.target.value)})} /></div>
          <div><Label>Max Uses</Label><Input type="number" value={data.maxUses} onChange={e => setData({...data, maxUses: parseInt(e.target.value)})} /></div>
          <Button onClick={() => { onCreate(data); setOpen(false); }}>Create</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AdminDashboardExtended;
