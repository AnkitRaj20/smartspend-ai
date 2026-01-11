import { useState, useEffect } from "react";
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
import { useRecordSettlement, useGroupMembers, getMemberDisplayName } from "@/hooks/useGroups";
import { useAuth } from "@/contexts/AuthContext";
import { validateAmount, validateTextLength, handleNumberPaste, VALIDATION_LIMITS } from "@/lib/validation";

interface SettleUpModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  suggestedAmount?: number;
  suggestedToMemberId?: string;
}

export function SettleUpModal({
  open,
  onOpenChange,
  groupId,
  suggestedAmount,
  suggestedToMemberId,
}: SettleUpModalProps) {
  const { user } = useAuth();
  const { data: members = [] } = useGroupMembers(groupId);
  const recordSettlement = useRecordSettlement();

  const [paidToMemberId, setPaidToMemberId] = useState(suggestedToMemberId || "");
  const [amount, setAmount] = useState(suggestedAmount?.toString() || "");
  const [note, setNote] = useState("");
  const [recordInPersonal, setRecordInPersonal] = useState(false);

  // Find current user's member record
  const currentUserMember = members.find((m) => m.user_id === user?.id);

  // Update values when suggestions change
  useEffect(() => {
    if (suggestedToMemberId) setPaidToMemberId(suggestedToMemberId);
    if (suggestedAmount) setAmount(suggestedAmount.toString());
  }, [suggestedToMemberId, suggestedAmount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paidToMemberId || !amount || !currentUserMember) return;

    // Validate amount
    const amountValidation = validateAmount(amount);
    if (!amountValidation.valid) {
      alert(amountValidation.error);
      return;
    }

    // Validate note length
    if (note.trim()) {
      const noteValidation = validateTextLength(note.trim(), VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH, "Note");
      if (!noteValidation.valid) {
        alert(noteValidation.error);
        return;
      }
    }

    const paidToMember = members.find((m) => m.id === paidToMemberId);

    await recordSettlement.mutateAsync({
      groupId,
      paidByMemberId: currentUserMember.id,
      paidToMemberId,
      amount: parseFloat(amount),
      note: note.trim() || undefined,
      recordInPersonal,
      paidToMemberName: paidToMember ? getMemberDisplayName(paidToMember) : undefined,
    });

    onOpenChange(false);
  };

  const otherMembers = members.filter((m) => m.id !== currentUserMember?.id);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Settle Up</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Pay to</Label>
            <Select value={paidToMemberId} onValueChange={setPaidToMemberId}>
              <SelectTrigger>
                <SelectValue placeholder="Select member" />
              </SelectTrigger>
              <SelectContent>
                {otherMembers.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {getMemberDisplayName(member)}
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
              min="0.01"
              max="99999999.99"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onPaste={(e) => handleNumberPaste(e, VALIDATION_LIMITS.MAX_AMOUNT, (msg) => alert(msg))}
              required
            />
            <p className="text-xs text-muted-foreground">Max: ₹{VALIDATION_LIMITS.MAX_AMOUNT.toLocaleString('en-IN')}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="settle-note">Note (optional)</Label>
            <Input
              id="settle-note"
              placeholder="e.g., Cash payment, UPI"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH}
            />
            <p className="text-xs text-muted-foreground">{note.length}/{VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH} characters</p>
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
            <Button type="submit" disabled={recordSettlement.isPending || !paidToMemberId || !amount}>
              {recordSettlement.isPending ? "Recording..." : "Record Payment"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
