import { WifiOff, Cloud, CloudOff, RefreshCw, Trash2 } from "lucide-react";
import { useOfflineSyncContext } from "@/contexts/OfflineSyncContext";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { format } from "date-fns";

export const OfflineIndicator = () => {
  const {
    isOnline,
    pendingExpenses,
    pendingCount,
    isSyncing,
    syncPendingExpenses,
    removePendingExpense,
    clearPendingExpenses,
  } = useOfflineSyncContext();

  // Don't show anything if online and no pending items
  if (isOnline && pendingCount === 0) return null;

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`gap-2 ${!isOnline ? "text-destructive" : "text-warning"}`}
        >
          {!isOnline ? (
            <WifiOff className="h-4 w-4" />
          ) : pendingCount > 0 ? (
            <CloudOff className="h-4 w-4" />
          ) : (
            <Cloud className="h-4 w-4" />
          )}
          {pendingCount > 0 && (
            <Badge variant="secondary" className="h-5 px-1.5 text-xs">
              {pendingCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80" align="end">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {!isOnline ? (
                <>
                  <WifiOff className="h-4 w-4 text-destructive" />
                  <span className="font-medium text-destructive">Offline</span>
                </>
              ) : (
                <>
                  <Cloud className="h-4 w-4 text-primary" />
                  <span className="font-medium">Online</span>
                </>
              )}
            </div>
            {pendingCount > 0 && isOnline && (
              <Button
                size="sm"
                onClick={() => syncPendingExpenses()}
                disabled={isSyncing}
              >
                <RefreshCw className={`h-3 w-3 mr-1 ${isSyncing ? "animate-spin" : ""}`} />
                {isSyncing ? "Syncing..." : "Sync Now"}
              </Button>
            )}
          </div>

          {pendingCount > 0 ? (
            <>
              <div className="text-sm text-muted-foreground">
                {pendingCount} expense{pendingCount > 1 ? "s" : ""} waiting to sync
              </div>
              
              <ScrollArea className="h-[200px]">
                <div className="space-y-2">
                  {pendingExpenses.map((expense) => (
                    <div
                      key={expense.id}
                      className="flex items-center justify-between p-2 rounded-md bg-muted/50"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm truncate">
                          ${expense.amount.toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {expense.description || "No description"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {format(new Date(expense.created_at), "MMM d, h:mm a")}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        onClick={() => removePendingExpense(expense.id)}
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              <Button
                variant="outline"
                size="sm"
                className="w-full text-destructive"
                onClick={clearPendingExpenses}
              >
                Clear All Pending
              </Button>
            </>
          ) : (
            <div className="text-sm text-muted-foreground">
              {!isOnline
                ? "Expenses you add will be saved locally and synced when you're back online."
                : "All expenses are synced."}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
};
