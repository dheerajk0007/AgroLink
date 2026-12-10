import api from "@/lib/api";

export type TwoFactorMethod = "email" | "sms" | "authenticator";

export interface TwoFactorStatus {
  enabled: boolean;
  method: TwoFactorMethod | null;
  hasBackupCodes: boolean;
  lastVerified?: string;
}

export interface TwoFactorSetup {
  qrCode: string | null;
  backupCodes: string[];
  method: TwoFactorMethod;
  secret?: string;
}

export interface TwoFactorVerify {
  code: string;
  method: TwoFactorMethod;
}

export const twoFactorService = {
  // Get 2FA status
  getStatus: async (): Promise<TwoFactorStatus> => {
    const { data } = await api.get("/2fa/status");
    return data;
  },

  // Setup 2FA
  setup: async (method: TwoFactorMethod): Promise<TwoFactorSetup> => {
    const { data } = await api.post("/2fa/setup", { method });
    return data;
  },

  // Verify 2FA code
  verify: async (payload: TwoFactorVerify): Promise<{ success: boolean; message: string; backupCodes?: string[] }> => {
    const { data } = await api.post("/2fa/verify", payload);
    return data;
  },

  // Disable 2FA
  disable: async (password: string): Promise<{ success: boolean; message: string }> => {
    const { data } = await api.post("/2fa/disable", { password });
    return data;
  },

  // Regenerate backup codes
  regenerateCodes: async (): Promise<{ success: boolean; message: string; backupCodes: string[] }> => {
    const { data } = await api.post("/2fa/regenerate-codes");
    return data;
  },
};

export default twoFactorService;