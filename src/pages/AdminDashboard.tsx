import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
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
import { useToast } from '@/hooks/use-toast';
import { Users, DollarSign, TrendingUp, Activity, Shield, Trash2, Search, Download, CheckCircle2, XCircle, Ban, Plus, AlertCircle } from 'lucide-react';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { NotificationBell } from '@/components/NotificationBell';
import { ThemeToggle } from '@/components/ThemeToggle';
import api from '@/services/api';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [logs, setLogs] = useState([]);
  const [health, setHealth] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [promoCodes, setPromoCodes] = useState([]);
  const [errorLogs, setErrorLogs] = useState([]);
  const [aiLogs, setAiLogs] = useState([]);
  
  const [search, setSearch] = useState('');
  const [planFilter, setPlanFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    fetchData();
  }, [page, search, planFilter, statusFilter, activeTab]);

  const fetchData = async () => {
    try {
      const promises = [
        api.get('/admin/stats'),
        api.get(`/admin/users?page=${page}&search=${search}&plan=${planFilter === 'all' ? '' : planFilter}&status=${statusFilter === 'all' ? '' : statusFilter}`),
        api.get('/admin/logs?limit=20'),
        api.get('/admin/health')
      ];

      if (activeTab === 'announcements') promises.push(api.get('/admin/announcements'));
      if (activeTab === 'promo') promises.push(api.get('/admin/promo-codes'));
      if (activeTab === 'errors') promises.push(api.get('/admin/error-logs'));
      if (activeTab === 'ai-logs') promises.push(api.get('/admin/ai-logs'));

      const results = await Promise.all(promises);
      
      setStats(results[0].data.data);
      setUsers(results[1].data.data);
      setLogs(results[2].data.data);
      setHealth(results[3].data.data);

      let idx = 4;
      if (activeTab === 'announcements') setAnnouncements(results[idx++].data.data);
      if (activeTab === 'promo') setPromoCodes(results[idx++].data.data);
      if (activeTab === 'errors') setErrorLogs(results[idx++].data.data);
      if (activeTab === 'ai-logs') setAiLogs(results[idx++].data.data);

    } catch (error) {
      if (error.response?.status === 403) {
        toast({ title: 'Access Denied', variant: 'destructive' });
        navigate('/dashboard');
      }
    } finally {
      setLoading(false);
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

  const updateStatus = async (userId, status) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { status });
      toast({ title: 'User status updated' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const updatePlan = async (userId, plan) => {
    try {
      await api.patch(`/admin/users/${userId}/plan`, { plan });
      toast({ title: 'User plan updated' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const toggleAdmin = async (userId) => {
    try {
      await api.patch(`/admin/users/${userId}/admin`);
      toast({ title: 'Admin status updated' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const deleteUser = async (userId) => {
    if (!confirm('Delete this user and all their data?')) return;
    try {
      await api.delete(`/admin/users/${userId}`);
      toast({ title: 'User deleted' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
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

  const createPromoCode = async (data) => {
    try {
      await api.post('/admin/promo-codes', data);
      toast({ title: 'Promo code created' });
      fetchData();
    } catch (error) {
      toast({ title: 'Error', variant: 'destructive' });
    }
  };

  const getStatusBadge = (status) => {
    const config = {
      active: { variant: 'default', icon: CheckCircle2 },
      inactive: { variant: 'secondary', icon: XCircle },
      blocked: { variant: 'destructive', icon: Ban }
    }[status] || { variant: 'default', icon: CheckCircle2 };
    const Icon = config.icon;
    return <Badge variant={config.variant} className="gap-1"><Icon className="h-3 w-3" />{status}</Badge>;
  };

  const getPlanBadge = (plan) => {
    const colors = {
      free: 'bg-gray-100 text-gray-800',
      pro: 'bg-blue-100 text-blue-800',
      premium: 'bg-purple-100 text-purple-800',
      family: 'bg-green-100 text-green-800'
    };
    return <Badge className={colors[plan]}>{plan}</Badge>;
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
          <div className="w-full overflow-x-auto pb-2">
            <TabsList className="inline-flex min-w-max w-full justify-start h-12 p-1 items-center bg-muted/50 rounded-lg">
              <TabsTrigger value="users" className="px-4 py-2">Users</TabsTrigger>
              <TabsTrigger value="announcements" className="px-4 py-2">Announcements</TabsTrigger>
              <TabsTrigger value="promo" className="px-4 py-2">Promo Codes</TabsTrigger>
              <TabsTrigger value="errors" className="px-4 py-2">Error Logs</TabsTrigger>
              <TabsTrigger value="ai-logs" className="px-4 py-2">AI Logs</TabsTrigger>
              <TabsTrigger value="logs" className="px-4 py-2">Activity</TabsTrigger>
              <TabsTrigger value="health" className="px-4 py-2">Health</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="users">
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center mb-4">
                  <CardTitle>User Management</CardTitle>
                  <Button size="sm" onClick={exportUsers} variant="outline">
                    <Download className="h-4 w-4 mr-2" />Export
                  </Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-8" />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                      <SelectItem value="blocked">Blocked</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={planFilter} onValueChange={setPlanFilter}>
                    <SelectTrigger><SelectValue placeholder="Plan" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Plans</SelectItem>
                      <SelectItem value="free">Free</SelectItem>
                      <SelectItem value="pro">Pro</SelectItem>
                      <SelectItem value="premium">Premium</SelectItem>
                      <SelectItem value="family">Family</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Plan</TableHead>
                      <TableHead>Expenses</TableHead>
                      <TableHead>Joined</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.users?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{user.full_name}</div>
                            <div className="text-sm text-muted-foreground">{user.email}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Select value={user.status} onValueChange={(s) => updateStatus(user.id, s)}>
                            <SelectTrigger className="w-[130px]">
                              <SelectValue>{getStatusBadge(user.status)}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="active">Active</SelectItem>
                              <SelectItem value="inactive">Inactive</SelectItem>
                              <SelectItem value="blocked">Blocked</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Select value={user.plan} onValueChange={(p) => updatePlan(user.id, p)}>
                            <SelectTrigger className="w-[120px]">
                              <SelectValue>{getPlanBadge(user.plan)}</SelectValue>
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="free">Free</SelectItem>
                              <SelectItem value="pro">Pro</SelectItem>
                              <SelectItem value="premium">Premium</SelectItem>
                              <SelectItem value="family">Family</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>{user.expense_count}</TableCell>
                        <TableCell>{new Date(user.created_at).toLocaleDateString()}</TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant={user.is_admin ? "default" : "outline"} onClick={() => toggleAdmin(user.id)}>
                              <Shield className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="destructive" onClick={() => deleteUser(user.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                <div className="flex justify-between items-center mt-4">
                  <div className="text-sm text-muted-foreground">
                    Showing {users.users?.length || 0} of {users.total}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>Previous</Button>
                    <div className="flex items-center px-3 text-sm">Page {page}</div>
                    <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={users.users?.length < 20}>Next</Button>
                  </div>
                </div>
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

          <TabsContent value="errors">
            <Card>
              <CardHeader><CardTitle>Error Logs</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Error</TableHead>
                      <TableHead>Endpoint</TableHead>
                      <TableHead>User</TableHead>
                      <TableHead>Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {errorLogs.logs?.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell className="max-w-xs truncate">{log.error_message}</TableCell>
                        <TableCell>{log.endpoint}</TableCell>
                        <TableCell>{log.user_email || '-'}</TableCell>
                        <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="ai-logs">
            <Card>
              <CardHeader><CardTitle>AI Usage Logs</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Task Type</TableHead>
                      <TableHead>Tokens (In/Out)</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Error</TableHead>
                      <TableHead>Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {aiLogs?.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>{log.user_email || '-'}</TableCell>
                        <TableCell>{log.task_type}</TableCell>
                        <TableCell>{log.input_tokens} / {log.output_tokens}</TableCell>
                        <TableCell>
                          <Badge variant={log.status === 'success' ? 'default' : 'destructive'}>
                            {log.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{log.error_message || '-'}</TableCell>
                        <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="logs">
            <Card>
              <CardHeader><CardTitle>Activity Logs</CardTitle></CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Resource</TableHead>
                      <TableHead>IP Address</TableHead>
                      <TableHead>Time</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.logs?.map((log) => (
                      <TableRow key={log.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{log.user_name || 'System'}</div>
                            <div className="text-sm text-muted-foreground">{log.user_email || '-'}</div>
                          </div>
                        </TableCell>
                        <TableCell><Badge>{log.action}</Badge></TableCell>
                        <TableCell>
                          {log.resource_type && (
                            <span className="text-sm">{log.resource_type}</span>
                          )}
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">{log.ip_address || '-'}</TableCell>
                        <TableCell>{new Date(log.created_at).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="health">
            <Card>
              <CardHeader><CardTitle>System Health</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Database</h3>
                  <p>Size: {health?.database.sizeFormatted}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Tables</h3>
                  <p>Users: {health?.tables.users}</p>
                  <p>Expenses: {health?.tables.expenses}</p>
                  <p>Groups: {health?.tables.groups}</p>
                </div>
                <div>
                  <h3 className="font-semibold mb-2">Server</h3>
                  <p>Uptime: {(health?.uptime / 3600).toFixed(2)} hours</p>
                  <p>Memory: {(health?.memory.heapUsed / 1024 / 1024).toFixed(2)} MB</p>
                </div>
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

export default AdminDashboard;
