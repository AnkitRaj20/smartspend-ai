import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { useAuth } from "@/contexts/AuthContext";
import { useIsAdmin, useAllUsers, useAuditLogs, useUpdateUserRole, AppRole } from "@/hooks/useAdmin";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Users, Activity, Shield, Settings, Database, Mail, Pencil, Send, Zap } from "lucide-react";
import { format } from "date-fns";
import { SendEmailModal } from "@/components/admin/SendEmailModal";
import { EditUserModal } from "@/components/admin/EditUserModal";
import { EmailAuditDetails } from "@/components/admin/EmailAuditDetails";
import { WorkflowMonitoring } from "@/components/admin/WorkflowMonitoring";

const Admin = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { isAdmin, isSuperAdmin, isLoading: roleLoading } = useIsAdmin();
  const { data: users, isLoading: usersLoading } = useAllUsers();
  const { data: auditLogs, isLoading: logsLoading } = useAuditLogs();
  const updateRole = useUpdateUserRole();
  
  const [emailModalOpen, setEmailModalOpen] = useState(false);
  const [editUserModalOpen, setEditUserModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<{ id: string; email: string | null; full_name: string | null } | null>(null);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!roleLoading && !isAdmin) {
      navigate("/dashboard");
    }
  }, [isAdmin, roleLoading, navigate]);

  if (authLoading || roleLoading) {
    return (
      <AppSidebar>
        <main className="flex-1 p-6">
          <div className="flex items-center justify-center h-64">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </main>
      </AppSidebar>
    );
  }

  if (!isAdmin) {
    return null;
  }

  const handleRoleChange = (userId: string, role: AppRole) => {
    updateRole.mutate({ userId, role });
  };

  const handleEditUser = (u: { id: string; email: string | null; full_name: string | null }) => {
    setSelectedUser(u);
    setEditUserModalOpen(true);
  };

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case 'super_admin':
        return 'destructive';
      case 'admin':
        return 'default';
      default:
        return 'secondary';
    }
  };

  return (
    <AppSidebar>
      <main className="flex-1 p-6 overflow-auto">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-primary" />
            <div>
              <h1 className="text-3xl font-bold text-foreground">Admin Dashboard</h1>
              <p className="text-muted-foreground">
                Manage users, view logs, and configure system settings
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users?.length || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Admins</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {users?.filter(u => u.app_role === 'admin' || u.app_role === 'super_admin').length || 0}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent Actions</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{auditLogs?.length || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Free Plan Users</CardTitle>
                <Database className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {users?.filter(u => u.plan === 'free' || !u.plan).length || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="users" className="space-y-6">
            <TabsList>
              <TabsTrigger value="users" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Users
              </TabsTrigger>
              <TabsTrigger value="logs" className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Audit Logs
              </TabsTrigger>
              <TabsTrigger value="config" className="flex items-center gap-2">
                <Settings className="h-4 w-4" />
                Configuration
              </TabsTrigger>
              <TabsTrigger value="workflows" className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Workflows
              </TabsTrigger>
            </TabsList>

            {/* Users Tab */}
            <TabsContent value="users">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="h-5 w-5 text-primary" />
                        All Users
                      </CardTitle>
                      <CardDescription>
                        View and manage all registered users
                      </CardDescription>
                    </div>
                    <Button onClick={() => setEmailModalOpen(true)} className="gap-2">
                      <Send className="h-4 w-4" />
                      Send Email
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  {usersLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Name</TableHead>
                          <TableHead>Email</TableHead>
                          <TableHead>Role</TableHead>
                          <TableHead>Plan</TableHead>
                          <TableHead>Joined</TableHead>
                          <TableHead>Actions</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {users?.map((u) => (
                          <TableRow key={u.id}>
                            <TableCell className="font-medium">
                              {u.full_name || "—"}
                            </TableCell>
                            <TableCell className="flex items-center gap-2">
                              <Mail className="h-4 w-4 text-muted-foreground" />
                              {u.email || "—"}
                            </TableCell>
                            <TableCell>
                              <Badge variant={getRoleBadgeVariant(u.app_role)}>
                                {u.app_role}
                              </Badge>
                            </TableCell>
                            <TableCell>
                              <Badge variant="outline">
                                {u.plan || "free"}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-muted-foreground">
                              {u.created_at
                                ? format(new Date(u.created_at), "MMM d, yyyy")
                                : "—"}
                            </TableCell>
                            <TableCell className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleEditUser({ id: u.id, email: u.email, full_name: u.full_name })}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              {isSuperAdmin && (
                                <Select
                                  value={u.app_role}
                                  onValueChange={(value) =>
                                    handleRoleChange(u.id, value as AppRole)
                                  }
                                  disabled={u.id === user?.id}
                                >
                                  <SelectTrigger className="w-32">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="user">User</SelectItem>
                                    <SelectItem value="admin">Admin</SelectItem>
                                    <SelectItem value="super_admin">Super Admin</SelectItem>
                                  </SelectContent>
                                </Select>
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Audit Logs Tab */}
            <TabsContent value="logs">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    Audit Logs
                  </CardTitle>
                  <CardDescription>
                    Recent system activity and admin actions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {logsLoading ? (
                    <div className="flex justify-center py-8">
                      <Loader2 className="h-6 w-6 animate-spin" />
                    </div>
                  ) : auditLogs && auditLogs.length > 0 ? (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Timestamp</TableHead>
                          <TableHead>Action</TableHead>
                          <TableHead>Entity Type</TableHead>
                          <TableHead>Entity ID</TableHead>
                          <TableHead>Details</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {auditLogs.map((log) => (
                          <TableRow key={log.id}>
                            <TableCell className="text-muted-foreground">
                              {format(new Date(log.created_at), "MMM d, yyyy HH:mm")}
                            </TableCell>
                            <TableCell>
                              <Badge variant={log.action === "send_email" ? "default" : "outline"}>
                                {log.action}
                              </Badge>
                            </TableCell>
                            <TableCell>{log.entity_type}</TableCell>
                            <TableCell className="font-mono text-xs">
                              {log.entity_id ? log.entity_id.slice(0, 8) + "..." : "—"}
                            </TableCell>
                            <TableCell className="max-w-md">
                              {log.action === "send_email" && log.details ? (
                                <EmailAuditDetails details={log.details as any} />
                              ) : log.details ? (
                                <span className="text-muted-foreground text-sm truncate block">
                                  {JSON.stringify(log.details)}
                                </span>
                              ) : (
                                "—"
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No audit logs yet
                    </p>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Configuration Tab */}
            <TabsContent value="config">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5 text-primary" />
                    System Configuration
                  </CardTitle>
                  <CardDescription>
                    View current system configuration and settings
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Database</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Provider</span>
                          <span>Lovable Cloud</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tables</span>
                          <span>12</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">RLS</span>
                          <Badge variant="default" className="text-xs">Enabled</Badge>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Authentication</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Method</span>
                          <span>Email/Password</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Auto Confirm</span>
                          <Badge variant="default" className="text-xs">Enabled</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Total Users</span>
                          <span>{users?.length || 0}</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Security</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Row Level Security</span>
                          <Badge variant="default" className="text-xs">Active</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Role-Based Access</span>
                          <Badge variant="default" className="text-xs">Active</Badge>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Super Admins</span>
                          <span>{users?.filter(u => u.app_role === 'super_admin').length || 0}</span>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardHeader>
                        <CardTitle className="text-sm">Email Configuration</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Registered Emails</span>
                          <span>{users?.filter(u => u.email).length || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Email Domains</span>
                          <span>
                            {new Set(users?.map(u => u.email?.split('@')[1]).filter(Boolean)).size || 0}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Workflows Tab */}
            <TabsContent value="workflows">
              <WorkflowMonitoring auditLogs={auditLogs} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      
      <SendEmailModal
        open={emailModalOpen}
        onOpenChange={setEmailModalOpen}
        users={users || []}
      />
      
      <EditUserModal
        open={editUserModalOpen}
        onOpenChange={setEditUserModalOpen}
        user={selectedUser}
      />
    </AppSidebar>
  );
};

export default Admin;
