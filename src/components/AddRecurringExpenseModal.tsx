import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAddRecurringExpense } from "@/hooks/useRecurringExpenses";
import { useCategories, useBankAccounts } from "@/hooks/useExpenses";
import { toast } from "sonner";
import { TrendingDown, TrendingUp } from "lucide-react";
import { validateAmount, validateTextLength, handleNumberPaste, VALIDATION_LIMITS } from "@/lib/validation";

interface AddRecurringExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type FrequencyType = "daily" | "weekly" | "monthly" | "weekdays_5" | "weekdays_6";
type TransactionType = "expense" | "income";

export const AddRecurringExpenseModal = ({ open, onOpenChange }: AddRecurringExpenseModalProps) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [bankAccountId, setBankAccountId] = useState("");
  const [frequency, setFrequency] = useState<FrequencyType>("monthly");
  const [startDate, setStartDate] = useState(new Date().toISOString().split("T")[0]);
  const [type, setType] = useState<TransactionType>("expense");

  const { data: categories } = useCategories();
  const { data: bankAccounts } = useBankAccounts();
  const addRecurring = useAddRecurringExpense();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate amount
    const amountValidation = validateAmount(amount);
    if (!amountValidation.valid) {
      toast.error(amountValidation.error);
      return;
    }

    // Validate description length
    if (description) {
      const descValidation = validateTextLength(description, VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH, "Description");
      if (!descValidation.valid) {
        toast.error(descValidation.error);
        return;
      }
    }

    try {
      await addRecurring.mutateAsync({
        amount: parseFloat(amount),
        description: description || undefined,
        category_id: categoryId || undefined,
        bank_account_id: bankAccountId || undefined,
        frequency,
        next_due_date: startDate,
        type,
      });
      toast.success(type === "expense" ? "Recurring expense added!" : "Recurring income added!");
      onOpenChange(false);
      resetForm();
    } catch (error) {
      toast.error("Failed to add recurring transaction");
    }
  };

  const resetForm = () => {
    setAmount("");
    setDescription("");
    setCategoryId("");
    setBankAccountId("");
    setFrequency("monthly");
    setStartDate(new Date().toISOString().split("T")[0]);
    setType("expense");
  };

  const frequencyOptions = [
    { value: "daily", label: "Daily" },
    { value: "weekdays_5", label: "Weekdays (Mon-Fri)" },
    { value: "weekdays_6", label: "6 Days (Mon-Sat)" },
    { value: "weekly", label: "Weekly" },
    { value: "monthly", label: "Monthly" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Recurring Transaction</DialogTitle>
        </DialogHeader>

        <Tabs value={type} onValueChange={(v) => setType(v as TransactionType)} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="expense" className="flex items-center gap-2">
              <TrendingDown className="h-4 w-4" />
              Expense
            </TabsTrigger>
            <TabsTrigger value="income" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Income
            </TabsTrigger>
          </TabsList>

          <TabsContent value={type} className="mt-4">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  min="0.01"
                  max="99999999.99"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  onPaste={(e) => handleNumberPaste(e, VALIDATION_LIMITS.MAX_AMOUNT, (msg) => toast.error(msg))}
                  required
                />
                <p className="text-xs text-muted-foreground">Max: ₹{VALIDATION_LIMITS.MAX_AMOUNT.toLocaleString('en-IN')}</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder={type === "expense" ? "e.g., Netflix subscription" : "e.g., Monthly salary"}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH}
                />
                <p className="text-xs text-muted-foreground">{description.length}/{VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH} characters</p>
              </div>

              <div className="space-y-2">
                <Label>Frequency</Label>
                <Select value={frequency} onValueChange={(v) => setFrequency(v as FrequencyType)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencyOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {frequency === "weekdays_5" && (
                  <p className="text-xs text-muted-foreground">Runs Monday through Friday only</p>
                )}
                {frequency === "weekdays_6" && (
                  <p className="text-xs text-muted-foreground">Runs Monday through Saturday only</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>

              {type === "expense" && (
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Select value={categoryId} onValueChange={setCategoryId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories?.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div className="space-y-2">
                <Label>Bank Account</Label>
                <Select value={bankAccountId} onValueChange={setBankAccountId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select account" />
                  </SelectTrigger>
                  <SelectContent>
                    {bankAccounts?.map((acc) => (
                      <SelectItem key={acc.id} value={acc.id}>
                        {acc.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full" disabled={addRecurring.isPending}>
                {addRecurring.isPending
                  ? "Adding..."
                  : type === "expense"
                  ? "Add Recurring Expense"
                  : "Add Recurring Income"}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};