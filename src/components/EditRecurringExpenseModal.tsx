import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CategoryCombobox } from "@/components/CategoryCombobox";
import { useUpdateRecurringExpense, useDeleteRecurringExpense, RecurringExpense, FrequencyType, TransactionType } from "@/hooks/useRecurringExpenses";
import { useBankAccounts } from "@/hooks/useExpenses";
import { toast } from "sonner";
import { TrendingDown, TrendingUp, CalendarIcon, Trash2 } from "lucide-react";
import { validateAmount, validateTextLength, handleNumberPaste, VALIDATION_LIMITS } from "@/lib/validation";
import { getTodayInIST } from "@/lib/dateUtils";
import { ConfirmDeleteDialog } from "@/components/ConfirmDeleteDialog";

interface EditRecurringExpenseModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    expense: RecurringExpense | null;
}

export const EditRecurringExpenseModal = ({ open, onOpenChange, expense }: EditRecurringExpenseModalProps) => {
    const [amount, setAmount] = useState("");
    const [description, setDescription] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [bankAccountId, setBankAccountId] = useState("");
    const [frequency, setFrequency] = useState<FrequencyType>("monthly");
    const [nextDueDate, setNextDueDate] = useState(getTodayInIST());
    const [type, setType] = useState<TransactionType>("expense");
    const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

    const { data: bankAccounts } = useBankAccounts();
    const updateMutation = useUpdateRecurringExpense();
    const deleteMutation = useDeleteRecurringExpense();

    // Load expense data when modal opens
    useEffect(() => {
        if (expense && open) {
            setAmount(expense.amount.toString());
            setDescription(expense.description || "");
            setCategoryId(expense.category_id || "");
            setBankAccountId(expense.bank_account_id || "");
            setFrequency(expense.frequency);
            // Extract date portion from timestamp
            const dateValue = expense.next_due_date ? expense.next_due_date.split('T')[0] : getTodayInIST();
            setNextDueDate(dateValue);
            setType(expense.type);
        }
    }, [expense, open]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!expense) return;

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
            await updateMutation.mutateAsync({
                id: expense.id,
                amount: parseFloat(amount),
                description: description || undefined,
                category_id: categoryId || null,
                bank_account_id: bankAccountId || null,
                frequency,
                type,
                next_due_date: nextDueDate,
            });
            toast.success(type === "expense" ? "Recurring expense updated!" : "Recurring income updated!");
            onOpenChange(false);
        } catch (error) {
            toast.error("Failed to update recurring transaction");
        }
    };

    const handleDeleteClick = () => {
        setDeleteDialogOpen(true);
    };

    const handleDelete = async () => {
        if (!expense) return;

        try {
            await deleteMutation.mutateAsync(expense.id);
            toast.success("Recurring transaction deleted");
            setDeleteDialogOpen(false);
            onOpenChange(false);
        } catch (error) {
            toast.error("Failed to delete");
        }
    };

    const frequencyOptions = [
        { value: "daily", label: "Daily" },
        { value: "weekdays_5", label: "Weekdays (Mon-Fri)" },
        { value: "weekdays_6", label: "6 Days (Mon-Sat)" },
        { value: "weekly", label: "Weekly" },
        { value: "monthly", label: "Monthly" },
    ];

    if (!expense) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Edit Recurring Transaction</DialogTitle>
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
                                <Label htmlFor="nextDueDate">Next Due Date</Label>
                                <div className="relative">
                                    <Input
                                        id="nextDueDate"
                                        type="date"
                                        value={nextDueDate}
                                        onChange={(e) => setNextDueDate(e.target.value)}
                                        className="cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:w-full [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                                        required
                                    />
                                    <CalendarIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                                </div>
                            </div>

                            {type === "expense" && (
                                <div className="space-y-2">
                                    <Label>Category</Label>
                                    <CategoryCombobox
                                        value={categoryId}
                                        onValueChange={setCategoryId}
                                        placeholder="Select category"
                                    />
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

                            <div className="flex gap-2">
                                <Button type="submit" className="flex-1" disabled={updateMutation.isPending}>
                                    {updateMutation.isPending ? "Saving..." : "Save Changes"}
                                </Button>
                                <Button
                                    type="button"
                                    variant="destructive"
                                    size="icon"
                                    onClick={handleDeleteClick}
                                    disabled={deleteMutation.isPending}
                                >
                                    <Trash2 className="w-4 h-4" />
                                </Button>
                            </div>
                        </form>
                    </TabsContent>
                </Tabs>
            </DialogContent>

            <ConfirmDeleteDialog
                open={deleteDialogOpen}
                onOpenChange={setDeleteDialogOpen}
                onConfirm={handleDelete}
                title="Delete Recurring Transaction?"
                description="This will permanently delete:"
                itemName={expense ? `"${expense.description || 'transaction'}" (₹${expense.amount}) - ${expense.type === 'income' ? 'Income' : 'Expense'}` : ""}
                isLoading={deleteMutation.isPending}
            />
        </Dialog>
    );
};
