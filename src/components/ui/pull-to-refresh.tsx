import { useEffect, useState, useRef } from "react";
import { RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";

interface PullToRefreshProps {
    onRefresh: () => Promise<void>;
    children: React.ReactNode;
    className?: string;
}

const PULL_THRESHOLD = 80; // Distance to trigger refresh (px)

export function PullToRefresh({
    onRefresh,
    children,
    className,
}: PullToRefreshProps) {
    const [isPulling, setIsPulling] = useState(false);
    const [pullDistance, setPullDistance] = useState(0);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const startY = useRef(0);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        let pulling = false;

        const handleTouchStart = (e: TouchEvent) => {
            // Only trigger if at top of scroll
            if (container.scrollTop === 0) {
                startY.current = e.touches[0].clientY;
                pulling = true;
            }
        };

        const handleTouchMove = (e: TouchEvent) => {
            if (!pulling || isRefreshing) return;

            const currentY = e.touches[0].clientY;
            const distance = currentY - startY.current;

            if (distance > 0 && container.scrollTop === 0) {
                setIsPulling(true);
                setPullDistance(Math.min(distance, PULL_THRESHOLD * 1.5));

                // Prevent default scroll behavior when pulling
                if (distance > 10) {
                    e.preventDefault();
                }
            }
        };

        const handleTouchEnd = async () => {
            if (!pulling) return;

            pulling = false;

            if (pullDistance >= PULL_THRESHOLD && !isRefreshing) {
                setIsRefreshing(true);
                try {
                    await onRefresh();
                } catch (error) {
                    console.error("Refresh error:", error);
                } finally {
                    setIsRefreshing(false);
                }
            }

            setIsPulling(false);
            setPullDistance(0);
        };

        container.addEventListener("touchstart", handleTouchStart, { passive: true });
        container.addEventListener("touchmove", handleTouchMove, { passive: false });
        container.addEventListener("touchend", handleTouchEnd, { passive: true });

        return () => {
            container.removeEventListener("touchstart", handleTouchStart);
            container.removeEventListener("touchmove", handleTouchMove);
            container.removeEventListener("touchend", handleTouchEnd);
        };
    }, [pullDistance, isRefreshing, onRefresh]);

    const pullProgress = Math.min((pullDistance / PULL_THRESHOLD) * 100, 100);
    const showIcon = isPulling || isRefreshing;

    return (
        <div ref={containerRef} className={cn("relative h-full overflow-auto scroll-smooth-touch", className)}>
            {/* Pull indicator */}
            <div
                className={cn(
                    "absolute top-0 left-0 right-0 flex items-center justify-center transition-all duration-200 z-10",
                    showIcon ? "opacity-100" : "opacity-0"
                )}
                style={{
                    height: `${pullDistance}px`,
                }}
            >
                <div className="flex flex-col items-center justify-center">
                    <RefreshCw
                        className={cn(
                            "w-6 h-6 text-primary transition-transform",
                            isRefreshing && "animate-spin",
                            !isRefreshing && pullProgress === 100 && "rotate-180"
                        )}
                        style={{
                            transform: !isRefreshing ? `rotate(${pullProgress * 1.8}deg)` : undefined,
                        }}
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                        {isRefreshing
                            ? "Refreshing..."
                            : pullProgress >= 100
                                ? "Release to refresh"
                                : "Pull to refresh"}
                    </p>
                </div>
            </div>

            {/* Content */}
            <div
                className="transition-transform duration-200"
                style={{
                    transform: `translateY(${isPulling ? pullDistance : 0}px)`,
                }}
            >
                {children}
            </div>
        </div>
    );
}
