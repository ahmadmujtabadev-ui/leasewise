export type RejectString = { rejectValue: string };
export type UnknownRecord = Record<string, unknown>;

export type LoiServerData = UnknownRecord; 
// types/user.ts

export interface PurchasedPlan {
  item_id: string;
  name: string;
  kind: "service" | "product";
  quantity: number;
  unit_price: number;
  total_spent: number;
  first_purchased_at: string;
  last_purchased_at: string;
  purchase_count: number;
  status: "active" | "inactive" | "expired";
}
export interface PurchasedPlan {
  item_id: string;
  name: string;
  kind: "service" | "product";
  quantity: number;
  unit_price: number;
  total_spent: number;
  first_purchased_at: string;
  last_purchased_at: string;
  purchase_count: number;
  status: "active" | "inactive" | "expired";
}

export interface LoggedInUser {
  id: Record<string, unknown>;
  fullName: string;
  email: string;
  role: "landlord" | "tenant";
  social: boolean;
  blocked: boolean;
  session_token: string;
  verified_email: boolean;
  purchases: string[];
  purchased_plans: PurchasedPlan[];
  created_at: string;
  updated_at: string;
}

export interface UserResponse {
  status: number;
  message: string;
  success: boolean;
  data: LoggedInUser;
}
export type UpdateLoggedInUserInput = {
  fullName: string;
  role: string; 
};