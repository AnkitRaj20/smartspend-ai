import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CategoryCombobox } from "@/components/CategoryCombobox";
import { useBankAccounts, useAddExpense } from "@/hooks/useExpenses";
import { toast } from "@/hooks/use-toast";
import { validateAmount, validateTextLength, handleNumberPaste, VALIDATION_LIMITS } from "@/lib/validation";
import { getTodayInIST } from "@/lib/dateUtils";
import { CalendarIcon } from "lucide-react";

interface AddExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AddExpenseModal = ({ open, onOpenChange }: AddExpenseModalProps) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [accountId, setAccountId] = useState("");
  const [date, setDate] = useState(getTodayInIST());
  const [type, setType] = useState<'expense' | 'income'>('expense');

  const { data: accounts } = useBankAccounts();
  const addExpense = useAddExpense();

  // Auto-select primary account when modal opens
  useEffect(() => {
    if (open && accounts) {
      const primary = accounts.find(acc => acc.is_primary);
      setAccountId(primary?.id || "");
    }
  }, [open, accounts]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate amount
    const amountValidation = validateAmount(amount);
    if (!amountValidation.valid) {
      toast({ title: "Validation Error", description: amountValidation.error, variant: "destructive" });
      return;
    }

    // Validate description length
    if (description) {
      const descValidation = validateTextLength(description, VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH, "Description");
      if (!descValidation.valid) {
        toast({ title: "Validation Error", description: descValidation.error, variant: "destructive" });
        return;
      }
    }

    try {
      await addExpense.mutateAsync({
        amount: parseFloat(amount),
        description: description || undefined,
        category_id: categoryId || undefined,
        bank_account_id: accountId || undefined,
        date,
        type,
      });

      toast({ title: "Success", description: `${type === 'income' ? 'Income' : 'Expense'} added successfully` });
      onOpenChange(false);
      setAmount("");
      setDescription("");
      setCategoryId("");
      setAccountId("");
      setType('expense'); // Reset to default
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md dark:bg-[#111111] dark:border-white/10">
        <DialogHeader>
          <DialogTitle className="font-display">Add {type === 'income' ? 'Income' : 'Expense'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type Selector - Minimal Toggle */}
          <div className="flex items-center justify-center gap-2 p-1 bg-secondary/50 rounded-lg">
            <Button
              type="button"
              variant={type === 'expense' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setType('expense')}
              className="flex-1"
            >
              Expense
            </Button>
            <Button
              type="button"
              variant={type === 'income' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setType('income')}
              className="flex-1"
            >
              Income
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Amount</Label>
            <Input
              id="amount"
              type="number"
              min="0.01"
              max="99999999.99"
              step="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              onPaste={(e) => handleNumberPaste(e, VALIDATION_LIMITS.MAX_AMOUNT, (msg) =>
                toast({ title: "Invalid Input", description: msg, variant: "destructive" })
              )}
              className={`text-2xl font-bold ${type === 'income' ? 'text-success' : ''}`}
              required
            />
            <p className="text-xs text-muted-foreground">Max: ₹{VALIDATION_LIMITS.MAX_AMOUNT.toLocaleString('en-IN')}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Input
              id="description"
              placeholder="What was this for?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH}
            />
            <p className="text-xs text-muted-foreground">{description.length}/{VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH} characters</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Category</Label>
              <CategoryCombobox
                value={categoryId}
                onValueChange={setCategoryId}
                placeholder="Select category"
              />
            </div>

            <div className="space-y-2">
              <Label>Account</Label>
              <Select value={accountId} onValueChange={setAccountId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  {accounts?.map((acc) => (
                    <SelectItem key={acc.id} value={acc.id}>
                      {acc.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="date">Date</Label>
            <div className="relative">
              <Input
                id="date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
              />
              <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>

          <Button type="submit" variant="hero" className="w-full" disabled={addExpense.isPending}>
            {addExpense.isPending ? "Adding..." : `Add ${type === 'income' ? 'Income' : 'Expense'}`}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
