import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBudgetLimits } from "@/hooks/useExpenses";
import { useUpdateBudget } from "@/hooks/useBudget";
import { toast } from "@/hooks/use-toast";
import { validateBudget, handleNumberPaste, VALIDATION_LIMITS } from "@/lib/validation";

interface EditBudgetModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const EditBudgetModal = ({ open, onOpenChange }: EditBudgetModalProps) => {
  const { data: budget } = useBudgetLimits();
  const updateBudget = useUpdateBudget();

  const [monthlyLimit, setMonthlyLimit] = useState("");
  const [weeklyLimit, setWeeklyLimit] = useState("");

  useEffect(() => {
    if (budget) {
      setMonthlyLimit(budget.monthly_limit?.toString() || "");
      setWeeklyLimit(budget.weekly_limit?.toString() || "");
    }
  }, [budget]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate monthly limit
    if (monthlyLimit) {
      const monthlyValidation = validateBudget(monthlyLimit);
      if (!monthlyValidation.valid) {
        toast({ title: "Validation Error", description: monthlyValidation.error, variant: "destructive" });
        return;
      }
    }

    // Validate weekly limit
    if (weeklyLimit) {
      const weeklyValidation = validateBudget(weeklyLimit);
      if (!weeklyValidation.valid) {
        toast({ title: "Validation Error", description: weeklyValidation.error, variant: "destructive" });
        return;
      }
    }

    try {
      await updateBudget.mutateAsync({
        monthly_limit: parseFloat(monthlyLimit) || 0,
        weekly_limit: parseFloat(weeklyLimit) || 0,
      });
      toast({ title: "Success", description: "Budget updated successfully" });
      onOpenChange(false);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Edit Budget</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="monthly">Monthly Budget Limit</Label>
            <Input
              id="monthly"
              type="number"
              min="0.01"
              max="99999999.99"
              step="0.01"
              placeholder="0.00"
              value={monthlyLimit}
              onChange={(e) => setMonthlyLimit(e.target.value)}
              onPaste={(e) => handleNumberPaste(e, VALIDATION_LIMITS.MAX_BUDGET, (msg) => 
                toast({ title: "Invalid Input", description: msg, variant: "destructive" })
              )}
              className="text-xl font-bold"
            />
            <p className="text-xs text-muted-foreground">Max: ₹{VALIDATION_LIMITS.MAX_BUDGET.toLocaleString('en-IN')}</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="weekly">Weekly Budget Limit</Label>
            <Input
              id="weekly"
              type="number"
              min="0.01"
              max="99999999.99"
              step="0.01"
              placeholder="0.00"
              value={weeklyLimit}
              onChange={(e) => setWeeklyLimit(e.target.value)}
              onPaste={(e) => handleNumberPaste(e, VALIDATION_LIMITS.MAX_BUDGET, (msg) => 
                toast({ title: "Invalid Input", description: msg, variant: "destructive" })
              )}
              className="text-xl font-bold"
            />
            <p className="text-xs text-muted-foreground">Max: ₹{VALIDATION_LIMITS.MAX_BUDGET.toLocaleString('en-IN')}</p>
          </div>

          <Button type="submit" variant="hero" className="w-full" disabled={updateBudget.isPending}>
            {updateBudget.isPending ? "Saving..." : "Save Budget"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};
