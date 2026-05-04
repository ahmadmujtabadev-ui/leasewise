/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { authBaseService } from "./endpoints"; // Import your authService

interface LoginUserData {
  email: string;
  password: string;
  // add other properties as needed
}

interface UserData {
  id?: string;
  firstName: string;
  lastName: string;
  fullName?: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: string;
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface StatusResponse {
  status: number;
  message: string;
  email: string;
}

interface SignInResponse {
  status?: number;
  message?: string;
  email?: string;
  access_token?: string;
  refresh_token?: string;
  profile?: unknown;
  requiresOtp?: boolean;
}

export type AdminUserPurchaseItem = {
  item_id?: string;
  name?: string;
  kind?: string;
  quantity?: number;
  unit_price?: number;
  total_price?: number;
};

export type AdminUserPurchase = {
  purchase_id?: string;
  items?: AdminUserPurchaseItem[];
  total_amount?: number;
  status?: string;
  created_at?: string;
};

export type AdminUserPlan = {
  item_id?: string;
  name?: string;
  kind?: string;
  quantity?: number;
  unit_price?: number;
  total_spent?: number;
  first_purchased_at?: string;
  last_purchased_at?: string;
  purchase_count?: number;
  status?: string;
};

export type AdminUser = {
  user_id: string;
  email: string;
  role: string;
  social?: boolean;
  blocked?: boolean;
  verified_email?: boolean;
  purchases?: AdminUserPurchase[];
  purchased_plans?: {
    plans?: AdminUserPlan[];
  };
  created_time?: string;
};

export type AdminUsersParams = {
  page?: number;
  page_size?: number;
  sort_by?: string;
  sort_order?: "asc" | "desc";
  role?: string;
  blocked?: boolean;
  social?: boolean;
  date_from?: string;
  date_to?: string;
};

export type AdminUsersPagination = {
  page: number;
  page_size: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
};

export type AdminUsersResult = {
  users: AdminUser[];
  pagination: AdminUsersPagination;
  filters_applied?: Record<string, unknown>;
};

const getApiBody = (res: any) => {
  if (!res || typeof res !== "object") return res;

  const hasEnvelopeFields =
    "success" in res || "message" in res || "status" in res;

  if (hasEnvelopeFields) return res;

  if ("data" in res && res.data && typeof res.data === "object") {
    return res.data;
  }

  return res;
};

// Throw on API-level failures even if HTTP 200
const unwrapAndGuard = (res: any, fallbackMsg: string) => {
  const body = getApiBody(res);
  if (body?.success === false || Number(body?.status ?? 200) >= 400) {
    throw new Error(body?.message || fallbackMsg);
  }
  return body;
};


export const userSignUpAsync = createAsyncThunk<
  StatusResponse,
  UserData,
  { rejectValue: string }
>(
  "/auth/sign-Up",
  async (data: UserData, { rejectWithValue }) => {
    try {
      const response = await authBaseService.signUpWithResponse(data);
      const body = getApiBody(response?.data ?? response) ?? {};
      const status = Number(body?.status ?? response?.status ?? 200);

      if (body?.success === false || status >= 400) {
        return rejectWithValue(body?.message || "Signup failed");
      }

      return {
        status,
        message: body?.message || "Verification code sent",
        email: data.email,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.response?.message ||
          error?.message ||
          "An unexpected error occurred"
      );
    }
  }
);

export const userSignInAsync = createAsyncThunk<
  SignInResponse,
  LoginUserData,
  { rejectValue: string }
>(
  "/auth/sign-in",
  async (data: LoginUserData, { rejectWithValue }) => {
    try {
      const res = await authBaseService.signIn(data);
      const body = getApiBody(res) ?? {};
      const status = Number(body?.status ?? 200);

      if (status === 204) {
        return {
          status,
          message: body?.message || "Please verify your email",
          email: data.email,
          requiresOtp: true,
        };
      }

      if (body?.success === false) {
        return rejectWithValue(body?.message || "Sign in failed");
      }

      // Return only what reducers need (normalize shape)
      const { access_token, refresh_token, profile, user } = body?.data ?? {};

      if (!access_token) {
        return rejectWithValue(body?.message || "Access token missing in login response");
      }

      return {
        status,
        message: body?.message,
        email: data.email,
        access_token,
        refresh_token,
        profile: profile ?? user,
      };
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        "An unexpected error occurred";
      return rejectWithValue(msg);
    }
  }
);


export const socialSignInAsync = createAsyncThunk(
  "auth/social-sign-in",
  async (data, { rejectWithValue }) => {
    try {
      const response = await authBaseService.socialSignIn(data);
      return response.data;
    } catch (error: any) {
      return rejectWithValue(error.response.data.message);
    }
  }
);

/** 1) Send OTP to email (reset start) */
export const userForgetRequestAsync = createAsyncThunk(
  "/auth/reset-password/request",
  async ({ email }: { email: string }, { rejectWithValue }) => {
    try {
      // const body = unwrapAndGuard(
      //   await authBaseService.requestPasswordReset({ email }),
      //   "Failed to send reset code"
      // );
      const res = await authBaseService.requestPasswordReset({ email });


      if (res?.success === false) {
        // console.log(res.message)
        return rejectWithValue(res?.message || "Sign in failed");
      }

      return { message: res.message, email: res.data?.email ?? email };
    } catch (e: any) {
      return rejectWithValue(e?.message || "Failed to send reset code");
    }
  }
);

/** 2) Verify OTP */
export const userVerifyOTPAsync = createAsyncThunk<
  // Return type
  { message: string; email: string; otp: string },
  // Argument type
  { email: string; otp: string },
  // Rejected value type
  { rejectValue: string }
>(
  "/auth/reset-password/verify-otp",
  async ({ email, otp }, { rejectWithValue }) => {
    try {
      const res = await authBaseService.verifyResetOtp({ email, OTP: otp });
      const body = getApiBody(res?.data ?? res) ?? {};
      const status = Number(body?.status ?? res?.status ?? 200);
      const isSuccess = body?.success !== false && (status === 200 || status === 204);

      if (!isSuccess) {
        return rejectWithValue(body?.message ?? "Invalid code");
      }

      return {
        message: body?.message ?? "Code verified",
        email,
        otp,
      };
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ??
        (err as { message?: string })?.message ??
        "Invalid code";
      return rejectWithValue(msg);
    }
  }
);

export const signupVerifyOtpAsync = createAsyncThunk<
  StatusResponse & { otp: string },
  { email: string; otp: string },
  { rejectValue: string }
>(
  "/auth/signup/verify-otp",
  async (
    { email, otp }: { email: string; otp: string },
    { rejectWithValue }
  ) => {
    try {
      const response = await authBaseService.verifySignupOtpWithResponse({
        email,
        OTP: otp,
      });
      const body = response?.data ?? {};
      const status = Number(response?.status ?? body?.status ?? 200);
      const isSuccess = body?.success !== false && (status === 200 || status === 204);

      if (!isSuccess) {
        return rejectWithValue(body?.message || "Invalid or expired verification code");
      }

      return {
        status,
        message: body?.message || "Email verified",
        email,
        otp,
      };
    } catch (e: any) {
      return rejectWithValue(
        e?.response?.data?.message ||
        e?.message ||
        "Invalid or expired verification code"
      );
    }
  }
);

export const getAllUsersForAdminAsync = createAsyncThunk<
  AdminUsersResult,
  AdminUsersParams | void,
  { rejectValue: string }
>(
  "auth/getAllUsersForAdmin",
  async (params, { rejectWithValue }) => {
    try {
      const response = await authBaseService.getAllUsersForAdmin(params || undefined);
      const body = getApiBody(response) ?? {};

      if (body?.success === false || Number(body?.status ?? 200) >= 400) {
        return rejectWithValue(body?.message || "Failed to fetch users");
      }

      const data = body?.data ?? body ?? {};
      const users = Array.isArray(data?.users) ? data.users : [];
      const pagination = data?.pagination ?? {};

      return {
        users,
        pagination: {
          page: Number(pagination.page ?? params?.page ?? 1),
          page_size: Number(pagination.page_size ?? params?.page_size ?? users.length ?? 10),
          total: Number(pagination.total ?? users.length),
          total_pages: Number(pagination.total_pages ?? 1),
          has_next: Boolean(pagination.has_next),
          has_prev: Boolean(pagination.has_prev),
        },
        filters_applied: data?.filters_applied,
      };
    } catch (error: any) {
      return rejectWithValue(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch users"
      );
    }
  }
);

export const signupResendOtpAsync = createAsyncThunk<
  StatusResponse,
  { email: string; flow: "signup" | "reset" },
  { rejectValue: string }
>(
  "/auth/signup/resend-otp",
  async ({ email, flow }, { rejectWithValue }) => {
    try {
      const response = await authBaseService.resendSignupOtp({ email, flow });
      const body = response?.data ?? {};
      const status = response?.status ?? body?.status;

      if (status !== 204) {
        return rejectWithValue(body?.message || "Could not resend verification code");
      }

      return {
        status,
        message: body?.message || "A new verification code has been sent",
        email,
      };
    } catch (e: any) {
      return rejectWithValue(
        e?.response?.data?.message ||
          e?.message ||
          "Could not resend verification code"
      );
    }
  }
);

export const userResetPasswordAsync = createAsyncThunk(
  "/auth/reset-password/change",
  async (
    { email, otp, newPassword, confirmPassword }: { email: string; otp: string; newPassword: string, confirmPassword: string },
    { rejectWithValue }
  ) => {
    try {
      const body = unwrapAndGuard(
        await authBaseService.setNewPassword({ email, OTP: otp, newPassword, confirmPassword }),
        "Could not reset password"
      );
      return { message: body.message };
    } catch (e: any) {
      return rejectWithValue(e?.message || "Could not reset password");
    }
  }
);
