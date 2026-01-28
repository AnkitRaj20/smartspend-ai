import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBankAccounts } from "@/hooks/useExpenses";
import { useAddBankAccount, useUpdateBankAccount, useDeleteBankAccount, useUpdatePrimaryBankAccount } from "@/hooks/useBankAccounts";
import { toast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit2, Check, X, BadgeCheck } from "lucide-react";
import { validateBalance, validateTextLength, handleNumberPaste, VALIDATION_LIMITS } from "@/lib/validation";

interface ManageAccountsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ManageAccountsModal = ({ open, onOpenChange }: ManageAccountsModalProps) => {
  const { data: accounts = [] } = useBankAccounts();
  const addAccount = useAddBankAccount();
  const updateAccount = useUpdateBankAccount();
  const deleteAccount = useDeleteBankAccount();
  const updatePrimary = useUpdatePrimaryBankAccount();

  const [newName, setNewName] = useState("");
  const [newBalance, setNewBalance] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editBalance, setEditBalance] = useState("");

  const handleAdd = async () => {
    if (!newName.trim()) {
      toast({ title: "Error", description: "Please enter an account name", variant: "destructive" });
      return;
    }

    // Validate name length
    const nameValidation = validateTextLength(newName.trim(), VALIDATION_LIMITS.MAX_NAME_LENGTH, "Account name");
    if (!nameValidation.valid) {
      toast({ title: "Validation Error", description: nameValidation.error, variant: "destructive" });
      return;
    }

    // Validate balance
    if (newBalance) {
      const balanceValidation = validateBalance(newBalance);
      if (!balanceValidation.valid) {
        toast({ title: "Validation Error", description: balanceValidation.error, variant: "destructive" });
        return;
      }
    }

    try {
      await addAccount.mutateAsync({
        name: newName.trim(),
        initial_balance: parseFloat(newBalance) || 0,
      });
      toast({ title: "Success", description: "Account added successfully" });
      setNewName("");
      setNewBalance("");
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return;

    // Validate name length
    const nameValidation = validateTextLength(editName.trim(), VALIDATION_LIMITS.MAX_NAME_LENGTH, "Account name");
    if (!nameValidation.valid) {
      toast({ title: "Validation Error", description: nameValidation.error, variant: "destructive" });
      return;
    }

    // Validate balance
    const balanceValidation = validateBalance(editBalance);
    if (!balanceValidation.valid) {
      toast({ title: "Validation Error", description: balanceValidation.error, variant: "destructive" });
      return;
    }

    try {
      await updateAccount.mutateAsync({ 
        id, 
        name: editName.trim(),
        current_balance: parseFloat(editBalance) || 0
      });
      toast({ title: "Success", description: "Account updated" });
      setEditingId(null);
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteAccount.mutateAsync(id);
      toast({ title: "Deleted", description: "Account deleted" });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const handleSetPrimary = async (id: string) => {
    try {
      await updatePrimary.mutateAsync(id);
      toast({ title: "Success", description: "Primary account updated" });
    } catch (error: any) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  };

  const startEdit = (id: string, name: string, balance: number) => {
    setEditingId(id);
    setEditName(name);
    setEditBalance(balance.toString());
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display">Manage Accounts</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Add new account */}
          <div className="p-4 rounded-xl bg-secondary/50 space-y-3">
            <Label className="text-sm font-medium">Add New Account</Label>
            <div className="flex gap-2">
              <Input
                placeholder="Account name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                maxLength={VALIDATION_LIMITS.MAX_NAME_LENGTH}
                className="flex-1"
              />
              <Input
                placeholder="Balance"
                type="number"
                min="-999999999.99"
                max="999999999.99"
                step="0.01"
                value={newBalance}
                onChange={(e) => setNewBalance(e.target.value)}
                onPaste={(e) => handleNumberPaste(e, VALIDATION_LIMITS.MAX_BALANCE, (msg) => 
                  toast({ title: "Invalid Input", description: msg, variant: "destructive" })
                )}
                className="w-28"
              />
              <Button size="icon" onClick={handleAdd} disabled={addAccount.isPending}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">Balance range: ₹{VALIDATION_LIMITS.MIN_BALANCE.toLocaleString('en-IN')} to ₹{VALIDATION_LIMITS.MAX_BALANCE.toLocaleString('en-IN')}</p>
          </div>

          {/* Existing accounts */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-muted-foreground">Your Accounts</Label>
            {accounts.length === 0 ? (
              <p className="text-sm text-muted-foreground">No accounts yet.</p>
            ) : (
              accounts.map((acc) => (
                <div
                  key={acc.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-secondary/50"
                >
                  {editingId === acc.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        placeholder="Account name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        maxLength={VALIDATION_LIMITS.MAX_NAME_LENGTH}
                        className="flex-1"
                      />
                      <Input
                        placeholder="Balance"
                        type="number"
                        min="-999999999.99"
                        max="999999999.99"
                        step="0.01"
                        value={editBalance}
                        onChange={(e) => setEditBalance(e.target.value)}
                        onPaste={(e) => handleNumberPaste(e, VALIDATION_LIMITS.MAX_BALANCE, (msg) => 
                          toast({ title: "Invalid Input", description: msg, variant: "destructive" })
                        )}
                        className="w-28"
                      />
                      <Button size="icon" variant="ghost" onClick={() => handleUpdate(acc.id)}>
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => setEditingId(null)}>
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground">{acc.name}</p>
                          {acc.is_primary && (
                            <BadgeCheck className="w-4 h-4  text-primary" />
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Balance: ₹{Number(acc.current_balance || 0).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {!acc.is_primary && (
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleSetPrimary(acc.id)}
                            title="Set as primary"
                          >
                            <BadgeCheck className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => startEdit(acc.id, acc.name, Number(acc.current_balance || 0))}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(acc.id)}
                          disabled={deleteAccount.isPending}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
