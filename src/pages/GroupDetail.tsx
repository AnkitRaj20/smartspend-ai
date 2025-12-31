import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Plus, UserPlus, Users, Trash2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useGroup, useGroupMembers, useDeleteGroup, useRemoveGroupMember, GroupMember } from "@/hooks/useGroups";
import { AddMemberModal } from "@/components/groups/AddMemberModal";
import { AddGroupExpenseModal } from "@/components/groups/AddGroupExpenseModal";
import { SettleUpModal } from "@/components/groups/SettleUpModal";
import { GroupBalanceSummary } from "@/components/groups/GroupBalanceSummary";
import { GroupExpensesList } from "@/components/groups/GroupExpensesList";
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

  const [addMemberOpen, setAddMemberOpen] = useState(false);
  const [addExpenseOpen, setAddExpenseOpen] = useState(false);
  const [settleUpOpen, setSettleUpOpen] = useState(false);
  const [settleAmount, setSettleAmount] = useState<number>();
  const [settleTo, setSettleTo] = useState<string>();

  if (!user) {
    navigate("/login");
    return null;
  }

  if (groupLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <p className="text-muted-foreground">Group not found</p>
      </div>
    );
  }

  const isCreator = group.created_by === user.id;

  const handleDeleteGroup = async () => {
    await deleteGroup.mutateAsync(group.id);
    navigate("/groups");
  };

  const handleSettleUp = (amount: number, toUserId: string) => {
    setSettleAmount(amount);
    setSettleTo(toUserId);
    setSettleUpOpen(true);
  };

  const getMemberName = (member: GroupMember) => {
    return member.nickname || member.profile?.full_name || member.profile?.email || "Unknown";
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 glass border-b border-border">
        <div className="flex items-center justify-between p-4 max-w-4xl mx-auto">
          <div className="flex items-center gap-3">
            <Link to="/groups">
              <Button variant="ghost" size="icon-sm">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="font-display text-xl font-bold">{group.name}</h1>
              <p className="text-sm text-muted-foreground">{members.length} members</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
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
      <main className="p-4 max-w-4xl mx-auto space-y-4">
        {/* Balance Summary */}
        <GroupBalanceSummary groupId={group.id} onSettleUp={handleSettleUp} />

        {/* Expenses List */}
        <GroupExpensesList groupId={group.id} />

        {/* Members */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5" />
              Members
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {members.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-secondary/50"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="text-sm font-medium text-primary">
                        {getMemberName(member).charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-foreground">
                        {getMemberName(member)} {member.user_id === user.id && "(You)"}
                      </p>
                      {member.profile?.email && (
                        <p className="text-xs text-muted-foreground">{member.profile.email}</p>
                      )}
                    </div>
                  </div>
                  {isCreator && member.user_id !== user.id && (
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon-sm">
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Remove member?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This will remove {getMemberName(member)} from the group.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={() => removeMember.mutate({ groupId: group.id, memberId: member.id })}
                          >
                            Remove
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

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
      </main>

      {/* Modals */}
      <AddMemberModal open={addMemberOpen} onOpenChange={setAddMemberOpen} groupId={group.id} />
      <AddGroupExpenseModal open={addExpenseOpen} onOpenChange={setAddExpenseOpen} groupId={group.id} />
      <SettleUpModal
        open={settleUpOpen}
        onOpenChange={setSettleUpOpen}
        groupId={group.id}
        suggestedAmount={settleAmount}
        suggestedTo={settleTo}
      />
    </div>
  );
}
