import { formatDistanceToNow } from "date-fns";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { InAppNotification } from "@/lib/notifications";
import { useNotifications } from "@/hooks/useNotifications";
import { cn } from "@/lib/utils";

interface NotificationListProps {
  notifications: InAppNotification[];
  maxHeight?: string;
  showDismiss?: boolean;
}

export const NotificationList = ({
  notifications,
  maxHeight = "400px",
  showDismiss = true,
}: NotificationListProps) => {
  const { markAsRead, dismiss } = useNotifications();

  if (notifications.length === 0) {
    return (
      <div className="p-6 text-center text-muted-foreground text-sm">
        No notifications
      </div>
    );
  }

  return (
    <ScrollArea style={{ maxHeight }}>
      <div className="divide-y">
        {notifications.map((notification) => (
          <div
            key={notification.id}
            className={cn(
              "p-3 hover:bg-muted/50 transition-colors cursor-pointer relative",
              !notification.read && "bg-primary/5"
            )}
            onClick={() => markAsRead(notification.id)}
          >
            <div className="flex gap-3">
              <div className="text-2xl shrink-0">
                {notification.icon || "📣"}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-sm text-foreground">
                    {notification.title}
                  </p>
                  {!notification.read && (
                    <span className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  {notification.body}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true })}
                </p>
              </div>
              {showDismiss && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 shrink-0 text-muted-foreground hover:text-foreground"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismiss(notification.id);
                  }}
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  );
};
