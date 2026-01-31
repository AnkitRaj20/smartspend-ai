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
import { useAddGroupExpense, useGroupMembers, SplitType, GroupMember, getMemberDisplayName } from "@/hooks/useGroups";
import { useBankAccounts } from "@/hooks/useExpenses";
import { useAuth } from "@/contexts/AuthContext";
import { VALIDATION_LIMITS } from "@/lib/validation";
import { getTodayInIST } from "@/lib/dateUtils";
import { CalendarIcon } from "lucide-react";

interface AddGroupExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
}

export function AddGroupExpenseModal({ open, onOpenChange, groupId }: AddGroupExpenseModalProps) {
  const { user } = useAuth();
  const { data: members = [] } = useGroupMembers(groupId);
  const { data: bankAccounts = [] } = useBankAccounts();
  const addExpense = useAddGroupExpense();

  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [paidByMemberId, setPaidByMemberId] = useState("");
  const [splitType, setSplitType] = useState<SplitType>("equal");
  const [date, setDate] = useState(getTodayInIST());
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});
  const [recordInPersonal, setRecordInPersonal] = useState(true);
  const [bankAccountId, setBankAccountId] = useState("");

  // Find current user's member record
  const currentUserMember = members.find((m) => m.user_id === user?.id);

  // Reset form when modal opens
  useEffect(() => {
    if (open) {
      setDescription("");
      setAmount("");
      setPaidByMemberId(currentUserMember?.id || "");
      setSplitType("equal");
      setDate(getTodayInIST());
      setSelectedMembers(members.map((m) => m.id));
      setCustomSplits({});
      // Auto-select primary bank account
      const primary = bankAccounts.find(acc => acc.is_primary);
      setBankAccountId(primary?.id || "");
    }
  }, [open, members, currentUserMember?.id, bankAccounts]);

  const handleMemberToggle = (memberId: string, checked: boolean) => {
    if (checked) {
      setSelectedMembers((prev) => [...prev, memberId]);
    } else {
      setSelectedMembers((prev) => prev.filter((id) => id !== memberId));
    }
  };

  const handleCustomSplitChange = (memberId: string, value: string) => {
    setCustomSplits((prev) => ({ ...prev, [memberId]: value }));
  };

  const calculateSplits = (): { memberId: string; amount: number }[] => {
    const totalAmount = parseFloat(amount) || 0;

    if (splitType === "equal") {
      const splitAmount = totalAmount / selectedMembers.length;
      return selectedMembers.map((memberId) => ({
        memberId,
        amount: parseFloat(splitAmount.toFixed(2)),
      }));
    }

    if (splitType === "unequal") {
      return selectedMembers.map((memberId) => ({
        memberId,
        amount: parseFloat(customSplits[memberId] || "0"),
      }));
    }

    if (splitType === "percentage") {
      return selectedMembers.map((memberId) => {
        const percentage = parseFloat(customSplits[memberId] || "0");
        return {
          memberId,
          amount: parseFloat(((totalAmount * percentage) / 100).toFixed(2)),
        };
      });
    }

    return [];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !amount || !paidByMemberId || selectedMembers.length === 0) return;

    const splits = calculateSplits();

    await addExpense.mutateAsync({
      groupId,
      description: description.trim(),
      amount: parseFloat(amount),
      paidByMemberId,
      splitType,
      date,
      splits,
      recordInPersonal,
      bankAccountId: bankAccountId || undefined,
    });

    onOpenChange(false);
  };

  const totalCustomAmount = selectedMembers.reduce((sum, memberId) => {
    return sum + (parseFloat(customSplits[memberId] || "0") || 0);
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
              maxLength={VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expense-amount">Amount</Label>
              <Input
                id="expense-amount"
                type="number"
                min="0.01"
                max="99999999.99"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expense-date">Date</Label>
              <div className="relative">
                <Input
                  id="expense-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                  required
                />
                <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Paid by</Label>
            <Select value={paidByMemberId} onValueChange={setPaidByMemberId}>
              <SelectTrigger>
                <SelectValue placeholder="Select who paid" />
              </SelectTrigger>
              <SelectContent>
                {members.map((member) => (
                  <SelectItem key={member.id} value={member.id}>
                    {getMemberDisplayName(member)} {member.user_id === user?.id && "(You)"}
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
                <div key={member.id} className="flex items-center gap-3">
                  <Checkbox
                    id={`member-${member.id}`}
                    checked={selectedMembers.includes(member.id)}
                    onCheckedChange={(checked) =>
                      handleMemberToggle(member.id, checked as boolean)
                    }
                  />
                  <label
                    htmlFor={`member-${member.id}`}
                    className="flex-1 text-sm font-medium cursor-pointer"
                  >
                    {getMemberDisplayName(member)} {member.user_id === user?.id && "(You)"}
                  </label>
                  {splitType !== "equal" && selectedMembers.includes(member.id) && (
                    <div className="flex items-center gap-1">
                      {splitType === "percentage" && <span className="text-sm text-muted-foreground">%</span>}
                      {splitType === "unequal" && <span className="text-sm text-muted-foreground">$</span>}
                      <Input
                        type="number"
                        step={splitType === "percentage" ? "1" : "0.01"}
                        className="w-20 h-8 text-sm"
                        placeholder="0"
                        value={customSplits[member.id] || ""}
                        onChange={(e) => handleCustomSplitChange(member.id, e.target.value)}
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
            {splitType === "equal" && amount && selectedMembers.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Each person pays: ₹{(parseFloat(amount) / selectedMembers.length).toFixed(2)}
              </p>
            )}
            {splitType === "unequal" && (
              <p className={`text-xs ${isValidSplit() ? "text-muted-foreground" : "text-destructive"}`}>
                Total: ₹{totalCustomAmount.toFixed(2)} / ₹{parseFloat(amount || "0").toFixed(2)}
                {!isValidSplit() && " (must match)"}
              </p>
            )}
            {splitType === "percentage" && (
              <p className={`text-xs ${isValidSplit() ? "text-muted-foreground" : "text-destructive"}`}>
                Total: {totalCustomAmount}% {!isValidSplit() && "(must be 100%)"}
              </p>
            )}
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

          {recordInPersonal && (
            <div className="space-y-2">
              <Label>Deduct from Bank Account</Label>
              <Select value={bankAccountId} onValueChange={setBankAccountId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select account" />
                </SelectTrigger>
                <SelectContent>
                  {bankAccounts.map((acc) => (
                    <SelectItem key={acc.id} value={acc.id}>
                      {acc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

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
                !paidByMemberId ||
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
