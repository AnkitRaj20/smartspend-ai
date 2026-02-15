import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle2, Bug, Wrench } from "lucide-react";
import apiClient from "@/services/api";
import { toast } from "sonner";

interface GroupDebugPanelProps {
    groupId: string;
}

export function GroupDebugPanel({ groupId }: GroupDebugPanelProps) {
    const [debugData, setDebugData] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [repairing, setRepairing] = useState(false);

    const loadDebugInfo = async () => {
        setLoading(true);
        try {
            const response = await apiClient.get(`/groups/${groupId}/debug`);
            setDebugData(response.data.data);
        } catch (error) {
            console.error("Failed to load debug info:", error);
            toast.error("Failed to load debug info");
        } finally {
            setLoading(false);
        }
    };

    const repairSplits = async () => {
        setRepairing(true);
        try {
            const response = await apiClient.post(`/groups/${groupId}/repair-splits`);
            toast.success(response.data.message || "Splits repaired successfully!");
            // Reload debug info
            await loadDebugInfo();
        } catch (error: any) {
            console.error("Failed to repair splits:", error);
            toast.error(error.response?.data?.message || "Failed to repair splits");
        } finally {
            setRepairing(false);
        }
    };

    if (!debugData) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="text-base flex items-center gap-2">
                        <Bug className="w-4 h-4" />
                        Debug Balance Issues
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Button onClick={loadDebugInfo} disabled={loading}>
                        {loading ? "Loading..." : "Check for Issues"}
                    </Button>
                </CardContent>
            </Card>
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                    {debugData.isValid ? (
                        <CheckCircle2 className="w-4 h-4 text-success" />
                    ) : (
                        <AlertTriangle className="w-4 h-4 text-destructive" />
                    )}
                    Debug Results
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {/* Validation Status */}
                <div>
                    <p className="text-sm font-medium mb-2">Balance Validation:</p>
                    <div
                        className={`p-3 rounded-lg ${debugData.isValid
                                ? "bg-success/10 text-success"
                                : "bg-destructive/10 text-destructive"
                            }`}
                    >
                        <p className="text-sm font-medium">
                            Sum of all balances: ₹{debugData.balanceSum.toFixed(2)}
                        </p>
                        <p className="text-xs mt-1">
                            {debugData.isValid
                                ? "✓ Balances are correct (sum = 0)"
                                : "✗ Balances don't sum to zero - data issue detected!"}
                        </p>
                    </div>
                </div>

                {/* Repair Button */}
                {!debugData.isValid && (
                    <div className="p-3 bg-primary/10 border border-primary/30 rounded-lg">
                        <p className="text-sm font-medium mb-2 flex items-center gap-2">
                            <Wrench className="w-4 h-4" />
                            Fix Missing Splits
                        </p>
                        <p className="text-xs text-muted-foreground mb-3">
                            This will automatically backfill missing expense splits for all expenses that don't have proper splits recorded.
                        </p>
                        <Button onClick={repairSplits} disabled={repairing} size="sm" className="w-full">
                            {repairing ? "Repairing..." : "🔧 Repair Splits Now"}
                        </Button>
                    </div>
                )}

                {/* Breakdown - Most Important! */}
                {debugData.breakdown && debugData.breakdown.length > 0 && (
                    <div>
                        <p className="text-sm font-medium mb-2">📊 Paid vs Owed:</p>
                        <div className="space-y-2">
                            {debugData.breakdown.map((item: any, idx: number) => (
                                <div key={idx} className="p-3 bg-secondary/50 rounded text-xs space-y-1">
                                    <p className="font-medium text-sm">{item.name}</p>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Paid:</span>
                                        <span className="font-mono font-medium">₹{Number(item.total_paid).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-muted-foreground">Owed:</span>
                                        <span className="font-mono font-medium">₹{Number(item.total_owed).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between font-medium border-t pt-1 mt-1">
                                        <span>Balance:</span>
                                        <span className={Number(item.total_paid) - Number(item.total_owed) >= 0 ? "text-success" : "text-destructive"}>
                                            ₹{(Number(item.total_paid) - Number(item.total_owed)).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Expense count info */}
                {debugData.expenses && debugData.splits && (
                    <div className="p-2 bg-muted rounded text-xs">
                        <p><strong>{debugData.expenses.length}</strong> expenses found</p>
                        <p><strong>{debugData.splits.length}</strong> splits recorded</p>
                        <p className="text-muted-foreground mt-1">
                            Expected: {debugData.expenses.length * debugData.members.length} splits
                            {debugData.splits.length < debugData.expenses.length * debugData.members.length && (
                                <span className="text-destructive font-medium">
                                    {" "}(Missing: {debugData.expenses.length * debugData.members.length - debugData.splits.length})
                                </span>
                            )}
                        </p>
                    </div>
                )}

                <div className="flex gap-2">
                    <Button onClick={() => setDebugData(null)} variant="outline" size="sm" className="flex-1">
                        Close
                    </Button>
                    <Button onClick={loadDebugInfo} variant="secondary" size="sm" className="flex-1">
                        Refresh
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
