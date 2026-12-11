import { useState } from "react";
import { Loader2, IndianRupee, Banknote, CreditCard, CheckCircle2, AlertTriangle, Calendar, ArrowUpRight } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useLanguage } from "@/contexts/LanguageContext";
import { formatINR } from "@/lib/format";
import { earnings } from "@/services/orders";
import { useMutation, useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

type WithdrawalMethod = "bank_transfer" | "upi" | "wallet";

const WithdrawEarningsPage = () => {
  const { t } = useLanguage();
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState<WithdrawalMethod>("bank_transfer");
  const [bankDetails, setBankDetails] = useState({
    accountHolder: "",
    accountNumber: "",
    ifsc: "",
    bankName: "",
  });
  const [upiId, setUpiId] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const { data: earningsData, isLoading: earningsLoading } = useQuery({
    queryKey: ["earnings"],
    queryFn: earnings,
  });

  const netEarnings = earningsData?.net || 0;
  const pendingAmount = earningsData?.pendingAmount || 0;
  const availableForWithdrawal = netEarnings - pendingAmount;

  interface WithdrawalPayload {
    amount: number;
    method: "bank_transfer" | "upi" | "wallet";
    bankDetails?: {
      accountHolder: string;
      accountNumber: string;
      ifsc: string;
      bankName: string;
    };
    upiId?: string;
  }

  const withdrawMutation = useMutation({
    mutationFn: async (payload: WithdrawalPayload) => {
      const { data } = await api.post("/withdrawals", payload);
      return data;
    },
    onSuccess: (data) => {
      toast.success(data.message || "Withdrawal request submitted successfully");
      setShowSuccess(true);
      setAmount("");
      setBankDetails({ accountHolder: "", accountNumber: "", ifsc: "", bankName: "" });
      setUpiId("");
    },
    onError: (error: unknown) => {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message || "Failed to submit withdrawal request");
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const amt = parseFloat(amount);
    if (isNaN(amt) || amt <= 0) {
      toast.error("Please enter a valid amount");
      return;
    }

    if (amt > availableForWithdrawal) {
      toast.error(`Amount exceeds available balance (${formatINR(availableForWithdrawal)})`);
      return;
    }

    if (amt < 100) {
      toast.error("Minimum withdrawal amount is ₹100");
      return;
    }

    const payload: WithdrawalPayload = {
      amount: amt,
      method,
    };

    if (method === "bank_transfer") {
      if (!bankDetails.accountHolder || !bankDetails.accountNumber || !bankDetails.ifsc || !bankDetails.bankName) {
        toast.error("Please fill in all bank details");
        return;
      }
      payload.bankDetails = bankDetails;
    } else if (method === "upi") {
      if (!upiId) {
        toast.error("Please enter your UPI ID");
        return;
      }
      payload.upiId = upiId;
    }

    withdrawMutation.mutate(payload);
  };

  const WITHDRAWAL_METHODS: { value: WithdrawalMethod; label: string; icon: React.ReactNode; description: string }[] = [
    {
      value: "bank_transfer",
      label: "Bank Transfer",
      icon: <Banknote className="h-5 w-5" />,
      description: "Transfer to your bank account (1-2 business days)",
    },
    {
      value: "upi",
      label: "UPI",
      icon: <CreditCard className="h-5 w-5" />,
      description: "Instant transfer to your UPI ID",
    },
    {
      value: "wallet",
      label: "AgroLink Wallet",
      icon: <IndianRupee className="h-5 w-5" />,
      description: "Keep funds in your AgroLink wallet for future use",
    },
  ];

  if (showSuccess) {
    return (
      <DashboardLayout role="worker">
        <div className="max-w-md mx-auto text-center space-y-6 mt-12">
          <div className="mx-auto w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center">
            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold">Withdrawal Request Submitted</h2>
            <p className="text-muted-foreground mt-2">
              Your withdrawal request for {formatINR(parseFloat(amount))} has been submitted successfully.
            </p>
          </div>
          <Card>
            <CardContent className="p-6 space-y-4">
              <div className="text-center">
                <p className="text-3xl font-bold text-primary">{formatINR(parseFloat(amount))}</p>
                <p className="text-sm text-muted-foreground">Amount requested</p>
              </div>
              <div className="text-center">
                <Badge variant="outline" className="text-sm">
                  {method === "bank_transfer" ? "Bank Transfer" : method === "upi" ? "UPI" : "Wallet"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {method === "bank_transfer" && "Funds will be transferred within 1-2 business days."}
                {method === "upi" && "Funds will be credited instantly to your UPI ID."}
                {method === "wallet" && "Funds are now available in your AgroLink wallet."}
              </p>
            </CardContent>
          </Card>
          <Button onClick={() => { setShowSuccess(false); window.location.reload(); }} className="w-full">
            Back to Withdrawals
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role="worker">
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Withdraw Earnings</h1>
          <p className="text-muted-foreground">Transfer your earnings to your bank account or wallet</p>
        </div>

        {/* Balance Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Net Earnings</p>
                <p className="text-2xl font-bold text-foreground">{formatINR(netEarnings)}</p>
              </div>
              <IndianRupee className="h-8 w-8 text-emerald-500" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-amber-600">{formatINR(pendingAmount)}</p>
              </div>
              <Calendar className="h-8 w-8 text-amber-500" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Available</p>
                <p className="text-2xl font-bold text-primary">{formatINR(availableForWithdrawal)}</p>
              </div>
              <ArrowUpRight className="h-8 w-8 text-blue-500" />
            </CardContent>
          </Card>
        </div>

        {/* Withdrawal Form */}
        <Card>
          <CardHeader>
            <CardTitle>New Withdrawal Request</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Amount */}
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  min="100"
                  max={availableForWithdrawal}
                  disabled={withdrawMutation.isPending}
                />
                <p className="text-xs text-muted-foreground">
                  Minimum ₹100 • Maximum {formatINR(availableForWithdrawal)} available
                </p>
              </div>

              <Separator />

              {/* Method Selection */}
              <div className="space-y-2">
                <Label>Withdrawal Method</Label>
                <RadioGroup value={method} onValueChange={(v) => setMethod(v as WithdrawalMethod)} className="space-y-3">
                  {WITHDRAWAL_METHODS.map((m) => (
                    <div key={m.value} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors">
                      <RadioGroupItem value={m.value} className="mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-primary">{m.icon}</span>
                          <span className="font-medium">{m.label}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1">{m.description}</p>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              {/* Bank Details */}
              {method === "bank_transfer" && (
                <div className="space-y-4 border-t pt-6">
                  <h4 className="font-semibold">Bank Account Details</h4>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label htmlFor="accountHolder">Account Holder Name</Label>
                      <Input
                        id="accountHolder"
                        value={bankDetails.accountHolder}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountHolder: e.target.value })}
                        placeholder="As per bank records"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="bankName">Bank Name</Label>
                      <Input
                        id="bankName"
                        value={bankDetails.bankName}
                        onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                        placeholder="e.g., State Bank of India"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="accountNumber">Account Number</Label>
                      <Input
                        id="accountNumber"
                        type="number"
                        value={bankDetails.accountNumber}
                        onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                        placeholder="Account number"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="ifsc">IFSC Code</Label>
                      <Input
                        id="ifsc"
                        value={bankDetails.ifsc}
                        onChange={(e) => setBankDetails({ ...bankDetails, ifsc: e.target.value.toUpperCase() })}
                        placeholder="e.g., SBIN0001234"
                        maxLength={11}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* UPI Details */}
              {method === "upi" && (
                <div className="space-y-4 border-t pt-6">
                  <h4 className="font-semibold">UPI Details</h4>
                  <div className="space-y-1.5">
                    <Label htmlFor="upiId">UPI ID</Label>
                    <Input
                      id="upiId"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="e.g., yourname@upi"
                    />
                    <p className="text-xs text-muted-foreground">Enter your UPI ID (e.g., name@bank, phone@upi)</p>
                  </div>
                </div>
              )}

              {/* Wallet Option */}
              {method === "wallet" && (
                <div className="space-y-4 border-t pt-6">
                  <div className="p-4 bg-muted rounded-lg text-center">
                    <IndianRupee className="h-8 w-8 text-primary mx-auto mb-2" />
                    <p className="font-medium">Funds will be added to your AgroLink Wallet</p>
                    <p className="text-sm text-muted-foreground mt-1">Use for future bookings, EMI payments, or withdraw later</p>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={withdrawMutation.isPending || availableForWithdrawal < 100}
              >
                {withdrawMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Processing...
                  </>
                ) : (
                  `Request Withdrawal • {formatINR(parseFloat(amount) || 0)}`
                )}
              </Button>

              {availableForWithdrawal < 100 && (
                <p className="text-center text-sm text-muted-foreground">
                  Minimum withdrawal amount is ₹100. Your available balance is {formatINR(availableForWithdrawal)}.
                </p>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Recent Withdrawals */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Withdrawals</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-center text-muted-foreground py-8">
              Withdrawal history will appear here after your first request.
            </p>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default WithdrawEarningsPage;