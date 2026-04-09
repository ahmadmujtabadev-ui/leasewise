import React, { useMemo, useState } from "react";
import {
    CheckCircle2,
    ShoppingCart,
    X,
    Plus,
    Minus,
    ArrowRight,
    FileSearch,
    PencilLine,
    Mail,
    ArrowLeftRight,
    Gavel,
    FileText,
    BadgeCheck,
    Bell,
    Cloud,
} from "lucide-react";
import { useRouter } from "next/router";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";

type IconType = React.ComponentType<{ className?: string }>;

interface Feature {
    id: string;
    name: string;
    description: string;
    price: number;
    priceType?: string;
    icon: IconType;
    popular: boolean;
}

interface CartState {
    [key: string]: number;
}

interface PricingTier {
    id: string;
    name: string;
    tagline: string;
    price: string;
    period: string;
    description: string;
    features: string[];
    cta: string;
    popular: boolean;
    icon: IconType;
    featureName: string;
}

const formatPriceType = (priceType?: string) => {
    if (!priceType) return "";
    const t = priceType.trim().toLowerCase();
    if (t.startsWith("per")) return `/${priceType}`; // "/per month" "/per document"
    return priceType; // "plus gov. fees"
};

const parseTierPrice = (price: string) => {
    const n = Number(price.replace("$", "").trim());
    return Number.isFinite(n) ? n : 0;
};

function IconBadge({ Icon }: { Icon: IconType }) {
    return (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F9FAFB] p-2 shadow-sm ring-1 ring-black/5">
            <Icon className="h-6 w-6 text-[#0066FF]" />
        </div>
    );
}

function TierCard({
    tier,
    inCart,
    onAdd,
    onRemove,
    count,
}: {
    tier: PricingTier;
    inCart: boolean;
    onAdd: () => void;
    onRemove: () => void;
    count: number;
}) {
    return (
        <div
            className={`
        relative overflow-hidden rounded-[24px] bg-white p-6 transition-all duration-300
        ${tier.popular
                    ? "shadow-[0_8px_30px_rgba(0,102,255,0.15)] ring-2 ring-[#0066FF]/30"
                    : "shadow-[0_8px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/5 hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
                }
      `}
        >
            {tier.popular && (
                <div className="absolute right-3 top-3">
                    <div className="rounded-full bg-[#FBBF24] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                        Popular
                    </div>
                </div>
            )}

            <IconBadge Icon={tier.icon} />

            <h3 className="mb-2 text-[18px] font-bold text-[#1C232B]">{tier.name}</h3>

            <p className="mb-4 text-[13px] leading-relaxed text-[#6B7280]">{tier.description}</p>

            <div className="mb-5 flex items-baseline">
                <span className="text-[32px] font-bold text-[#0066FF]">{tier.price}</span>
            </div>

            {!inCart ? (
                <button
                    onClick={onAdd}
                    className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C232B] py-3 text-[14px] font-semibold text-white transition-all duration-300 hover:bg-[#2D3748]"
                >
                    <Plus className="h-4 w-4" />
                    {tier.cta}
                </button>
            ) : (
                <div className="mb-6 flex items-center gap-2">
                    <button
                        onClick={onRemove}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#EF4444] py-3 text-[13px] font-semibold text-white transition-all duration-300 hover:bg-[#DC2626]"
                    >
                        <X className="h-4 w-4" />
                        Remove
                    </button>
                    <div className="flex items-center gap-2 rounded-xl bg-[#10B981] px-3 py-3 font-semibold text-white">
                        <CheckCircle2 className="h-5 w-5" />
                        {count}
                    </div>
                </div>
            )}

            <div className="space-y-2.5">
                <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-[#6B7280]">
                    WHAT’S INCLUDED
                </p>
                {tier.features.map((feature, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#10B981]" />
                        <span className="text-[13px] leading-relaxed text-[#4A5059]">{feature}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

function AddonCard({
    feature,
    inCart,
    onAdd,
    onRemove,
    count,
}: {
    feature: Feature;
    inCart: boolean;
    onAdd: () => void;
    onRemove: () => void;
    count: number;
}) {
    const Icon = feature.icon;

    return (
        <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
            {feature.popular && (
                <div className="absolute right-3 top-3">
                    <div className="rounded-full bg-[#FBBF24] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                        Popular
                    </div>
                </div>
            )}

            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F9FAFB] p-2 shadow-sm ring-1 ring-black/5">
                <Icon className="h-6 w-6 text-[#0066FF]" />
            </div>

            <h4 className="mb-2 text-[16px] font-bold text-[#1C232B]">{feature.name}</h4>

            <p className="mb-4 text-[13px] leading-relaxed text-[#6B7280]">{feature.description}</p>

            <div className="mb-5 flex items-baseline gap-1">
                <span className="text-[28px] font-bold text-[#0066FF]">${feature.price.toFixed(2)}</span>
                {feature.priceType && (
                    <span className="text-[12px] font-medium text-[#9CA3AF]">
                        {formatPriceType(feature.priceType)}
                    </span>
                )}
            </div>

            {!inCart ? (
                <button
                    onClick={onAdd}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C232B] py-3 text-[14px] font-semibold text-white transition-all duration-300 hover:bg-[#2D3748]"
                >
                    <Plus className="h-4 w-4" />
                    Add to Cart
                </button>
            ) : (
                <div className="flex items-center gap-2">
                    <button
                        onClick={onRemove}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#EF4444] py-3 text-[14px] font-semibold text-white transition-all duration-300 hover:bg-[#DC2626]"
                    >
                        <X className="h-4 w-4" />
                        Remove
                    </button>
                    <div className="flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-3 font-semibold text-white">
                        <CheckCircle2 className="h-5 w-5" />
                        {count}
                    </div>
                </div>
            )}
        </div>
    );
}

export function PricingSection() {
    const [cart, setCart] = useState<CartState>({});
    const [showCart, setShowCart] = useState(false);
    const router = useRouter();
    const { confirm, ConfirmModal } = useConfirmDeduction();

    const handleCheckout = () => {
        setShowCart(false);
        router.push("/auth/login");
    };

    const tiers: PricingTier[] = useMemo(
        () => [
            {
                id: "review-lease",
                name: "Review Lease",
                tagline: "AI-powered lease analysis and review",
                price: "$99.99",
                period: "",
                description: "AI-powered lease analysis and review",
                features: [
                    "Unlimited lease revisions",
                    "Advanced AI analysis",
                    "Issue highlighting",
                    "Risk assessment",
                    "Clause analysis",
                ],
                cta: "Add to Cart",
                popular: true,
                icon: FileSearch,
                featureName: "Review Lease",
            },
            {
                id: "draft-lease",
                name: "Draft Lease",
                tagline: "Custom lease drafting with AI assistance",
                price: "$99.99",
                period: "",
                description: "Custom lease drafting with AI assistance",
                features: [
                    "AI-powered drafting",
                    "Custom templates",
                    "Clause suggestions",
                    "Legal compliance",
                    "Multiple revisions",
                ],
                cta: "Add to Cart",
                popular: true,
                icon: PencilLine,
                featureName: "Draft Lease",
            },
            {
                id: "demand-letter",
                name: "Demand Letter",
                tagline: "Legal demand letter creation",
                price: "$99.99",
                period: "",
                description: "Legal demand letter creation",
                features: [
                    "Professional templates",
                    "Legal language",
                    "Custom formatting",
                    "Export to PDF",
                ],
                cta: "Add to Cart",
                popular: false,
                icon: Mail,
                featureName: "Demand Letter",
            },
            {
                id: "assignment-amendment",
                name: "Assignment and Amendment",
                tagline: "Lease assignment and amendment services",
                price: "$74.99",
                period: "",
                description: "Lease assignment and amendment services",
                features: [
                    "Assignment documents",
                    "Amendment drafting",
                    "Tenant transfer",
                    "Document review",
                ],
                cta: "Add to Cart",
                popular: false,
                icon: ArrowLeftRight,
                featureName: "Assignment and Amendment",
            },
            {
                id: "eviction",
                name: "Eviction",
                tagline: "Eviction notice and legal support",
                price: "$199.99",
                period: "",
                description: "Eviction notice and legal support",
                features: [
                    "Notice templates",
                    "Guided flow",
                    "Ready documents",
                    "Support guidance",
                ],
                cta: "Add to Cart",
                popular: false,
                icon: Gavel,
                featureName: "Eviction",
            },
        ],
        []
    );

    const gridFeatures: Feature[] = useMemo(
        () => [
            {
                id: "loi",
                name: "Free Letter of Intent (LOI)",
                description: "Professional LOI generation",
                price: 0.00,
                icon: FileText,
                popular: false,
            },
            {
                id: "estoppel",
                name: "Estoppel",
                description: "Estoppel certificate processing",
                price: 9.99,
                priceType: "per document",
                icon: BadgeCheck,
                popular: false,
            },
            {
                id: "renewal-reminder",
                name: "Renewal Reminder",
                description: "Automated lease renewal notifications",
                price: 4.99,
                priceType: "per month",
                icon: Bell,
                popular: true,
            },
            {
                id: "storage",
                name: "Storage",
                description: "Secure document storage and management",
                price: 19.99,
                priceType: "per month",
                icon: Cloud,
                popular: false,
            },
        ],
        []
    );

    const toggleCart = (id: string) => {
        setCart((prev) => {
            const next = { ...prev };
            if (next[id]) delete next[id];
            else next[id] = 1;
            return next;
        });
    };

    const updateQuantity = (id: string, delta: number) => {
        setCart((prev) => {
            const next = { ...prev };
            const newQty = (next[id] || 0) + delta;
            if (newQty <= 0) delete next[id];
            else next[id] = newQty;
            return next;
        });
    };

    const handleAddToCart = async (id: string) => {
        const alreadyInCart = Boolean(cart[id]);

        if (alreadyInCart) {
            toggleCart(id);
            return;
        }

        if (id === "eviction") {
            const accepted = await confirm({
                title: "Important Notice",
                description:
                    "This payment excludes court filing fees. Filing fees must be paid separately at the court during in-person submission.",
                confirmText: "I Understand",
                cancelText: "Cancel",
                variant: "primary",
                lockBackdrop: true,
            });

            if (!accepted) return;
        }

        toggleCart(id);
    };

    const calculateTotal = () => {
        let total = 0;
        for (const [id, qty] of Object.entries(cart)) {
            const tier = tiers.find((t) => t.id === id);
            if (tier) {
                total += parseTierPrice(tier.price) * qty;
                continue;
            }
            const feat = gridFeatures.find((f) => f.id === id);
            if (feat) total += feat.price * qty;
        }
        return total;
    };

    const cartCount = Object.keys(cart).length;

    const topPopular = useMemo(() => {
        const order = ["review-lease", "draft-lease"];
        return order
            .map((id) => tiers.find((t) => t.id === id))
            .filter(Boolean) as PricingTier[];
    }, [tiers]);

    const bottomThree = useMemo(() => {
        const order = ["demand-letter", "assignment-amendment", "eviction"];
        return order
            .map((id) => tiers.find((t) => t.id === id))
            .filter(Boolean) as PricingTier[];
    }, [tiers]);

    return (
        <>
            {ConfirmModal}

            <section
                id="pricing"
                className="relative min-h-screen scroll-mt-[120px] overflow-hidden bg-[#F5F6F8] py-12 sm:py-16"
            >
                {cartCount > 0 && (
                    <button
                        onClick={() => setShowCart((s) => !s)}
                        className="fixed bottom-8 right-8 z-50 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-r from-[#0066FF] to-[#00CFFF] text-white shadow-[0_8px_30px_rgba(0,102,255,0.4)] transition-all duration-300 hover:scale-110"
                    >
                        <ShoppingCart className="h-6 w-6" />
                        <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#FF3B30] text-xs font-bold">
                            {cartCount}
                        </span>
                    </button>
                )}

                {showCart && (
                    <>
                        <div
                            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm"
                            onClick={() => setShowCart(false)}
                        />
                        <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl sm:w-96">
                            <div className="flex h-full flex-col">
                                <div className="flex items-center justify-between border-b border-[#E5E7EB] p-6">
                                    <h3 className="text-xl font-bold text-[#1C232B]">Your Cart</h3>
                                    <button
                                        onClick={() => setShowCart(false)}
                                        className="rounded-lg p-2 text-[#6B7280] transition-colors hover:bg-[#F3F4F6]"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>

                                <div className="flex-1 overflow-y-auto p-6">
                                    {Object.entries(cart).map(([id, qty]) => {
                                        const tier = tiers.find((t) => t.id === id);
                                        const feat = gridFeatures.find((f) => f.id === id);
                                        const item = tier || feat;
                                        if (!item) return null;

                                        const price = tier ? parseTierPrice(tier.price) : feat!.price;
                                        const Icon = tier ? tier.icon : feat!.icon;
                                        const priceType = feat?.priceType;

                                        return (
                                            <div key={id} className="mb-4 rounded-xl bg-[#F9FAFB] p-4">
                                                <div className="mb-3 flex items-start justify-between">
                                                    <div className="flex items-start gap-3">
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white p-2 shadow-sm">
                                                            <Icon className="h-7 w-7 text-[#0066FF]" />
                                                        </div>
                                                        <div>
                                                            <h4 className="font-semibold text-[#1C232B]">
                                                                {"name" in item ? item.name : ""}
                                                            </h4>
                                                            <p className="text-sm text-[#6B7280]">
                                                                ${price.toFixed(2)}{" "}
                                                                {priceType ? (
                                                                    <span className="text-[#9CA3AF]">
                                                                        {formatPriceType(priceType)}
                                                                    </span>
                                                                ) : null}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => toggleCart(id)}
                                                        className="text-[#9CA3AF] transition-colors hover:text-[#EF4444]"
                                                    >
                                                        <X className="h-4 w-4" />
                                                    </button>
                                                </div>

                                                <div className="flex items-center gap-3">
                                                    <button
                                                        onClick={() => updateQuantity(id, -1)}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#1C232B] shadow-sm transition-all hover:bg-[#F3F4F6]"
                                                    >
                                                        <Minus className="h-4 w-4" />
                                                    </button>
                                                    <span className="min-w-[2rem] text-center font-semibold text-[#1C232B]">
                                                        {qty}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(id, 1)}
                                                        className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#1C232B] shadow-sm transition-all hover:bg-[#F3F4F6]"
                                                    >
                                                        <Plus className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                <div className="border-t border-[#E5E7EB] p-6">
                                    <div className="mb-4 flex items-center justify-between">
                                        <span className="text-lg font-semibold text-[#1C232B]">Total</span>
                                        <span className="text-3xl font-bold text-[#0066FF]">
                                            ${calculateTotal().toFixed(2)}
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleCheckout}
                                        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#0066FF] to-[#00CFFF] py-4 font-semibold text-white shadow-lg transition-all duration-300 hover:shadow-xl"
                                    >
                                        Proceed to Checkout
                                        <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </>
                )}

                <div className="mx-auto max-w-[1280px] px-6">
                    <div className="mb-12 text-center">
                        <p className="mx-auto mb-8 max-w-2xl text-[16px] leading-relaxed text-[#4A5059]">
                            Choose the plan that fits your needs. All plans include core features with flexible add-ons
                            available.
                        </p>
                    </div>

                    <div className="mb-16 space-y-6">
                        <div className="flex justify-center">
                            <div className="grid w-full max-w-[820px] grid-cols-1 gap-6 sm:grid-cols-2">
                                {topPopular.map((tier) => (
                                    <TierCard
                                        key={tier.id}
                                        tier={tier}
                                        inCart={!!cart[tier.id]}
                                        onAdd={() => void handleAddToCart(tier.id)}
                                        onRemove={() => toggleCart(tier.id)}
                                        count={cart[tier.id] || 0}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="flex justify-center">
                            <div className="grid w-full max-w-[1100px] grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                {bottomThree.map((tier) => (
                                    <TierCard
                                        key={tier.id}
                                        tier={tier}
                                        inCart={!!cart[tier.id]}
                                        onAdd={() => void handleAddToCart(tier.id)}
                                        onRemove={() => toggleCart(tier.id)}
                                        count={cart[tier.id] || 0}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mb-16">
                        <div className="mb-8 text-center">
                            <h3 className="mb-2 text-[28px] font-bold text-[#1C232B]">Optional Add-ons</h3>
                            <p className="text-[15px] text-[#6B7280]">Enhance your plan with these premium features</p>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                            {gridFeatures.map((feature) => (
                                <AddonCard
                                    key={feature.id}
                                    feature={feature}
                                    inCart={!!cart[feature.id]}
                                    onAdd={() => void handleAddToCart(feature.id)}
                                    onRemove={() => toggleCart(feature.id)}
                                    count={cart[feature.id] || 0}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}