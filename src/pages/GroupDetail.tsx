import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Plus, UserPlus, Users, Trash2, Archive, ArchiveRestore, Share2, BarChart3, Upload, Pencil, LogOut } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useGroup, useGroupMembers, useDeleteGroup, useRemoveGroupMember, useArchiveGroup, useUnarchiveGroup, getMemberDisplayName, GroupMember } from "@/hooks/useGroups";
import { AddMemberModal } from "@/components/groups/AddMemberModal";
import { AddGroupExpenseModal } from "@/components/groups/AddGroupExpenseModal";
import { SettleUpModal } from "@/components/groups/SettleUpModal";
import { GroupBalanceSummary } from "@/components/groups/GroupBalanceSummary";
import { GroupExpensesList } from "@/components/groups/GroupExpensesList";
import { ShareInviteModal } from "@/components/groups/ShareInviteModal";
import { GroupAnalytics } from "@/components/groups/GroupAnalytics";
import { ImportExpensesModal } from "@/components/groups/ImportExpensesModal";
import { EditMemberModal } from "@/components/groups/EditMemberModal";
import { GroupDebugPanel } from "@/components/groups/GroupDebugPanel";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { NotificationBell } from "@/components/NotificationBell";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function GroupDetail() {
  const { groupId } = useParams<{ groupId: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: group, isLoading: groupLoading } = useGroup(groupId);
  const { data: members = [] } = useGroupMembers(groupId);
  const deleteGroup = useDeleteGroup();
  const removeMember = useRemoveGroupMember();
  const archiveGroup = useArchiveGroup();
  const unarchiveGroup = useUnarchiveGroup();

  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [settleUpOpen, setSettleUpOpen] = useState(false);
  const [shareInviteOpen, setShareInviteOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editMemberOpen, setEditMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<GroupMember | null>(null);
  const [settleAmount, setSettleAmount] = useState<number>();
  const [settleToMemberId, setSettleToMemberId] = useState<string>();

  if (!user) {
    navigate("/login");
    return null;
  }

  if (groupLoading) {
    return (
      <AppSidebar>
        <div className="flex-1 flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </AppSidebar>
    );
  }

  if (!group) {
    return (
      <AppSidebar>
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted-foreground">Group not found</p>
        </div>
      </AppSidebar>
    );
  }

  const isCreator = group.created_by === user.id;

  const handleDeleteGroup = async () => {
    await deleteGroup.mutateAsync(group.id);
    navigate("/groups");
  };

  const handleSettleUp = (amount: number, toMemberId: string) => {
    setSettleAmount(amount);
    setSettleToMemberId(toMemberId);
    setSettleUpOpen(true);
  };

  const handleArchive = async () => {
    await archiveGroup.mutateAsync(group.id);
  };

  const handleUnarchive = async () => {
    await unarchiveGroup.mutateAsync(group.id);
  };

  const handleEditMember = (member: GroupMember) => {
    setEditingMember(member);
    setEditMemberOpen(true);
  };

  return (
    <AppSidebar>
      {/* Header */}
      <header className="glass border-b border-border">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <Link to="/groups">
              <Button variant="ghost" size="icon-sm">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-display text-xl font-bold text-foreground">{group.name}</h1>
                {group.is_archived && (
                  <Badge variant="secondary" className="text-xs">Archived</Badge>
                )}
              </div>
              <p className="text-sm text-muted-foreground">{members.length} members</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-2">
              <ThemeToggle />
              <NotificationBell />
            </div>
            <Button variant="outline" size="icon-sm" onClick={() => setShareInviteOpen(true)}>
              <Share2 className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={() => setAddMemberOpen(true)}>
              <UserPlus className="w-4 h-4 mr-1" />
              <span className="hidden sm:inline">Add</span>
            </Button>
            <Button size="sm" onClick={() => setAddExpenseOpen(true)}>
              <Plus className="w-4 h-4 mr-1" />
              Expense
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="max-w-4xl mx-auto space-y-4">
          {/* Balance Summary */}
          <GroupBalanceSummary groupId={group.id} onSettleUp={handleSettleUp} />

          {/* Tabs for Transactions and Analytics */}
          <Tabs defaultValue="transactions" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
              <TabsTrigger value="analytics">
                <BarChart3 className="w-4 h-4 mr-1" />
                Analytics
              </TabsTrigger>
            </TabsList>

            <TabsContent value="transactions" className="space-y-4">
              <div className="flex justify-end">
                <Button variant="outline" size="sm" onClick={() => setImportOpen(true)}>
                  <Upload className="w-4 h-4 mr-1" />
                  Import
                </Button>
              </div>
              <GroupExpensesList groupId={group.id} />
            </TabsContent>

            <TabsContent value="analytics">
              <GroupAnalytics groupId={group.id} />
            </TabsContent>
          </Tabs>

          {/* Members */}
          <Card className="border-border">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2 text-foreground">
                <Users className="w-5 h-5" />
                Members
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {members.map((member) => {
                  const isMe = member.user_id === user.id;
                  return (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-secondary/50"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-sm font-medium text-primary">
                            {getMemberDisplayName(member).charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-foreground">
                            {getMemberDisplayName(member)} {isMe && "(You)"}
                          </p>
                          {member.email && (
                            <p className="text-xs text-muted-foreground">{member.email}</p>
                          )}
                        </div>
                      </div>
                      {(isCreator && !isMe) || isMe ? (
                        <div className="flex items-center gap-1">
                          {isCreator && !isMe && (
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              onClick={() => handleEditMember(member)}
                            >
                              <Pencil className="w-4 h-4 text-muted-foreground" />
                            </Button>
                          )}
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              {isMe ? (
                                <Button variant="destructive" size="sm" className="ml-2 h-8">
                                  <LogOut className="w-3.5 h-3.5 mr-1.5" />
                                  Leave
                                </Button>
                              ) : (
                                <Button variant="ghost" size="icon-sm">
                                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                                </Button>
                              )}
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>{isMe ? "Leave group?" : "Remove member?"}</AlertDialogTitle>
                                <AlertDialogDescription>
                                  {isMe 
                                    ? `Are you sure you want to leave ${group.name}? You will no longer have access to this group's expenses and settlements.`
                                    : `This will remove ${getMemberDisplayName(member)} from the group.`}
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  className={isMe ? "bg-destructive text-destructive-foreground hover:bg-destructive/90" : ""}
                                  onClick={() => {
                                    removeMember.mutate(
                                      { groupId: group.id, memberId: member.id },
                                      {
                                        onSuccess: () => {
                                          if (isMe) navigate('/groups');
                                        }
                                      }
                                    );
                                  }}
                                >
                                  {isMe ? "Leave Group" : "Remove"}
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Debug Panel */}
          {/* <GroupDebugPanel groupId={groupId!} /> */}

          {/* Archive/Unarchive Group */}
          {isCreator && (
            <Card className="border-border">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">
                    {group.is_archived ? "Restore Group" : "Archive Group"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {group.is_archived
                      ? "Move this group back to active groups."
                      : "Archive this group to hide it from your main list."}
                  </p>
                </div>
                {group.is_archived ? (
                  <Button variant="outline" size="sm" onClick={handleUnarchive}>
                    <ArchiveRestore className="w-4 h-4 mr-1" />
                    Restore
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" onClick={handleArchive}>
                    <Archive className="w-4 h-4 mr-1" />
                    Archive
                  </Button>
                )}
              </CardContent>
            </Card>
          )}

          {/* Delete Group */}
          {isCreator && (
            <Card className="border-destructive/50">
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">Delete Group</p>
                  <p className="text-sm text-muted-foreground">
                    Permanently delete this group and all expenses.
                  </p>
                </div>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      Delete
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete group?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete the group, all expenses, and settlement records.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDeleteGroup}>Delete</AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      {/* Modals */}
      <AddMemberModal open={addMemberOpen} onOpenChange={setAddMemberOpen} groupId={group.id} />
      <AddGroupExpenseModal open={addExpenseOpen} onOpenChange={setAddExpenseOpen} groupId={group.id} />
      <SettleUpModal
        open={settleUpOpen}
        onOpenChange={setSettleUpOpen}
        groupId={group.id}
        suggestedAmount={settleAmount}
        suggestedToMemberId={settleToMemberId}
      />
      <ShareInviteModal
        open={shareInviteOpen}
        onOpenChange={setShareInviteOpen}
        inviteCode={group.invite_code || ""}
        groupName={group.name}
      />
      <ImportExpensesModal
        open={importOpen}
        onOpenChange={setImportOpen}
        groupId={group.id}
      />
      <EditMemberModal
        open={editMemberOpen}
        onOpenChange={setEditMemberOpen}
        member={editingMember}
        groupId={group.id}
      />
    </AppSidebar>
  );
}
