import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import apiClient from "@/services/api";
import { groupsService } from "@/services/dataService";
import { useQueryClient } from "@tanstack/react-query";

interface GroupItem {
  id: string;
  name: string;
}

interface MoveToGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  expense: {
    id: string;
    description: string | null;
    amount: number;
  } | null;
}

export function MoveToGroupModal({ open, onOpenChange, expense }: MoveToGroupModalProps) {
  const queryClient = useQueryClient();
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState("");
  const [keepPersonal, setKeepPersonal] = useState(true);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSelectedGroupId("");
    setLoading(true);
    groupsService
      .getGroups()
      .then((data) => setGroups(data || []))
      .catch(() => toast.error("Failed to load groups"))
      .finally(() => setLoading(false));
  }, [open]);

  const handleSubmit = async () => {
    if (!expense || !selectedGroupId) return;
    try {
      setSubmitting(true);
      await apiClient.post(`/expenses/${expense.id}/move-to-group`, {
        group_id: selectedGroupId,
        keep_personal: keepPersonal,
      });
      toast.success("Transaction added to group (split equally)");
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["bank_accounts"] });
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to move transaction to group");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Split in a Group
          </DialogTitle>
          <DialogDescription>
            {expense
              ? `Split "${expense.description || "Transaction"}" (₹${expense.amount.toLocaleString()}) equally with a group.`
              : "Select a group to split this transaction with."}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label>Select Group</Label>
            <Select value={selectedGroupId} onValueChange={setSelectedGroupId} disabled={loading}>
              <SelectTrigger>
                <SelectValue placeholder={loading ? "Loading groups..." : "Choose a group"} />
              </SelectTrigger>
              <SelectContent>
                {groups.length === 0 ? (
                  <SelectItem value="none" disabled>
                    No groups found
                  </SelectItem>
                ) : (
                  groups.map((g) => (
                    <SelectItem key={g.id} value={g.id}>
                      {g.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
            <div>
              <Label className="text-sm">Keep in personal transactions</Label>
              <p className="text-xs text-muted-foreground">
                Recommended so your bank account balance stays accurate since you paid the bill.
              </p>
            </div>
            <Switch checked={keepPersonal} onCheckedChange={setKeepPersonal} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!selectedGroupId || submitting}>
            {submitting ? "Splitting..." : "Add to Group"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
