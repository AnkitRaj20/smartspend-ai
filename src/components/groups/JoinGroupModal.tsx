import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useJoinGroupByCode } from "@/hooks/useGroups";

interface JoinGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function JoinGroupModal({ open, onOpenChange }: JoinGroupModalProps) {
  const [inviteCode, setInviteCode] = useState("");
  const joinGroup = useJoinGroupByCode();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim()) return;

    const group = await joinGroup.mutateAsync(inviteCode.trim().toUpperCase());
    setInviteCode("");
    onOpenChange(false);
    // Navigate to the joined group
    if (group?.id) {
      navigate(`/groups/${group.id}`);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Join Group</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invite-code">Invite Code</Label>
            <Input
              id="invite-code"
              placeholder="Enter 8-character code"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              maxLength={8}
              className="text-center text-lg tracking-widest font-mono"
              required
            />
            <p className="text-xs text-muted-foreground">
              Ask the group creator for the invite code
            </p>
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={joinGroup.isPending || inviteCode.length < 8}
            >
              {joinGroup.isPending ? "Joining..." : "Join Group"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
