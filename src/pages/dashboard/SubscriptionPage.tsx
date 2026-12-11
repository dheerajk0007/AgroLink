import { useState, useEffect } from "react";
import { Loader2, CreditCard, CheckCircle2, Shield, Star, Zap, Crown, ArrowRight, RotateCcw, XCircle } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import subscriptionService, { Plan, PlanType, BillingCycle, Subscription } from "@/lib/subscription";

const BILLING_CYCLES: { value: BillingCycle; label: string; discount: number }[] = [
  { value: "monthly", label: "Monthly", discount: 0 },
  { value: "quarterly", label: "Quarterly", discount: 10 },
  { value: "yearly", label: "Yearly", discount: 20 },
];

const PLAN_FEATURES: Record<PlanType, string[]> = {
  basic: ["Weather alerts", "EMI calculator", "Marketplace access"],
  premium: [
    "Weather alerts",
    "EMI calculator",
    "Marketplace access",
    "Priority support",
    "Advanced analytics",
    "Bulk listings (50/month)",
  ],
  enterprise: [
    "Weather alerts",
    "EMI calculator",
    "Marketplace access",
    "Priority support",
    "Advanced analytics",
    "Unlimited listings",
    "API access",
    "Auto-renewal",
  ],
};

const SubscriptionPage = ({ role: propRole }: { role?: "farmer" | "worker" | "owner" | "admin" } = {}) => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const role = propRole || ((user?.role === "equipment_owner" ? "owner" : user?.role || "farmer") as "farmer" | "worker" | "owner" | "admin");
  const [plans, setPlans] = useState<Plan[]>([]);
  const [currentSubscription, setCurrentSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPlan, setSelectedPlan] = useState<PlanType>("premium");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [showPaymentDialog, setShowPaymentDialog] = useState(false);
  const [checkoutData, setCheckoutData] = useState<unknown>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [plansData, subData] = await Promise.all([
        subscriptionService.getPlans(),
        subscriptionService.getMySubscription().catch(() => null),
      ]);
      setPlans(plansData);
      setCurrentSubscription(subData);
      if (subData && subData.planType !== "basic") {
        setSelectedPlan(subData.planType);
      }
    } catch (error) {
      toast.error("Failed to load subscription data");
    } finally {
      setLoading(false);
    }
  };

  const getPlanPrice = (plan: Plan) => {
    const basePrice = plan.price;
    if (basePrice === 0) return 0;
    const cycle = BILLING_CYCLES.find((c) => c.value === billingCycle);
    const discount = cycle?.discount || 0;
    return Math.round(basePrice * (1 - discount / 100));
  };

  const getOriginalPrice = (plan: Plan) => {
    return plan.price;
  };

  const handleSubscribe = async () => {
    const plan = plans.find((p) => p.type === selectedPlan);
    if (!plan) return;

    if (plan.price === 0) {
      // Free plan - subscribe directly
      setPaymentLoading(true);
      try {
        await subscriptionService.subscribe({ planType: selectedPlan, billingCycle });
        toast.success(`Subscribed to ${plan.name} plan!`);
        loadData();
      } catch (error) {
        const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
        toast.error(message || "Failed to subscribe");
      } finally {
        setPaymentLoading(false);
      }
      return;
    }

    // Paid plan - show payment dialog
    setPaymentLoading(true);
    try {
      const result = await subscriptionService.subscribe({ planType: selectedPlan, billingCycle, paymentMethod: "razorpay" });
      setCheckoutData(result.checkout);
      setShowPaymentDialog(true);
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message || "Failed to initiate payment");
    } finally {
      setPaymentLoading(false);
    }
  };

  const handlePaymentSuccess = async () => {
    // The payment verification is handled by the PaymentFlow component
    // We just need to reload the subscription data
    loadData();
    setShowPaymentDialog(false);
  };

  const handleCancelSubscription = async () => {
    if (!confirm("Are you sure you want to cancel your subscription? You'll lose access to premium features immediately.")) {
      return;
    }

    try {
      await subscriptionService.cancel("User cancelled from dashboard");
      toast.success("Subscription cancelled");
      loadData();
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message || "Failed to cancel subscription");
    }
  };

  const isCurrentPlan = (planType: PlanType) => {
    return currentSubscription?.planType === planType && currentSubscription?.isActive;
  };

  const getPlanIcon = (type: PlanType) => {
    switch (type) {
      case "basic":
        return <Shield className="h-8 w-8" />;
      case "premium":
        return <Star className="h-8 w-8" />;
      case "enterprise":
        return <Crown className="h-8 w-8" />;
    }
  };

  if (loading) {
    return (
      <DashboardLayout role={role}>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout role={role}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Subscription & Plans</h1>
          <p className="text-muted-foreground">Choose the plan that best fits your farming needs</p>
        </div>

        {/* Current Subscription */}
        {currentSubscription && currentSubscription.planType !== "basic" && (
          <Card className="border-primary">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                    {getPlanIcon(currentSubscription.planType)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{currentSubscription.planName || currentSubscription.planType}</h3>
                    <p className="text-sm text-muted-foreground">
                      {currentSubscription.isActive
                        ? `Active • ${currentSubscription.daysRemaining} days remaining`
                        : "Expired"}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {currentSubscription.autoRenewal && (
                    <Badge variant="secondary" className="gap-1">
                      <RotateCcw className="h-3 w-3" /> Auto-renewal enabled
                    </Badge>
                  )}
                  <Button variant="outline" size="sm" onClick={handleCancelSubscription}>
                    <XCircle className="h-4 w-4 mr-1" /> Cancel
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const price = getPlanPrice(plan);
            const originalPrice = getOriginalPrice(plan);
            const isCurrent = isCurrentPlan(plan.type);
            const features = PLAN_FEATURES[plan.type] || [];

            return (
              <Card
                key={plan.type}
                className={`relative flex flex-col h-full ${isCurrent ? "border-primary ring-2 ring-primary/20" : ""}`}
              >
                {plan.isPopular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge className="bg-primary text-primary-foreground px-3 py-1">Most Popular</Badge>
                  </div>
                )}

                <CardHeader className="text-center pb-2">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3">
                    {getPlanIcon(plan.type)}
                  </div>
                  <CardTitle className="text-xl">{plan.name}</CardTitle>
                  <div className="mt-2 flex items-baseline justify-center gap-1">
                    {price === 0 ? (
                      <span className="text-3xl font-bold text-emerald-600">Free</span>
                    ) : (
                      <>
                        <span className="text-3xl font-bold">₹{price.toLocaleString()}</span>
                        <span className="text-muted-foreground">/month</span>
                      </>
                    )}
                    {originalPrice > price && (
                      <span className="text-sm line-through text-muted-foreground">₹{originalPrice.toLocaleString()}/mo</span>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col">
                  <ul className="space-y-3 mb-6 flex-1">
                    {features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm">
                        <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button
                    className="w-full"
                    size="lg"
                    variant={isCurrent ? "outline" : plan.isPopular ? "default" : "outline"}
                    disabled={isCurrent || paymentLoading}
                    onClick={() => {
                      setSelectedPlan(plan.type);
                      if (!isCurrent) handleSubscribe();
                    }}
                  >
                    {isCurrent ? "Current Plan" : plan.price === 0 ? "Select Free Plan" : "Subscribe Now"}
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Billing Cycle Selector */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Billing Cycle</CardTitle>
          </CardHeader>
          <CardContent>
            <RadioGroup value={billingCycle} onValueChange={(v) => setBillingCycle(v as BillingCycle)} className="flex flex-wrap gap-4">
              {BILLING_CYCLES.map((cycle) => (
                <div key={cycle.value} className="flex items-center gap-2">
                  <RadioGroupItem value={cycle.value} className="mt-0.5" />
                  <Label className="cursor-pointer">
                    <span className="font-medium">{cycle.label}</span>
                    {cycle.discount > 0 && (
                      <span className="ml-2 text-xs text-emerald-600 font-semibold">Save {cycle.discount}%</span>
                    )}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </CardContent>
        </Card>

        {/* Payment Dialog */}
        <Dialog open={showPaymentDialog} onOpenChange={setShowPaymentDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Complete Payment</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <p className="text-sm text-muted-foreground">
                You will be redirected to Razorpay to complete the payment securely.
              </p>
              <div className="p-4 bg-muted rounded-lg">
                <p className="font-medium">Plan: {plans.find((p) => p.type === selectedPlan)?.name}</p>
                <p className="font-medium">Billing: {BILLING_CYCLES.find((c) => c.value === billingCycle)?.label}</p>
                <p className="font-medium text-lg text-primary">Amount: ₹{getPlanPrice(plans.find((p) => p.type === selectedPlan)!).toLocaleString()}</p>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowPaymentDialog(false)} disabled={paymentLoading}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  // The PayButton component will handle the actual payment flow
                  setShowPaymentDialog(false);
                }}
                disabled={paymentLoading}
                className="bg-emerald-600 hover:bg-emerald-700"
              >
                {paymentLoading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Proceed to Payment
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Features Comparison */}
        <section className="space-y-4">
          <h3 className="font-semibold">Feature Comparison</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b text-left text-muted-foreground">
                  <th className="p-3">Feature</th>
                  {plans.map((plan) => (
                    <th key={plan.type} className="p-3 text-center font-medium">
                      {plan.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  "Weather alerts",
                  "EMI calculator",
                  "Marketplace access",
                  "Priority support",
                  "Advanced analytics",
                  "Bulk listings",
                  "API access",
                  "Auto-renewal",
                ].map((feature) => (
                  <tr key={feature} className="border-b">
                    <td className="p-3 font-medium">{feature}</td>
                    {plans.map((plan) => (
                      <td key={plan.type} className="p-3 text-center">
                        {PLAN_FEATURES[plan.type].includes(feature) ? (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 mx-auto" />
                        ) : (
                          <XCircle className="h-4 w-4 text-muted-foreground mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default SubscriptionPage;