import { useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Download, Upload, FileSpreadsheet, AlertCircle } from "lucide-react";
import { useGroupMembers, useAddGroupExpense, getMemberDisplayName } from "@/hooks/useGroups";
import { toast } from "sonner";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface ImportExpensesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
}

interface ParsedExpense {
  date: string;
  description: string;
  amount: number;
  paidBy: string;
}

export function ImportExpensesModal({ open, onOpenChange, groupId }: ImportExpensesModalProps) {
  const { data: members = [] } = useGroupMembers(groupId);
  const addExpense = useAddGroupExpense();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [parsedExpenses, setParsedExpenses] = useState<ParsedExpense[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [importing, setImporting] = useState(false);

  const downloadSampleCSV = () => {
    const memberNames = members.map((m) => getMemberDisplayName(m)).join(" / ");
    const headers = ["Date", "Description", "Amount", "Paid By"];
    const sampleRows = [
      ["2024-01-15", "Dinner at restaurant", "45.00", members[0] ? getMemberDisplayName(members[0]) : "John"],
      ["2024-01-16", "Groceries", "32.50", members[1] ? getMemberDisplayName(members[1]) : "Jane"],
      ["2024-01-17", "Movie tickets", "24.00", members[0] ? getMemberDisplayName(members[0]) : "John"],
    ];
    
    const csvContent = [
      headers.join(","),
      ...sampleRows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
    ].join("\n");

    const instructions = `# Group Expense Import Template
# 
# Instructions:
# 1. Keep the header row (Date, Description, Amount, Paid By)
# 2. Date format: YYYY-MM-DD (e.g., 2024-01-15)
# 3. Amount: Numbers only, no currency symbols
# 4. Paid By: Must match a member name exactly
# 
# Current members: ${memberNames}
#
# Delete these instruction lines before importing!

${csvContent}`;

    const blob = new Blob([instructions], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "expense-import-template.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  const parseCSV = (text: string): { expenses: ParsedExpense[]; errors: string[] } => {
    const lines = text.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#"));
    const expenses: ParsedExpense[] = [];
    const errors: string[] = [];

    // Skip header row
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      // Parse CSV properly (handle quoted values)
      const matches = line.match(/("([^"]*)"|[^,]+)/g);
      if (!matches || matches.length < 4) {
        errors.push(`Row ${i + 1}: Invalid format`);
        continue;
      }

      const values = matches.map((v) => v.replace(/^"|"$/g, "").trim());
      const [date, description, amountStr, paidBy] = values;

      // Validate date
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        errors.push(`Row ${i + 1}: Invalid date format "${date}". Use YYYY-MM-DD`);
        continue;
      }

      // Validate amount
      const amount = parseFloat(amountStr);
      if (isNaN(amount) || amount <= 0) {
        errors.push(`Row ${i + 1}: Invalid amount "${amountStr}"`);
        continue;
      }

      // Validate member
      const member = members.find(
        (m) => getMemberDisplayName(m).toLowerCase() === paidBy.toLowerCase()
      );
      if (!member) {
        errors.push(`Row ${i + 1}: Unknown member "${paidBy}"`);
        continue;
      }

      expenses.push({
        date,
        description,
        amount,
        paidBy: member.id,
      });
    }

    return { expenses, errors };
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const { expenses, errors } = parseCSV(text);
      setParsedExpenses(expenses);
      setErrors(errors);
      
      if (expenses.length > 0) {
        toast.success(`Parsed ${expenses.length} expense(s)`);
      }
    } catch (err) {
      toast.error("Failed to read file");
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImport = async () => {
    if (parsedExpenses.length === 0) return;

    setImporting(true);
    let successCount = 0;

    for (const expense of parsedExpenses) {
      try {
        // Create equal splits for all members
        const splitAmount = expense.amount / members.length;
        const splits = members.map((m) => ({
          memberId: m.id,
          amount: splitAmount,
        }));

        await addExpense.mutateAsync({
          groupId,
          description: expense.description,
          amount: expense.amount,
          paidByMemberId: expense.paidBy,
          splitType: "equal",
          date: expense.date,
          splits,
        });
        successCount++;
      } catch (err) {
        console.error("Failed to import expense:", err);
      }
    }

    setImporting(false);
    toast.success(`Imported ${successCount} of ${parsedExpenses.length} expenses`);
    setParsedExpenses([]);
    setErrors([]);
    onOpenChange(false);
  };

  const getMemberNameById = (id: string) => {
    const member = members.find((m) => m.id === id);
    return member ? getMemberDisplayName(member) : "Unknown";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Expenses</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* Download Template */}
          <div className="p-4 rounded-lg border border-dashed">
            <div className="flex items-center gap-3 mb-2">
              <FileSpreadsheet className="w-8 h-8 text-muted-foreground" />
              <div>
                <p className="font-medium">Download Template</p>
                <p className="text-sm text-muted-foreground">
                  Get a sample CSV file with the correct format
                </p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={downloadSampleCSV}>
              <Download className="w-4 h-4 mr-2" />
              Download Template
            </Button>
          </div>

          {/* Upload File */}
          <div className="space-y-2">
            <Label>Upload CSV File</Label>
            <Input
              ref={fileInputRef}
              type="file"
              accept=".csv,.txt"
              onChange={handleFileSelect}
            />
          </div>

          {/* Errors */}
          {errors.length > 0 && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <ul className="list-disc list-inside text-sm space-y-1">
                  {errors.slice(0, 5).map((err, i) => (
                    <li key={i}>{err}</li>
                  ))}
                  {errors.length > 5 && (
                    <li>...and {errors.length - 5} more errors</li>
                  )}
                </ul>
              </AlertDescription>
            </Alert>
          )}

          {/* Preview */}
          {parsedExpenses.length > 0 && (
            <div className="space-y-2">
              <Label>Preview ({parsedExpenses.length} expenses)</Label>
              <div className="max-h-48 overflow-y-auto space-y-2 p-2 bg-secondary/30 rounded-lg">
                {parsedExpenses.map((exp, i) => (
                  <div 
                    key={i} 
                    className="flex items-center justify-between p-2 bg-background rounded text-sm"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="truncate font-medium">{exp.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {exp.date} • {getMemberNameById(exp.paidBy)}
                      </p>
                    </div>
                    <span className="font-bold ml-2">${exp.amount.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              onClick={handleImport} 
              disabled={parsedExpenses.length === 0 || importing}
            >
              <Upload className="w-4 h-4 mr-2" />
              {importing ? "Importing..." : `Import ${parsedExpenses.length} Expenses`}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
