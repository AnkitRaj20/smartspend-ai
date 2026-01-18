import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCategories, useBankAccounts } from "@/hooks/useExpenses";
import { useOfflineSyncContext } from "@/contexts/OfflineSyncContext";
import { WifiOff } from "lucide-react";
import { CategoryCombobox } from "@/components/CategoryCombobox";
import { toast } from "@/hooks/use-toast";
import { validateAmount, validateTextLength, handleNumberPaste, VALIDATION_LIMITS } from "@/lib/validation";

interface AddExpenseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const AddExpenseModal = ({ open, onOpenChange }: AddExpenseModalProps) => {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [accountId, setAccountId] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: accounts } = useBankAccounts();
  const { addExpenseOffline, isOnline } = useOfflineSyncContext();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate amount
    const amountValidation = validateAmount(amount);
    if (!amountValidation.valid) {
      toast({ title: "Validation Error", description: amountValidation.error, variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    // Validate description length
    if (description) {
      const descValidation = validateTextLength(description, VALIDATION_LIMITS.MAX_DESCRIPTION_LENGTH, "Description");
      if (!descValidation.valid) {
        toast({ title: "Validation Error", description: descValidation.error, variant: "destructive" });
        return;
      }
    }

    try {
      const result = await addExpenseOffline({
        amount: parseFloat(amount),
        description: description || null,
        category_id: categoryId || null,
        bank_account_id: accountId || null,
        date,
      });
      
      if (result.success) {
        toast({ 
          title: result.synced ? "Expense added" : "Saved offline", 
          description: result.synced 
            ? "Expense added successfully" 
            : "Expense saved locally. Will sync when online.",
        });
        onOpenChange(false);
        setAmount("");
        setDescription("");
        setCategoryId("");
        setAccountId("");
      }
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display flex items-center gap-2">
            Add Expense
            {!isOnline && (
              <span className="inline-flex items-center gap-1 text-xs font-normal text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                <WifiOff className="h-3 w-3" />
                Offline
              </span>
            )}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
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
              className="text-2xl font-bold"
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
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>

          <Button type="submit" variant="hero" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Adding..." : isOnline ? "Add Expense" : "Save Offline"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
