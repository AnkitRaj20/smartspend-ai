import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRecordSettlement, useGroupMembers, GroupMember } from "@/hooks/useGroups";
import { useAuth } from "@/contexts/AuthContext";

interface SettleUpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  suggestedAmount?: number;
  suggestedTo?: string;
}

export function SettleUpModal({
  open,
  onOpenChange,
  groupId,
  suggestedAmount,
  suggestedTo,
}: SettleUpModalProps) {
  const { user } = useAuth();
  const { data: members = [] } = useGroupMembers(groupId);
  const recordSettlement = useRecordSettlement();

  const [paidTo, setPaidTo] = useState(suggestedTo || "");
  const [amount, setAmount] = useState(suggestedAmount?.toString() || "");
  const [note, setNote] = useState("");
  const [recordInPersonal, setRecordInPersonal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paidTo || !amount) return;

    await recordSettlement.mutateAsync({
      groupId,
      paidTo,
      amount: parseFloat(amount),
      note: note.trim() || undefined,
      recordInPersonal,
    });

    onOpenChange(false);
  };

  const getMemberName = (member: GroupMember) => {
    return member.nickname || member.profile?.full_name || member.profile?.email || "Unknown";
  };

  const otherMembers = members.filter((m) => m.user_id !== user?.id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Settle Up</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Pay to</Label>
            <Select value={paidTo} onValueChange={setPaidTo}>
              <SelectTrigger>
                <SelectValue placeholder="Select member" />
              </SelectTrigger>
              <SelectContent>
                {otherMembers.map((member) => (
                  <SelectItem key={member.user_id} value={member.user_id}>
                    {getMemberName(member)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="settle-amount">Amount</Label>
            <Input
              id="settle-amount"
              type="number"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="settle-note">Note (optional)</Label>
            <Input
              id="settle-note"
              placeholder="e.g., Cash payment, UPI"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <Checkbox
              id="record-personal"
              checked={recordInPersonal}
              onCheckedChange={(checked) => setRecordInPersonal(checked as boolean)}
            />
            <label htmlFor="record-personal" className="text-sm cursor-pointer">
              Also record in my personal expenses
            </label>
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={recordSettlement.isPending || !paidTo || !amount}>
              {recordSettlement.isPending ? "Recording..." : "Record Payment"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
