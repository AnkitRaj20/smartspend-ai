import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Lightbulb } from "lucide-react";

interface EmptyStateProps {
    icon?: ReactNode;
    title: string;
    description: string | ReactNode;
    action?: {
        label: string;
        onClick: () => void;
        icon?: ReactNode;
    };
    secondaryAction?: {
        label: string;
        onClick: () => void;
    };
    tip?: string | ReactNode;
    className?: string;
}

export const EmptyState = ({
    icon,
    title,
    description,
    action,
    secondaryAction,
    tip,
    className = "",
}: EmptyStateProps) => {
    return (
        <Card className={`p-8 md:p-12 ${className}`}>
            <div className="flex flex-col items-center text-center max-w-md mx-auto space-y-4">
                {/* Icon */}
                {icon && (
                    <div className="text-muted-foreground opacity-60">
                        {icon}
                    </div>
                )}

                {/* Title */}
                <h3 className="text-xl font-semibold text-foreground">
                    {title}
                </h3>

                {/* Description */}
                <p className="text-sm text-muted-foreground leading-relaxed">
                    {description}
                </p>

                {/* Actions */}
                {(action || secondaryAction) && (
                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        {action && (
                            <Button onClick={action.onClick} className="gap-2">
                                {action.icon}
                                {action.label}
                            </Button>
                        )}
                        {secondaryAction && (
                            <Button
                                onClick={secondaryAction.onClick}
                                variant="outline"
                            >
                                {secondaryAction.label}
                            </Button>
                        )}
                    </div>
                )}

                {/* Tip */}
                {tip && (
                    <div className="flex gap-2 items-start bg-muted/50 p-3 rounded-lg text-xs text-muted-foreground mt-4">
                        <Lightbulb className="w-4 h-4 flex-shrink-0 mt-0.5 text-primary" />
                        <div className="text-left">
                            {tip}
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};
