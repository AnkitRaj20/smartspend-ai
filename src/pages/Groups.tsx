import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Users, ChevronRight, Archive, UserPlus2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useGroups } from "@/hooks/useGroups";
import { CreateGroupModal } from "@/components/groups/CreateGroupModal";
import { JoinGroupModal } from "@/components/groups/JoinGroupModal";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EmptyState } from "@/components/EmptyState";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";

export default function Groups() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: groups = [], isLoading } = useGroups();
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [joinModalOpen, setJoinModalOpen] = useState(false);

  if (!user) {
    navigate("/login");
    return null;
  }

  const activeGroups = groups.filter(g => !g.is_archived);
  const archivedGroups = groups.filter(g => g.is_archived);

  const GroupCard = ({ group, isArchived = false }: { group: typeof groups[0], isArchived?: boolean }) => (
    <Link key={group.id} to={`/groups/${group.id}`}>
      <div className={`bg-white dark:bg-[#111111] rounded-[24px] border border-black/5 dark:border-white/5 hover:shadow-md transition-shadow cursor-pointer ${isArchived ? 'opacity-70' : ''}`}>
        <div className="p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${isArchived ? 'bg-muted' : 'bg-primary/10'}`}>
              {isArchived ? (
                <Archive className="w-6 h-6 text-muted-foreground" />
              ) : (
                <Users className="w-6 h-6 text-primary" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-medium text-foreground">{group.name}</h3>
                {isArchived && (
                  <Badge variant="secondary" className="text-xs">Archived</Badge>
                )}
              </div>
              {group.description && (
                <p className="text-sm text-muted-foreground line-clamp-1">
                  {group.description}
                </p>
              )}
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-muted-foreground" />
        </div>
      </div>
    </Link>
  );

  return (
    <AppSidebar>
      {/* Header */}
      <header className="glass border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <h1 className="font-display text-xl font-bold text-foreground">Groups</h1>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />
            </div>
            <Button variant="outline" onClick={() => setJoinModalOpen(true)} className="rounded-full hover:scale-95 transition-transform">
              <UserPlus2 className="w-4 h-4 sm:mr-2" />
              <span className="hidden sm:inline">Join</span>
            </Button>
            <Button variant="primary-action" onClick={() => setCreateModalOpen(true)} className="gap-2">
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">New Group</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="max-w-4xl mx-auto space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : groups.length === 0 ? (
            <EmptyState
              icon={<Users className="w-16 h-16" />}
              title="No Groups Yet"
              description="Create groups to split expenses with roommates, friends, or family. Track who owes what and settle balances easily."
              action={{
                label: "Create Your First Group",
                onClick: () => setCreateModalOpen(true),
                icon: <Plus />,
              }}
              secondaryAction={{
                label: "Join Existing Group",
                onClick: () => setJoinModalOpen(true),
              }}
              tip="Great for: Roommate expenses, trip planning, shared subscriptions, family budgets"
            />
          ) : (
            <Tabs defaultValue="active" className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-4">
                <TabsTrigger value="active">
                  Active ({activeGroups.length})
                </TabsTrigger>
                <TabsTrigger value="archived">
                  Archived ({archivedGroups.length})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="active">
                {activeGroups.length === 0 ? (
                  <div className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/5 rounded-[24px]">
                    <div className="p-8 text-center">
                      <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        <Users className="w-8 h-8 text-primary" />
                      </div>
                      <h3 className="font-display text-lg font-semibold mb-2 text-foreground">No active groups</h3>
                      <p className="text-muted-foreground mb-4">
                        All your groups are archived. Create a new group or restore an archived one.
                      </p>
                      <Button onClick={() => setCreateModalOpen(true)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Create Group
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {activeGroups.map((group) => (
                      <GroupCard key={group.id} group={group} />
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="archived">
                {archivedGroups.length === 0 ? (
                  <div className="bg-white dark:bg-[#111111] border border-black/5 dark:border-white/5 rounded-[24px]">
                    <div className="p-8 text-center">
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                        <Archive className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="font-display text-lg font-semibold mb-2 text-foreground">No archived groups</h3>
                      <p className="text-muted-foreground">
                        Groups you archive will appear here.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="grid gap-3">
                    {archivedGroups.map((group) => (
                      <GroupCard key={group.id} group={group} isArchived />
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>

      <CreateGroupModal open={createModalOpen} onOpenChange={setCreateModalOpen} />
      <JoinGroupModal open={joinModalOpen} onOpenChange={setJoinModalOpen} />
    </AppSidebar>
  );
}
