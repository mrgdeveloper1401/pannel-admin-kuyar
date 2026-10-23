// app/types/payment.type.ts

export type WalletAccountType =
  | "USER"
  | "BUILDING_FUND"
  | "BUSINESS"
  | "PLATFORM";

export type WalletType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  account_type: WalletAccountType;
  user_id: number | null;
  building_id: number | null;
  business_id: number | null;
  balance: number;
};

export type WalletsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: WalletType[];
};

export type TransactionType = {
  id: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  payer_user: number;
  account: number | null;
  amount: number;
  method: "GATEWAY" | "WALLET" | "CASH" | "BANK_TRANSFER" | null;
  transaction_type: string | null;
  direction: "CREDIT" | "DEBIT" | null;
  reference_type: string;
  reference_id: string;
  tracking_code: string | null;
  status: "INITIATED" | "SUCCESS" | "FAILED" | "CANCELED";
  gateway_response: any;
};

export type TransactionsResponse = {
  count: number;
  next: string | null;
  previous: string | null;
  results: TransactionType[];
};
