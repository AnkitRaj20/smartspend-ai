import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmDeleteDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void | Promise<void>;
    title: string;
    description: string;
    itemName?: string;
    isLoading?: boolean;
}

export const ConfirmDeleteDialog = ({
    open,
    onOpenChange,
    onConfirm,
    title,
    description,
    itemName,
    isLoading = false,
}: ConfirmDeleteDialogProps) => {
    const handleConfirm = async () => {
        await onConfirm();
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                        <span className="text-destructive">⚠️</span>
                        {title}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-3 pt-2">
                        {description && <p className="text-sm">{description}</p>}
                        {itemName && (
                            <p className="font-semibold text-foreground bg-muted px-3 py-2 rounded-md">
                                {itemName}
                            </p>
                        )}
                        <p className="text-destructive font-medium text-sm">
                            ⚠️ This action cannot be undone.
                        </p>
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isLoading}>
                        Cancel
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleConfirm}
                        disabled={isLoading}
                        className="bg-destructive hover:bg-destructive/90 focus:ring-destructive"
                    >
                        {isLoading ? "Deleting..." : "Delete"}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};
