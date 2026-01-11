import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useBankAccounts } from "@/hooks/useExpenses";
import { useAddBankAccount, useUpdateBankAccount, useDeleteBankAccount } from "@/hooks/useBankAccounts";
import { toast } from "@/hooks/use-toast";
import { Plus, Trash2, Edit2, Check, X } from "lucide-react";

interface ManageAccountsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ManageAccountsModal = ({ open, onOpenChange }: ManageAccountsModalProps) => {
  const { data: accounts = [] } = useBankAccounts();
  const addAccount = useAddBankAccount();
  const updateAccount = useUpdateBankAccount();
  const deleteAccount = useDeleteBankAccount();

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
                className="flex-1"
              />
              <Input
                placeholder="Balance"
                type="number"
                value={newBalance}
                onChange={(e) => setNewBalance(e.target.value)}
                className="w-28"
              />
              <Button size="icon" onClick={handleAdd} disabled={addAccount.isPending}>
                <Plus className="w-4 h-4" />
              </Button>
            </div>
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
                        className="flex-1"
                      />
                      <Input
                        placeholder="Balance"
                        type="number"
                        value={editBalance}
                        onChange={(e) => setEditBalance(e.target.value)}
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
                      <div>
                        <p className="font-medium text-foreground">{acc.name}</p>
                        <p className="text-sm text-muted-foreground">
                          Balance: \u20b9{Number(acc.current_balance || 0).toFixed(2)}
                        </p>
                      </div>
                      <div className="flex gap-1">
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
