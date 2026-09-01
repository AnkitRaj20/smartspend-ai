import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useGroupMembers, useExpenseSplits, GroupExpense, SplitType, getMemberDisplayName } from "@/hooks/useGroups";
import { useUpdateGroupExpense } from "@/hooks/useGroups";
import { VALIDATION_LIMITS } from "@/lib/validation";
import { CalendarIcon } from "lucide-react";
import { CategoryCombobox } from "@/components/CategoryCombobox";

interface EditGroupExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  expense: GroupExpense;
}

export function EditGroupExpenseModal({ open, onOpenChange, groupId, expense }: EditGroupExpenseModalProps) {
  const { data: members = [] } = useGroupMembers(groupId);
  const { data: existingSplits = [] } = useExpenseSplits(expense.id);
  const updateExpense = useUpdateGroupExpense();

  const [description, setDescription] = useState(expense.description);
  const [amount, setAmount] = useState(expense.amount.toString());
  const [categoryId, setCategoryId] = useState(expense.category_id || "");
  const [paidBy, setPaidBy] = useState(expense.paid_by_member_id);
  const [splitType, setSplitType] = useState<SplitType>(expense.split_type);
  const [date, setDate] = useState(expense.date);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [customSplits, setCustomSplits] = useState<Record<string, string>>({});

  // Initialize form when expense or splits change
  useEffect(() => {
    if (existingSplits.length > 0) {
      const memberIds = existingSplits.map(s => s.member_id);
      setSelectedMembers(memberIds);
      
      const splits: Record<string, string> = {};
      existingSplits.forEach(s => {
        if (expense.split_type === "percentage") {
          // Calculate percentage from amount
          const pct = (s.amount / expense.amount) * 100;
          splits[s.member_id] = pct.toFixed(0);
        } else {
          splits[s.member_id] = s.amount.toString();
        }
      });
      setCustomSplits(splits);
    }
  }, [existingSplits, expense]);

  // Reset form when opening
  useEffect(() => {
    if (open) {
      setDescription(expense.description);
      setAmount(expense.amount.toString());
      setCategoryId(expense.category_id || "");
      setPaidBy(expense.paid_by_member_id);
      setSplitType(expense.split_type);
      // Format date to YYYY-MM-DD for date input
      const formattedDate = expense.date ? expense.date.split('T')[0] : '';
      setDate(formattedDate);
    }
  }, [open, expense]);

  const toggleMember = (memberId: string) => {
    setSelectedMembers(prev => {
      const newMembers = prev.includes(memberId)
        ? prev.filter(id => id !== memberId)
        : [...prev, memberId];
      
      // Reset custom split for removed member
      if (prev.includes(memberId)) {
        setCustomSplits(current => {
          const updated = { ...current };
          delete updated[memberId];
          return updated;
        });
      }
      
      return newMembers;
    });
  };

  const handleCustomSplitChange = (memberId: string, value: string) => {
    setCustomSplits(prev => ({ ...prev, [memberId]: value }));
  };

  const calculateSplits = (): { memberId: string; amount: number }[] => {
    const totalAmount = parseFloat(amount) || 0;

    if (splitType === "equal") {
      const splitAmount = totalAmount / selectedMembers.length;
      return selectedMembers.map(memberId => ({
        memberId,
        amount: Number(splitAmount.toFixed(2)),
      }));
    }

    if (splitType === "unequal") {
      return selectedMembers.map(memberId => ({
        memberId,
        amount: parseFloat(customSplits[memberId]) || 0,
      }));
    }

    if (splitType === "percentage") {
      return selectedMembers.map(memberId => ({
        memberId,
        amount: Number((totalAmount * ((parseFloat(customSplits[memberId]) || 0) / 100)).toFixed(2)),
      }));
    }

    return [];
  };

  const isValidSplit = (): boolean => {
    if (selectedMembers.length === 0) return false;

    const totalAmount = parseFloat(amount) || 0;

    if (splitType === "unequal") {
      const sum = selectedMembers.reduce((acc, id) => acc + (parseFloat(customSplits[id]) || 0), 0);
      return Math.abs(sum - totalAmount) < 0.01;
    }

    if (splitType === "percentage") {
      const sum = selectedMembers.reduce((acc, id) => acc + (parseFloat(customSplits[id]) || 0), 0);
      return Math.abs(sum - 100) < 0.01;
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!description.trim() || !amount || !paidBy || !isValidSplit()) return;

    const splits = calculateSplits();

    await updateExpense.mutateAsync({
      expenseId: expense.id,
      groupId,
      description: description.trim(),
      amount: parseFloat(amount),
      categoryId: categoryId || undefined,
      paidByMemberId: paidBy,
      splitType,
      date,
      splits,
    });

    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Expense</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="edit-description">Description</Label>
            <Input
              id="edit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was the expense for?"
              maxLength={VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-amount">Amount </Label>
            <Input
              id="edit-amount"
              type="number"
              step="0.01"
              min="0.01"
              max="99999999.99"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category (Optional)</Label>
              <CategoryCombobox
                value={categoryId}
                onValueChange={setCategoryId}
              />
            </div>

            <div className="space-y-2">
              <Label>Paid by</Label>
              <Select value={paidBy} onValueChange={setPaidBy}>
                <SelectTrigger>
                  <SelectValue placeholder="Select who paid" />
                </SelectTrigger>
                <SelectContent>
                  {members.map((member) => (
                    <SelectItem key={member.id} value={member.id}>
                      {getMemberDisplayName(member)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Split type</Label>
            <Select value={splitType} onValueChange={(v) => {
              const newType = v as SplitType;
              setSplitType(newType);
              // Reset custom splits when changing split type
              if (newType === "equal") {
                setCustomSplits({});
              }
            }}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="equal">Split equally</SelectItem>
                <SelectItem value="unequal">Exact amounts</SelectItem>
                <SelectItem value="percentage">By percentage</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="edit-date">Date</Label>
            <div className="relative">
              <Input
                id="edit-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              />
              <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Split between</Label>
            <div className="space-y-2 max-h-48 overflow-y-auto border rounded-lg p-3">
              {members.map((member) => (
                <div key={member.id} className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedMembers.includes(member.id)}
                      onCheckedChange={() => toggleMember(member.id)}
                    />
                    <span className="text-sm">{getMemberDisplayName(member)}</span>
                  </div>
                  {splitType !== "equal" && selectedMembers.includes(member.id) && (
                    <Input
                      type="number"
                      step={splitType === "percentage" ? "1" : "0.01"}
                      min="0"
                      className="w-20 h-8 text-sm"
                      value={customSplits[member.id] || ""}
                      onChange={(e) => handleCustomSplitChange(member.id, e.target.value)}
                      placeholder={splitType === "percentage" ? "%" : "$"}
                    />
                  )}
                </div>
              ))}
            </div>
            {splitType === "unequal" && (
              <p className="text-xs text-muted-foreground">
                Sum: ₹{selectedMembers.reduce((acc, id) => acc + (parseFloat(customSplits[id]) || 0), 0).toFixed(2)} 
                {" / "}₹{parseFloat(amount || "0").toFixed(2)}
              </p>
            )}
            {splitType === "percentage" && (
              <p className="text-xs text-muted-foreground">
                Total: {selectedMembers.reduce((acc, id) => acc + (parseFloat(customSplits[id]) || 0), 0).toFixed(0)}%
              </p>
            )}
          </div>

          <Button
            onClick={handleSubmit}
            disabled={!description.trim() || !amount || !paidBy || !isValidSplit() || updateExpense.isPending}
            className="w-full"
          >
            {updateExpense.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
