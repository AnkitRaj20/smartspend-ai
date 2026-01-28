import { Trash2, X } from "lucide-react";
import { useState } from "react";
import apiClient from "@/services/api";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

interface BulkActionBarProps {
  selectedIds: string[];
  categories: Category[];
  onClearSelection: () => void;
  onSuccess: () => void;
}

export default function BulkActionBar({
  selectedIds,
  categories,
  onClearSelection,
  onSuccess,
}: BulkActionBarProps) {
  const [loading, setLoading] = useState(false);

  const handleBulkDelete = async () => {
    if (
      !confirm(
        `Are you sure you want to delete ${selectedIds.length} expense(s)?`,
      )
    ) {
      return;
    }

    setLoading(true);
    try {
      await apiClient.post(`/expenses/bulk-delete`, { ids: selectedIds });
      toast.success(`Deleted ${selectedIds.length} expense(s)`);
      onSuccess();
      onClearSelection();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to delete expenses");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 md:left-64 glass border-t border-border shadow-lg p-3 md:p-4 z-50 safe-bottom">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 md:gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={onClearSelection}
            disabled={loading}
            className="h-8 w-8 md:h-10 md:w-10"
          >
            <X className="w-4 h-4 md:w-5 md:h-5" />
          </Button>
          <span className="text-xs md:text-sm font-medium text-foreground">
            {selectedIds.length} selected
          </span>
        </div>

        <Button
          onClick={handleBulkDelete}
          disabled={loading}
          variant="destructive"
          size="sm"
          className="gap-2"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">Delete</span>
        </Button>
      </div>
    </div>
  );
}
