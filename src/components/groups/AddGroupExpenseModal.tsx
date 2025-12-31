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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useAddGroupExpense, useGroupMembers, SplitType, GroupMember } from "@/hooks/useGroups";
import { useAuth } from "@/contexts/AuthContext";

interface AddGroupExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
}

export function AddGroupExpenseModal({ open, onOpenChange, groupId }: AddGroupExpenseModalProps) {
  const { user } = useAuth();
  const { data: members = [] } = useGroupMembers(groupId);
  const addExpense = useAddGroupExpense();

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitType, setSplitType] = useState<SplitType>("equal");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setDescription("");
      setAmount("");
      setPaidBy(user?.id || "");
      setSplitType("equal");
      setDate(new Date().toISOString().split("T")[0]);
      setSelectedMembers(members.map((m) => m.user_id));
      setCustomSplits({});
    }
  }, [open, members, user?.id]);

  const handleMemberToggle = (userId: string, checked: boolean) => {
    if (checked) {
      setSelectedMembers((prev) => [...prev, userId]);
    } else {
      setSelectedMembers((prev) => prev.filter((id) => id !== userId));
    }
  };

  const handleCustomSplitChange = (userId: string, value: string) => {
    setCustomSplits((prev) => ({ ...prev, [userId]: value }));
  };

  const calculateSplits = (): { userId: string; amount: number }[] => {
    const totalAmount = parseFloat(amount) || 0;
    
    if (splitType === "equal") {
      const splitAmount = totalAmount / selectedMembers.length;
      return selectedMembers.map((userId) => ({
        userId,
        amount: parseFloat(splitAmount.toFixed(2)),
      }));
    }

    if (splitType === "unequal") {
      return selectedMembers.map((userId) => ({
        userId,
        amount: parseFloat(customSplits[userId] || "0"),
      }));
    }

    if (splitType === "percentage") {
      return selectedMembers.map((userId) => {
        const percentage = parseFloat(customSplits[userId] || "0");
        return {
          userId,
          amount: parseFloat(((totalAmount * percentage) / 100).toFixed(2)),
        };
      });
    }

    return [];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || !paidBy || selectedMembers.length === 0) return;

    const splits = calculateSplits();

    await addExpense.mutateAsync({
      groupId,
      description: description.trim(),
      amount: parseFloat(amount),
      paidBy,
      splitType,
      date,
      splits,
    });

    onOpenChange(false);
  };

  const getMemberName = (member: GroupMember) => {
    return member.nickname || member.profile?.full_name || member.profile?.email || "Unknown";
  };

  const totalCustomAmount = selectedMembers.reduce((sum, userId) => {
    return sum + (parseFloat(customSplits[userId] || "0") || 0);
  }, 0);

  const isValidSplit = () => {
    if (splitType === "equal") return true;
    if (splitType === "unequal") {
      return Math.abs(totalCustomAmount - (parseFloat(amount) || 0)) < 0.01;
    }
    if (splitType === "percentage") {
      return Math.abs(totalCustomAmount - 100) < 0.01;
    }
    return false;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Group Expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="expense-description">Description</Label>
            <Input
              id="expense-description"
              placeholder="Dinner, Cab fare, etc."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expense-amount">Amount</Label>
              <Input
                id="expense-amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expense-date">Date</Label>
              <Input
                id="expense-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Paid by</Label>
            <Select value={paidBy} onValueChange={setPaidBy}>
              <SelectTrigger>
                <SelectValue placeholder="Select who paid" />
              </SelectTrigger>
              <SelectContent>
                {members.map((member) => (
                  <SelectItem key={member.user_id} value={member.user_id}>
                    {getMemberName(member)} {member.user_id === user?.id && "(You)"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Split Type</Label>
            <Select value={splitType} onValueChange={(v) => setSplitType(v as SplitType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="equal">Split Equally</SelectItem>
                <SelectItem value="unequal">Exact Amounts</SelectItem>
                <SelectItem value="percentage">By Percentage</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label>Split among</Label>
            <div className="border border-border rounded-lg p-3 space-y-3 max-h-48 overflow-y-auto">
              {members.map((member) => (
                <div key={member.user_id} className="flex items-center gap-3">
                  <Checkbox
                    id={`member-${member.user_id}`}
                    checked={selectedMembers.includes(member.user_id)}
                    onCheckedChange={(checked) =>
                      handleMemberToggle(member.user_id, checked as boolean)
                    }
                  />
                  <label
                    htmlFor={`member-${member.user_id}`}
                    className="flex-1 text-sm font-medium cursor-pointer"
                  >
                    {getMemberName(member)} {member.user_id === user?.id && "(You)"}
                  </label>
                  {splitType !== "equal" && selectedMembers.includes(member.user_id) && (
                    <div className="flex items-center gap-1">
                      {splitType === "percentage" && <span className="text-sm text-muted-foreground">%</span>}
                      {splitType === "unequal" && <span className="text-sm text-muted-foreground">$</span>}
                      <Input
                        type="number"
                        step={splitType === "percentage" ? "1" : "0.01"}
                        className="w-20 h-8 text-sm"
                        placeholder="0"
                        value={customSplits[member.user_id] || ""}
                        onChange={(e) => handleCustomSplitChange(member.user_id, e.target.value)}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {splitType === "equal" && amount && selectedMembers.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Each person pays: ${(parseFloat(amount) / selectedMembers.length).toFixed(2)}
              </p>
            )}
            {splitType === "unequal" && (
              <p className={`text-xs ${isValidSplit() ? "text-muted-foreground" : "text-destructive"}`}>
                Total: ${totalCustomAmount.toFixed(2)} / ${parseFloat(amount || "0").toFixed(2)}
                {!isValidSplit() && " (must match)"}
              </p>
            )}
            {splitType === "percentage" && (
              <p className={`text-xs ${isValidSplit() ? "text-muted-foreground" : "text-destructive"}`}>
                Total: {totalCustomAmount}% {!isValidSplit() && "(must be 100%)"}
              </p>
            )}
          </div>

          <div className="flex gap-3 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                addExpense.isPending ||
                !description.trim() ||
                !amount ||
                !paidBy ||
                selectedMembers.length === 0 ||
                !isValidSplit()
              }
            >
              {addExpense.isPending ? "Adding..." : "Add Expense"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
