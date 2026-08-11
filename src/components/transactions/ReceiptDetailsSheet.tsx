import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Receipt, Store, Calendar, Banknote } from "lucide-react";

interface ReceiptDetailsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  receiptDetails: any;
  transactionDate?: string;
  transactionAmount?: number;
}

export function ReceiptDetailsSheet({
  open,
  onOpenChange,
  receiptDetails,
  transactionDate,
  transactionAmount
}: ReceiptDetailsSheetProps) {
  if (!receiptDetails) return null;

  const merchant = receiptDetails.merchant || "Unknown Merchant";
  const lineItems = Array.isArray(receiptDetails.line_items) ? receiptDetails.line_items : [];

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="mb-6 border-b pb-4">
          <div className="flex items-center gap-2 mb-2">
            <Receipt className="w-5 h-5 text-primary" />
            <SheetTitle>Scanned Receipt</SheetTitle>
          </div>
          <SheetDescription>
            Itemized breakdown extracted by AI.
          </SheetDescription>
        </SheetHeader>

        <div className="space-y-6">
          {/* Summary Card */}
          <div className="bg-secondary/20 p-4 rounded-xl space-y-3 border border-border">
            <div className="flex items-center gap-3">
              <div className="bg-background p-2 rounded-lg">
                <Store className="w-4 h-4 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground font-medium">Merchant</p>
                <p className="text-sm font-semibold">{merchant}</p>
              </div>
            </div>
            
            {transactionDate && (
              <div className="flex items-center gap-3">
                <div className="bg-background p-2 rounded-lg">
                  <Calendar className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Date</p>
                  <p className="text-sm font-semibold">{new Date(transactionDate).toLocaleDateString()}</p>
                </div>
              </div>
            )}
            
            {transactionAmount !== undefined && (
              <div className="flex items-center gap-3">
                <div className="bg-background p-2 rounded-lg">
                  <Banknote className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground font-medium">Total Amount</p>
                  <p className="text-sm font-bold text-primary">₹{transactionAmount.toLocaleString('en-IN')}</p>
                </div>
              </div>
            )}
          </div>

          {/* Line Items */}
          <div>
            <h4 className="text-sm font-bold mb-3 flex items-center gap-2">
              <span className="bg-primary/10 text-primary px-2 py-0.5 rounded text-xs">
                {lineItems.length}
              </span>
              Line Items
            </h4>
            
            {lineItems.length > 0 ? (
              <div className="space-y-3">
                {lineItems.map((item: any, index: number) => (
                  <div key={index} className="flex justify-between items-start p-3 bg-secondary/10 rounded-lg border border-transparent hover:border-border transition-colors">
                    <span className="text-sm font-medium pr-4 leading-tight">{item.item_name || "Unknown Item"}</span>
                    <span className="text-sm font-bold whitespace-nowrap">₹{(item.price || 0).toLocaleString('en-IN')}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center p-6 bg-secondary/10 rounded-lg text-sm text-muted-foreground">
                No individual items found on this receipt.
              </div>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
