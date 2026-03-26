import React, { useRef, useState } from "react";
import { useRouter } from 'next/navigation';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import { useAppDispatch } from '@/hooks/hooks';
import { FormikHelpers } from 'formik';

// Import validation schemas
import { SignupSchema } from '../../validations/schemas';

// Import Formik components
import {
    FormikInput,
    FormikPasswordInput,
    FormikSubmitButton,
    FormikSelect
} from '../../formik/component';

// Import utilities
import {
    authInitialValues, createFormSubmissionHandler
} from '../../formik/utils';

// Import UI components
import {
    PageContainer,
    Card,
    AuthHeader,
    SocialAuthButton,
    GoogleIcon,
    Divider,
    AuthLink,
    Alert
} from '../../components/ui/components';
import { userSignUpAsync } from '@/services/auth/asyncThunk';
import Toast from '@/components/Toast';
import { AuthLayout } from '@/components/layouts';
import Image from "next/image";

// ─── Terms of Use Modal ───────────────────────────────────────────────────────
const TERMS_SECTIONS = [
    {
        title: "1. Nature of the Platform (No Legal Services)",
        body: `FAIR Lease is a technology platform that provides automated document generation, workflow tools, and general legal information.\n\nFAIR Lease is not a law firm and does not provide legal advice.\n\nAll content, documents, and outputs generated through the Platform are for informational purposes only and are not a substitute for advice from a licensed attorney.`,
    },
    {
        title: "2. No Attorney-Client Relationship",
        body: `Use of the Platform does not create an attorney-client relationship between you and FAIR Lease or any of its owners, employees, or affiliates.`,
    },
    {
        title: "3. User Responsibilities",
        body: `You agree that:\n• All information you provide is accurate and complete\n• You will independently review all generated documents before use\n• You are solely responsible for how documents are used\n• You will comply with all applicable laws and procedures\n• You understand that legal outcomes depend on facts, jurisdiction, and court discretion\n\nFAIR Lease is not responsible for errors resulting from user input or misuse of documents.`,
    },
    {
        title: "4. Eviction Workflow Disclaimer",
        body: `Eviction laws and procedures vary by jurisdiction and may change.\n\nFAIR Lease:\n• Does not guarantee successful eviction outcomes\n• Does not ensure compliance with all legal requirements\n• Does not replace proper legal advice or court procedures\n\nYou are solely responsible for proper notice delivery, filing, and compliance with applicable law.`,
    },
    {
        title: "5. No Warranties",
        body: `THE PLATFORM IS PROVIDED "AS IS" AND "AS AVAILABLE."\n\nTo the fullest extent permitted by law, FAIR Lease disclaims all warranties, express or implied, including:\n• Accuracy or completeness of generated documents\n• Fitness for a particular purpose\n• Non-infringement\n• Reliability or availability of the Platform\n\nWe do not guarantee that the Platform will be error-free or suitable for your specific needs.`,
    },
    {
        title: "6. Limitation of Liability",
        body: `To the fullest extent permitted by law:\n\nFAIR Lease shall not be liable for any indirect, incidental, consequential, special, or punitive damages, including but not limited to: loss of profits, loss of data, legal fees, or business interruption.\n\nLiability Cap: FAIR Lease's total aggregate liability shall not exceed the greater of (a) the total amount paid by you in the three (3) months preceding the claim, or (b) $100.`,
    },
    {
        title: "7. Indemnification",
        body: `You agree to defend, indemnify, and hold harmless FAIR Lease and its owners, affiliates, employees, and agents from any claims, damages, liabilities, and expenses (including attorneys' fees) arising out of your use of the Platform, your violation of these Terms, your misuse of generated documents, or your failure to comply with applicable law.`,
    },
    {
        title: "8. Payments and Fees",
        body: `All fees are non-refundable unless expressly stated otherwise. You are responsible for all charges incurred. Government filing fees, mailing costs, and third-party fees are not included unless stated.`,
    },
    {
        title: "9. Account Use",
        body: `You agree not to share your login credentials, not to use the Platform for unlawful purposes, and not to interfere with or disrupt the Platform. FAIR Lease may suspend or terminate your account at any time without liability.`,
    },
    {
        title: "10. Intellectual Property",
        body: `All Platform content, software, workflows, and materials are owned by FAIR Lease. You are granted a limited, non-exclusive, non-transferable license to use the Platform. You may not copy, distribute, reverse engineer, or resell any part of the Platform.`,
    },
    {
        title: "11. Third-Party Services",
        body: `The Platform may rely on third-party providers (e.g., mailing, filing services). FAIR Lease is not responsible for delays, errors, or failures caused by third-party services.`,
    },
    {
        title: "12. Modifications to Platform",
        body: `We reserve the right to modify, suspend, or discontinue any part of the Platform at any time without liability.`,
    },
    {
        title: "13. Changes to Terms",
        body: `We may update these Terms at any time. Continued use of the Platform constitutes acceptance of the updated Terms.`,
    },
    {
        title: "14. Governing Law and Venue",
        body: `These Terms are governed by the laws of the State of Texas.`,
    },
    {
        title: "15. Binding Arbitration & Class Action Waiver",
        body: `You agree that any dispute, claim, or controversy arising out of or relating to these Terms or your use of the Platform shall be resolved exclusively through binding arbitration administered by the American Arbitration Association (AAA).\n\nArbitration shall take place in Harris County, Texas. A single arbitrator shall be used. The arbitrator's decision shall be final and binding.\n\nExceptions: Either party may bring claims in small claims court for qualifying disputes. FAIR Lease may seek injunctive or equitable relief in court to protect intellectual property.\n\nClass Action Waiver: Any dispute will be conducted on an individual basis only — not as part of a class, consolidated, or representative action.\n\nWaiver of Jury Trial: You waive any right to a jury trial for disputes covered by this section.`,
    },
    {
        title: "16. Severability",
        body: `If any provision of these Terms is found unenforceable, the remaining provisions shall remain in full force.`,
    },
    {
        title: "17. Entire Agreement",
        body: `These Terms constitute the entire agreement between you and FAIR Lease regarding the Platform.`,
    },
];

const TermsModal = ({ onClose }: { onClose: () => void }) => (
    <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: "rgba(0,0,0,0.55)" }}
        onClick={onClose}
    >
        <div
            className="relative w-full bg-white flex flex-col overflow-hidden"
            style={{
                maxHeight: "98vh",
                boxShadow: "0 12px 32px rgba(0,0,0,0.2)",
            }}
            onClick={(e) => e.stopPropagation()}
        >
            {/* Header */}
            <div className="flex items-start justify-between px-6 py-5  border-b border-[#2D8EEF] shrink-0">
                <div className="flex items-start gap-4 min-w-0">
                    {/* FAIR Logo */}
                    <Image
                        src="/logo.png"
                        alt="Fair"
                        width={180}
                        height={70}
                        priority
                        className="h-[70px] w-auto object-contain"
                    />

                    <div className="min-w-0">
                        <h2 className="mt-4 text-[24px] font-bold ">
                            FAIR Lease – Terms of Use
                        </h2>
                        {/* <p className="mt-1 mb-0 text-[13px]">
                            Effective Date: April 25, 2026 · Please read carefully before proceeding
                        </p> */}
                    </div>
                </div>

                <button
                    onClick={onClose}
                    type="button"
                    className="ml-4 shrink-0 border-none bg-transparent text-[22px] leading-none cursor-pointer"
                >
                    ×
                </button>
            </div>

            {/* Disclaimer */}
            <div className="px-6 py-3 bg-[#FFF8E8] border-b border-[#E5E7EB] shrink-0">
                <p className="m-0 text-[12px] leading-6 text-[#92400E] font-semibold">
                    FAIR Lease is not a law firm and does not provide legal advice. All content is
                    for informational purposes only and is not a substitute for advice from a
                    licensed attorney.
                </p>
            </div>

            {/* Body */}
            <div
                className="flex-1 overflow-y-auto px-6 py-5 bg-white"
                style={{ scrollbarWidth: "thin" }}
            >
                <div className="space-y-6">
                    {TERMS_SECTIONS.map((sec) => (
                        <div key={sec.title}>
                            <h3 className="mb-2 text-[16px] font-bold text-[#111827]">
                                {sec.title}
                            </h3>
                            <div className="text-[14px] leading-7 text-[#374151] whitespace-pre-line">
                                {sec.body}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-[#E5E7EB] bg-white shrink-0">
                <button
                    onClick={onClose}
                    type="button"
                    className="w-full py-3 text-[14px] font-semibold text-white border-none cursor-pointer bg-[#2D8EEF]"
                >
                    Confirm Terms
                </button>
            </div>
        </div>
    </div>
);

interface SignUpUserData extends Record<string, unknown> {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: string;
    conditions: boolean;
}

interface SignUpFormData extends Record<string, unknown> {
    fullName: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    confirmPassword: string;
    role: string;
}

interface UserData {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
    role?: string;
    isVerified?: boolean;
    createdAt?: string;
    updatedAt?: string;
}

interface SignUpResponse {
    message: string;
    success: boolean;
    data?: {
        user: UserData;
        token?: string;
        refreshToken?: string;
    };
}

const SignUp = () => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [authError, setAuthError] = useState('');
    const [showTerms, setShowTerms] = useState(false);
    const emailRef = useRef<string>("");

    const roles = [
        'tenant',
        'landlord',
    ];

    const handleGoogleAuth = async () => {
        console.log('Google Auth clicked');
    };

    const registerUser = async (userData: Partial<SignUpUserData>) => {
        console.log("userData 57", userData);

        const formData: SignUpFormData = {
            fullName: `${userData.firstName} ${userData.lastName}`,
            firstName: userData.firstName as string,
            lastName: userData.lastName as string,
            email: userData.email as string,
            password: userData.password as string,
            confirmPassword: userData.confirmPassword as string,
            role: userData.role as string,
        };

        try {
            const result = await dispatch(userSignUpAsync(formData)).unwrap();
            return result;
        } catch (error) {
            throw error;
        }
    };

    const handleSuccess = (response: unknown, formikActions: FormikHelpers<SignUpUserData>) => {
        console.log("response", response);

        const signUpResponse = response as SignUpResponse;
        const email = emailRef.current;               // ← get the email here

        Toast.fire({
            icon: "success",
            title: signUpResponse.message || 'Registration successful',
            text: `Registration Success, ${signUpResponse?.data?.user?.firstName || 'User'}!`
        });

        // Reset form
        formikActions.setSubmitting(false);
        formikActions.resetForm();


        router.push(`/auth/verify-otp?flow=signup&email=${encodeURIComponent(email)}`);
    };

    const handleError = (error: unknown, formikActions: FormikHelpers<SignUpUserData>) => {
        console.error('Signup error:', error);

        if (error && typeof error === 'object' && 'message' in error) {
            setAuthError((error as { message: string }).message);
        } else {
            setAuthError('Signup failed. Try again.');
        }

        formikActions.setSubmitting(false);
    };

    const handleSubmit = createFormSubmissionHandler<SignUpUserData>(
        registerUser,
        handleSuccess,
        handleError,
        { formatData: true, excludeFields: ['conditions'] }
    );

    return (
        <>
            {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}

            <AuthLayout>
                <PageContainer
                    backgroundImage="/Frame.png" containerClassName="w-full max-w-3xl"            >
                    <Card className="w-full">
                        <AuthHeader
                            title="Sign Up"
                        />
                        {authError && <Alert type="error" message={authError} className="mb-6" />}

                        <SocialAuthButton

                            onClick={handleGoogleAuth}
                            icon={GoogleIcon}
                            className="mb-6"
                        >
                            Sign up with Google
                        </SocialAuthButton>

                        <Divider text="or sign up with email" />

                        <Formik
                            initialValues={authInitialValues.signup}

                            validationSchema={SignupSchema}
                            onSubmit={handleSubmit}
                        >
                            {({ isSubmitting, values }) => (
                                emailRef.current = values.email || "",

                                <Form className="space-y-4">
                                    <FormikInput
                                        label="First Name"
                                        name="firstName"
                                        placeholder="John"
                                    />

                                    <FormikInput
                                        label="Last Name"
                                        name="lastName"
                                        placeholder="Doe"
                                    />

                                    <FormikInput
                                        label="Email Address"
                                        name="email"
                                        type="email"
                                        placeholder="you@example.com"
                                    />

                                    <FormikSelect
                                        label="Role"
                                        name="role"
                                        options={roles.map(role => ({ label: role, value: role }))}
                                    />

                                    <FormikPasswordInput
                                        label="Password"
                                        name="password"
                                        placeholder="••••••••"
                                        showPassword={showPassword}
                                        onTogglePassword={() => setShowPassword(!showPassword)}
                                    />

                                    <FormikPasswordInput
                                        label="Confirm Password"
                                        name="confirmPassword"
                                        placeholder="••••••••"
                                        showPassword={showConfirmPassword}
                                        onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
                                    />

                                    <div className="mb-4">
                                        <div className="flex items-start gap-3">
                                            <Field
                                                type="checkbox"
                                                name="conditions"
                                                className="mt-1 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2 shrink-0 cursor-pointer"
                                            />
                                            <span className="text-sm text-gray-600 leading-snug">
                                                I agree to the{" "}
                                                <button
                                                    type="button"
                                                    onClick={() => setShowTerms(true)}
                                                    className="text-blue-600 font-semibold underline underline-offset-2 hover:text-blue-800 transition-colors cursor-pointer bg-transparent border-none p-0"
                                                >
                                                    Terms of Use
                                                </button>
                                                {" "}and acknowledge that FAIR Lease is not a law firm and does not provide legal advice.
                                            </span>
                                        </div>
                                        <ErrorMessage
                                            name="conditions"
                                            component="div"
                                            className="text-red-500 text-xs mt-1 font-medium ml-7"
                                        />
                                    </div>

                                    <FormikSubmitButton
                                        isSubmitting={isSubmitting}
                                        loadingText="Signing Up..."
                                    >
                                        Sign Up
                                    </FormikSubmitButton>
                                </Form>
                            )}
                        </Formik>

                        <div className="text-center mt-6 md:mt-8">
                            <p className="text-gray-600 text-sm md:text-base">
                                Already have an account?{' '}
                                <AuthLink onClick={() => router.push('/auth/login')}>
                                    Sign In
                                </AuthLink>
                            </p>
                        </div>
                    </Card>
                </PageContainer>
            </AuthLayout>
        </>
    );

};

export default SignUp;