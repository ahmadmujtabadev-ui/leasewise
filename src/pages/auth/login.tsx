/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Formik, Form } from "formik";
import type { FormikHelpers } from "formik";
import { GoogleOAuthProvider, GoogleLogin, type CredentialResponse } from "@react-oauth/google";

import { useAppDispatch } from "@/hooks/hooks";
import { userSignInAsync } from "@/services/auth/asyncThunk";
import Toast from "@/components/Toast";
import { AuthLayout } from "@/components/layouts";
import { API_ENDPOINT } from "@/config";
import ls from "localstorage-slim";

// Import validation schemas
import { LoginSchema } from "../../validations/schemas";

// Import Formik components
import {
  FormikInput,
  FormikPasswordInput,
  FormikCheckbox,
  FormikSubmitButton,
} from "../../formik/component";

// Import utilities
import { authInitialValues, createFormSubmissionHandler } from "../../formik/utils";

// Import UI components
import {
  PageContainer,
  Card,
  AuthHeader,
  Divider,
  AuthLink,
} from "../../components/ui/components";

interface LoginUserData extends Record<string, unknown> {
  email: string;
  password: string;
  agreeToTerms: boolean;
}

interface UserData {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
  avatar?: string;
  isVerified?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

interface LoginResponse {
  status?: number;
  message: string;
  success: boolean;
  email?: string;
  requiresOtp?: boolean;
  access_token?: string;
  refresh_token?: string;
  profile?: UserData;
  data?: {
    user: UserData;
    token?: string;
    refreshToken?: string;
    expiresIn?: number;
    access_token?: string; // if backend returns this key
  };
}

/** Adjust roles to match your backend */
type Role = "admin" | "agent" | "designer" | "customer" |"tenant";

export default function Login() {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("tenant");
  console.log(authError)
  const [oauthLoading, setOauthLoading] = useState(false);

  // Role dropdown for Google Sign-In
  const [selectedRole, setSelectedRole] = useState<Role>("tenant");

  const roles = useMemo(
    () =>
      [
        { value: "landlord", label: "Landlord" },
        { value: "tenant", label: "Tenant" },
      ] as const,
    []
  );

  const clientId = "1024696928545-afrtj4ggljfq8g0i5dnb3shpg9t3jeo1.apps.googleusercontent.com";


  const loginUser = async (userData: Partial<LoginUserData>) => {
    if (!userData.email || !userData.password) throw new Error("Email and password are required");
    return await dispatch(userSignInAsync(userData as LoginUserData)).unwrap();
  };

  const handleLoginSuccess = (response: unknown, formikActions: FormikHelpers<LoginUserData>) => {
    const loginResponse = response as LoginResponse;

    if (loginResponse?.status === 204 || loginResponse?.requiresOtp) {
      formikActions.setSubmitting(false);
      router.push(
        `/auth/verify-otp?flow=signup&email=${encodeURIComponent(
          loginResponse?.email || ""
        )}`
      );
      return;
    }

    const accessToken =
      loginResponse?.access_token ||
      loginResponse?.data?.access_token ||
      loginResponse?.data?.token;

    const refreshToken =
      loginResponse?.refresh_token || loginResponse?.data?.refreshToken;

    if (accessToken) {
      ls.set("access_token", accessToken, { encrypt: true });
      if (typeof window !== "undefined") {
        window.localStorage.setItem("access_token", accessToken);
      }
    }

    if (refreshToken) {
      ls.set("refresh_token", refreshToken, { encrypt: true });
      if (typeof window !== "undefined") {
        window.localStorage.setItem("refresh_token", refreshToken);
      }
    }

    Toast.fire({
      icon: "success",
      title: loginResponse.message || "Login successful",
      text: "Welcome back User",
    });

    formikActions.setSubmitting(false);
    formikActions.resetForm();

    router.push("/dashboard/pages/mainpage");
  };

  const handleLoginError = (error: unknown) => {
    console.error("Login error:", error);

    if (error && typeof error === "object" && "message" in error) {
      setAuthError((error as { message: string }).message);
    } else {
      setAuthError("Login failed. Please check your credentials.");
    }
  };

  const handleSubmit = createFormSubmissionHandler<LoginUserData>(
    loginUser,
    handleLoginSuccess,
    handleLoginError
  );

  // Google Sign-In success
  const handleGoogleSuccess = async (credentialResponse: CredentialResponse) => {
    const credential = credentialResponse?.credential;

    if (!credential) {
      setAuthError("Google authentication failed (missing credential). Please try again.");
      return;
    }

    try {
      setAuthError("");
      setOauthLoading(true);

      // ✅ Use your real backend endpoint
      const res = await fetch(`${API_ENDPOINT}/auth/google_login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authToken: credential,
          role: selectedRole,
        }),
      });

      const data: LoginResponse = await res.json();

      if (!res.ok || !data?.success) {
        throw new Error(data?.message || "Google login failed");
      }

      // Save token (support both token keys)
      const token = data?.data?.token || data?.data?.access_token;
      if (token) localStorage.setItem("access_token", token);

      Toast.fire({
        icon: "success",
        title: data?.message || "Login successful",
        text: "Signed in with Google",
      });

      router.push("/dashboard/pages/mainpage");
    } catch (e: any) {
      console.error("Google login failed:", e);
      setAuthError(e?.message || "Google login failed. Please try again.");
    } finally {
      setOauthLoading(false);
    }
  };

  // If clientId missing, still render email/password login but show error for Google
  const googleBlock = (
    <div className="mb-6">
      <label className="block text-sm font-medium text-gray-700 mb-2">Select Role</label>
      <select
        value={selectedRole}
        onChange={(e) => setSelectedRole(e.target.value as Role)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
        disabled={oauthLoading}
      >
        {roles.map((r) => (
          <option key={r.value} value={r.value}>
            {r.label}
          </option>
        ))}
      </select>

      <div className={`mt-4 rounded-lg border border-gray-200 p-3 ${oauthLoading ? "opacity-70 pointer-events-none" : ""}`}>
        {!clientId ? (
          <p className="text-sm text-red-600">
            Google Client ID is missing. Add NEXT_PUBLIC_GOOGLE_CLIENT_ID in .env.local
          </p>
        ) : (
          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() => setAuthError("Google login failed. Please try again.")}
            useOneTap={false}
          />
        )}

        {oauthLoading && <p className="mt-2 text-xs text-gray-600">Signing in with Google...</p>}
      </div>
    </div>
  );

  return (
    <AuthLayout>
      <PageContainer backgroundImage="/Frame.png">
        <Card>
          <AuthHeader title="Sign In" />

          {/* ✅ Provider + GoogleLogin in same component */}
          {clientId ? (
            <GoogleOAuthProvider clientId={clientId}>{googleBlock}</GoogleOAuthProvider>
          ) : (
            googleBlock
          )}

          <Divider text="or continue with email" />

          <Formik initialValues={authInitialValues.login} validationSchema={LoginSchema} onSubmit={handleSubmit}>
            {({ isSubmitting }) => (
              <Form className="space-y-4">
                <FormikInput label="Email Address" name="email" type="email" placeholder="Enter your email" />

                <FormikPasswordInput
                  label="Password"
                  name="password"
                  placeholder="Enter your password"
                  showPassword={showPassword}
                  onTogglePassword={() => setShowPassword((p) => !p)}
                />

                <div className="text-right mb-4">
                  <Link
                    href="/auth/forgot-password"
                    className="text-sm md:text-base text-blue-600 hover:text-blue-700 font-medium hover:underline transition-colors"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <FormikCheckbox label="Keep me signed in" name="agreeToTerms" className="mb-6" />

                <FormikSubmitButton isSubmitting={isSubmitting} loadingText="Signing In...">
                  Login
                </FormikSubmitButton>
              </Form>
            )}
          </Formik>

          <div className="text-center mt-6 md:mt-8">
            <p className="text-gray-600 text-sm md:text-base">
              Don&apos;t have an account?{" "}
              <AuthLink onClick={() => router.push("/auth/signup")}>Sign Up</AuthLink>
            </p>
          </div>
        </Card>
      </PageContainer>
    </AuthLayout>
  );
}
