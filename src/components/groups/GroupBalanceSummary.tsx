import { useAuth } from "@/contexts/AuthContext";
import { useGroupBalances, useGroupMembers, GroupMember, GroupBalance, getMemberDisplayName } from "@/hooks/useGroups";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowRight, TrendingUp, TrendingDown, CheckCircle2 } from "lucide-react";

interface GroupBalanceSummaryProps {
  groupId: string;
  onSettleUp: (amount: number, toMemberId: string) => void;
}

export function GroupBalanceSummary({ groupId, onSettleUp }: GroupBalanceSummaryProps) {
  const { user } = useAuth();
  const { data: balances = [], isLoading: balancesLoading } = useGroupBalances(groupId);
  const { data: members = [] } = useGroupMembers(groupId);

  // Find current user's member record
  const currentUserMember = members.find((m) => m.user_id === user?.id);

  const getBalanceDisplayName = (balance: GroupBalance) => {
    return balance.name || balance.email || "Unknown";
  };

  // Calculate who owes whom (simplified debts)
  const calculateDebts = () => {
    const positiveBalances = balances.filter((b) => Number(b.balance) > 0.01);
    const negativeBalances = balances.filter((b) => Number(b.balance) < -0.01);

    const debts: { from: string; to: string; amount: number }[] = [];

    // Sort by amount
    const creditors = [...positiveBalances].sort(
      (a, b) => Number(b.balance) - Number(a.balance)
    );
    const debtors = [...negativeBalances].sort(
      (a, b) => Number(a.balance) - Number(b.balance)
    );

    let i = 0;
    let j = 0;

    while (i < creditors.length && j < debtors.length) {
      const creditor = creditors[i];
      const debtor = debtors[j];
      const creditAmount = Number(creditor.balance);
      const debtAmount = Math.abs(Number(debtor.balance));

      const settleAmount = Math.min(creditAmount, debtAmount);

      if (settleAmount > 0.01) {
        debts.push({
          from: debtor.member_id,
          to: creditor.member_id,
          amount: settleAmount,
        });

        creditors[i] = { ...creditor, balance: creditAmount - settleAmount };
        debtors[j] = { ...debtor, balance: -debtAmount + settleAmount };
      }

      if (Number(creditors[i].balance) < 0.01) i++;
      if (Math.abs(Number(debtors[j].balance)) < 0.01) j++;
    }

    return debts;
  };

  const debts = calculateDebts();
  const myBalance = balances.find((b) => b.member_id === currentUserMember?.id);
  const myBalanceAmount = Number(myBalance?.balance || 0);

  const getBalanceById = (memberId: string) => balances.find((b) => b.member_id === memberId);

  if (balancesLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground text-sm">Loading balances...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">Balance Summary</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* My balance */}
        <div
          className={`p-4 rounded-xl ${
            myBalanceAmount > 0.01
              ? "bg-success/10 border border-success/20"
              : myBalanceAmount < -0.01
              ? "bg-destructive/10 border border-destructive/20"
              : "bg-secondary"
          }`}
        >
          <div className="flex items-center gap-2 mb-1">
            {myBalanceAmount > 0.01 ? (
              <TrendingUp className="w-4 h-4 text-success" />
            ) : myBalanceAmount < -0.01 ? (
              <TrendingDown className="w-4 h-4 text-destructive" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-muted-foreground" />
            )}
            <span className="text-sm font-medium text-muted-foreground">Your balance</span>
          </div>
          <p
            className={`text-xl font-bold ${
              myBalanceAmount > 0.01
                ? "text-success"
                : myBalanceAmount < -0.01
                ? "text-destructive"
                : "text-foreground"
            }`}
          >
            {myBalanceAmount > 0.01
              ? `You get ₹${myBalanceAmount.toFixed(2)}`
              : myBalanceAmount < -0.01
              ? `You owe ₹${Math.abs(myBalanceAmount).toFixed(2)}`
              : "You're settled up!"}
          </p>
        </div>

        {/* Settlement suggestions */}
        {debts.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-muted-foreground">Settlements needed</p>
            <div className="space-y-2">
              {debts.map((debt, index) => {
                const fromBalance = getBalanceById(debt.from);
                const toBalance = getBalanceById(debt.to);
                const isMyDebt = debt.from === currentUserMember?.id;

                return (
                  <div
                    key={index}
                    className="flex items-center justify-between p-3 rounded-xl bg-secondary/50"
                  >
                    <div className="flex items-center gap-2 text-sm">
                      <span className={isMyDebt ? "font-medium text-foreground" : "text-muted-foreground"}>
                        {debt.from === currentUserMember?.id ? "You" : getBalanceDisplayName(fromBalance!)}
                      </span>
                      <ArrowRight className="w-4 h-4 text-muted-foreground" />
                      <span className={!isMyDebt && debt.to === currentUserMember?.id ? "font-medium text-foreground" : "text-muted-foreground"}>
                        {debt.to === currentUserMember?.id ? "You" : getBalanceDisplayName(toBalance!)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">₹{debt.amount.toFixed(2)}</span>
                      {isMyDebt && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onSettleUp(debt.amount, debt.to)}
                        >
                          Pay
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {debts.length === 0 && (
          <div className="text-center py-4">
            <CheckCircle2 className="w-8 h-8 text-success mx-auto mb-2" />
            <p className="text-sm text-muted-foreground">Everyone is settled up!</p>
          </div>
        )}

        {/* All member balances */}
        <div className="pt-2 border-t border-border">
          <p className="text-sm font-medium text-muted-foreground mb-2">All members</p>
          <div className="space-y-1">
            {balances.map((balance) => {
              const amount = Number(balance.balance);
              const isMe = balance.member_id === currentUserMember?.id;
              return (
                <div key={balance.member_id} className="flex items-center justify-between text-sm py-1">
                  <span className="text-muted-foreground">
                    {isMe ? "You" : getBalanceDisplayName(balance)}
                  </span>
                  <span
                    className={`font-medium ${
                      amount > 0.01 ? "text-success" : amount < -0.01 ? "text-destructive" : "text-foreground"
                    }`}
                  >
                    {amount > 0.01
                      ? `+₹${amount.toFixed(2)}`
                      : amount < -0.01
                      ? `-₹${Math.abs(amount).toFixed(2)}`
                      : "₹0.00"}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
