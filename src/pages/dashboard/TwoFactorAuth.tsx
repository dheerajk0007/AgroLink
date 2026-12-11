import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Smartphone, Mail, Shield, AlertTriangle, CheckCircle2, Copy, Eye, EyeOff } from "lucide-react";
import DashboardLayout from "@/components/dashboard/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { useLanguage } from "@/contexts/LanguageContext";
import twoFactorService, { TwoFactorMethod } from "@/lib/twoFactorService";

const METHOD_OPTIONS: { value: TwoFactorMethod; label: string; icon: React.ReactNode; description: string }[] = [
  {
    value: "authenticator",
    label: "Authenticator App",
    icon: <Smartphone className="h-5 w-5" />,
    description: "Use Google Authenticator, Authy, or similar apps (most secure)",
  },
  {
    value: "email",
    label: "Email",
    icon: <Mail className="h-5 w-5" />,
    description: "Receive codes via email",
  },
  {
    value: "sms",
    label: "SMS",
    icon: <Shield className="h-5 w-5" />,
    description: "Receive codes via text message",
  },
];

const TwoFactorAuth = ({ role: propRole }: { role?: "farmer" | "worker" | "owner" | "admin" } = {}) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const role = propRole || ((user?.role === "equipment_owner" ? "owner" : user?.role || "farmer") as "farmer" | "worker" | "owner" | "admin");
  const [method, setMethod] = useState<TwoFactorMethod>("authenticator");
  const [step, setStep] = useState<"choose" | "setup" | "verify" | "complete">("choose");
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [secret, setSecret] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [showCodes, setShowCodes] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [secretCopied, setSecretCopied] = useState(false);

  const handleSetup = async () => {
    setLoading(true);
    try {
      const result = await twoFactorService.setup(method);
      setQrCode(result.qrCode);
      setBackupCodes(result.backupCodes);
      setSecret(result.secret || null);
      setStep("verify");
      toast.success("2FA setup initiated. Please verify to enable.");
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message || "Failed to setup 2FA");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!verificationCode.trim()) {
      toast.error("Please enter the verification code");
      return;
    }

    setLoading(true);
    try {
      const result = await twoFactorService.verify({ code: verificationCode, method });
      if (result.success) {
        if (result.backupCodes) {
          setBackupCodes(result.backupCodes);
        }
        setStep("complete");
        toast.success("Two-factor authentication enabled successfully!");
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      const message = (error as { response?: { data?: { message?: string } } })?.response?.data?.message;
      toast.error(message || "Invalid code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const copyAllCodes = async () => {
    await navigator.clipboard.writeText(backupCodes.join("\n"));
    toast.success("All backup codes copied");
  };

  const renderStepChoose = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Enable Two-Factor Authentication</h2>
        <p className="text-muted-foreground mt-1">Add an extra layer of security to your account</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Choose Your 2FA Method</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup value={method} onValueChange={(v) => setMethod(v as TwoFactorMethod)}>
            {METHOD_OPTIONS.map((opt) => (
              <div key={opt.value} className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors">
                <RadioGroupItem value={opt.value} className="mt-1" />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-primary">{opt.icon}</span>
                    <span className="font-medium">{opt.label}</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">{opt.description}</p>
                </div>
              </div>
            ))}
          </RadioGroup>
        </CardContent>
      </Card>

      <Button onClick={handleSetup} disabled={loading} className="w-full" size="lg">
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Continue
      </Button>
    </div>
  );

  const renderStepSetup = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Setup {method === "authenticator" ? "Authenticator App" : method === "email" ? "Email" : "SMS"} 2FA</h2>
        <p className="text-muted-foreground mt-1">
          {method === "authenticator"
            ? "Scan the QR code with your authenticator app"
            : "A verification code will be sent to your " + (method === "email" ? "email" : "phone")}
        </p>
      </div>

      {method === "authenticator" && qrCode && (
        <Card>
          <CardHeader>
            <CardTitle>Scan QR Code</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="inline-block p-4 bg-white rounded-lg border">
              <img src={qrCode} alt="QR Code for 2FA" className="w-48 h-48" />
            </div>
            {secret && (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Or enter this secret key manually:</p>
                <div className="flex items-center justify-center gap-2">
                  <Input
                    value={showSecret ? secret : "••••••••••••••••"}
                    readOnly
                    className="font-mono text-center max-w-xs"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowSecret(!showSecret)}
                  >
                    {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => copyToClipboard(secret, "Secret key")}>
                    <Copy className="h-4 w-4 mr-1" /> Copy
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {method !== "authenticator" && (
        <Card>
          <CardHeader>
            <CardTitle>Verification Code Sent</CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-muted-foreground">
              A verification code has been sent to your {method === "email" ? "email" : "phone"}.
              Please check and enter it below.
            </p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Backup Codes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Save these backup codes in a safe place. Each code can be used once if you lose access to your 2FA device.
          </p>
          <div className="flex flex-wrap gap-2">
            {backupCodes.map((code, i) => (
              <Badge key={i} variant="outline" className="font-mono text-xs cursor-pointer hover:bg-accent" onClick={() => copyToClipboard(code, `Code ${i + 1}`)}>
                {code}
              </Badge>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={copyAllCodes}>
              <Copy className="h-4 w-4 mr-1" /> Copy All
            </Button>
            <Button variant="outline" onClick={() => setShowCodes(!showCodes)}>
              {showCodes ? <EyeOff className="h-4 w-4 mr-1" /> : <Eye className="h-4 w-4 mr-1" />}
              {showCodes ? "Hide" : "Show"} Codes
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3">
        <Button variant="outline" onClick={() => setStep("choose")} disabled={loading}>
          Back
        </Button>
        <Button onClick={() => setStep("verify")} disabled={loading} className="flex-1">
          I've Scanned / Received Code - Verify
        </Button>
      </div>
    </div>
  );

  const renderStepVerify = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Verify Your Code</h2>
        <p className="text-muted-foreground mt-1">
          Enter the 6-digit code from your {method === "authenticator" ? "authenticator app" : method === "email" ? "email" : "SMS"}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Enter Verification Code</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-center gap-2">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Input
                key={i}
                maxLength={1}
                value={verificationCode[i] || ""}
                onChange={(e) => {
                  const val = e.target.value;
                  if (/^\d?$/.test(val)) {
                    const arr = verificationCode.split("");
                    arr[i] = val;
                    setVerificationCode(arr.join(""));
                    if (val && i < 5) {
                      const nextInput = document.querySelector(`input[data-index="${i + 1}"]`) as HTMLInputElement;
                      nextInput?.focus();
                    }
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === "Backspace" && !verificationCode[i] && i > 0) {
                    const prevInput = document.querySelector(`input[data-index="${i - 1}"]`) as HTMLInputElement;
                    prevInput?.focus();
                  }
                }}
                data-index={i}
                className="w-10 h-12 text-center text-2xl font-bold"
                inputMode="numeric"
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground text-center">
            {backupCodes.length > 0 ? "Or use a backup code" : ""}
          </p>
        </CardContent>
      </Card>

      <Button onClick={handleVerify} disabled={loading || verificationCode.length !== 6} className="w-full" size="lg">
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
        Verify & Enable 2FA
      </Button>

      <Button variant="outline" onClick={() => setStep("setup")} disabled={loading} className="w-full">
        Back to Setup
      </Button>
    </div>
  );

  const renderStepComplete = () => (
    <div className="space-y-6 text-center">
      <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center">
        <CheckCircle2 className="h-8 w-8 text-emerald-600" />
      </div>
      <div>
        <h2 className="text-2xl font-bold">2FA Enabled Successfully!</h2>
        <p className="text-muted-foreground mt-2">Your account is now protected with two-factor authentication.</p>
      </div>

      <Card className="border-emerald-200">
        <CardHeader>
          <CardTitle className="text-emerald-800">Important: Save Your Backup Codes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Store these codes in a safe place. Each code can be used once if you lose access to your 2FA device.
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {backupCodes.map((code, i) => (
              <Badge key={i} variant="outline" className="font-mono text-xs cursor-pointer hover:bg-accent" onClick={() => copyToClipboard(code, `Code ${i + 1}`)}>
                {code}
              </Badge>
            ))}
          </div>
          <Button variant="outline" onClick={copyAllCodes} className="w-full">
            <Copy className="h-4 w-4 mr-1" /> Copy All Backup Codes
          </Button>
        </CardContent>
      </Card>

      <Button onClick={() => navigate(`/dashboard/${role}/settings`)} className="w-full">
        Go to Settings
      </Button>
    </div>
  );

  return (
    <DashboardLayout role={role}>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold">Two-Factor Authentication</h1>
          <p className="text-muted-foreground">Secure your account with an additional verification step</p>
        </div>

        {step === "choose" && renderStepChoose()}
        {step === "setup" && renderStepSetup()}
        {step === "verify" && renderStepVerify()}
        {step === "complete" && renderStepComplete()}
      </div>
    </DashboardLayout>
  );
};

export default TwoFactorAuth;