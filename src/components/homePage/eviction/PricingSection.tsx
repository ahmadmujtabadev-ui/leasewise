import React, { useMemo, useState, useEffect } from "react";
import {
    CheckCircle2,
    ShoppingCart,
    X,
    Plus,
    // Minus,
    ArrowRight,
    // FileSearch,
    // PencilLine,
    // Mail,
    // ArrowLeftRight,
    Gavel,
    // FileText,
    // BadgeCheck,
    // Bell,
    // Cloud,
    Tag,
} from "lucide-react";
import { useRouter } from "next/router";
import { useConfirmDeduction } from "@/hooks/useConfirmDeduction";
import {
    EVICTION_COUPON_CODE,
    EVICTION_PROMO_SHORT_DATE,
} from "@/constants/promo";

type IconType = React.ComponentType<{ className?: string }>;

// interface Feature {
//     id: string;
//     name: string;
//     description: string;
//     price: number;
//     priceType?: string;
//     icon: IconType;
//     popular: boolean;
// }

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
    // NEW: optional promo override
    promoPrice?: string;
    promoBadge?: string;
    promoCode?: string;
    promoExpiry?: string;
}

// const formatPriceType = (priceType?: string) => {
//     if (!priceType) return "";
//     const t = priceType.trim().toLowerCase();
//     if (t.startsWith("per")) return `/${priceType}`;
//     return priceType;
// };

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
    const isEviction = tier.id === "eviction";
    const showPromo = isEviction && tier.promoPrice !== undefined;

    return (
        <div
            className={`
        relative overflow-hidden rounded-[24px] bg-white p-6 transition-all duration-300
        ${tier.popular
                    ? "shadow-[0_8px_30px_rgba(0,102,255,0.15)] ring-2 ring-[#0066FF]/30"
                    : isEviction && showPromo
                        ? "shadow-[0_8px_30px_rgba(45,142,239,0.20)] ring-2 ring-[#2d8eef]/40"
                        : "shadow-[0_8px_30px_rgba(0,0,0,0.08)] ring-1 ring-black/5 hover:shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
                }
      `}
        >
            {/* Popular badge */}
            {tier.popular && !showPromo && (
                <div className="absolute right-3 top-3">
                    <div className="rounded-full bg-[#FBBF24] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                        Popular
                    </div>
                </div>
            )}

            {/* ── PROMO badge for Eviction ── */}
            {showPromo && (
                <div className="absolute right-3 top-3">
                    <div className="flex items-center gap-1 rounded-full bg-green-500 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                        <Tag className="h-3 w-3" />
                        Free · {tier.promoCode}
                    </div>
                </div>
            )}

            <IconBadge Icon={tier.icon} />

            <h3 className="mb-2 text-[18px] font-bold text-[#1C232B]">{tier.name}</h3>
            <p className="mb-4 text-[13px] leading-relaxed text-[#6B7280]">{tier.description}</p>

            {/* ── Price display ── */}
            <div className="mb-5 flex items-baseline gap-2">
                {showPromo ? (
                    <>
                        {/* Strike-through original */}
                        <span className="text-[20px] font-bold text-[#9CA3AF] line-through decoration-red-400">
                            {tier.price}
                        </span>
                        {/* Free price */}
                        <span className="text-[32px] font-bold text-green-600">
                            {tier.promoPrice}
                        </span>
                    </>
                ) : (
                    <span className="text-[32px] font-bold text-[#0066FF]">{tier.price}</span>
                )}
            </div>

            {/* Promo sub-line */}
            {showPromo && tier.promoExpiry && (
                <p className="mb-4 text-[12px] text-green-700 font-medium">
                    with code <span className="font-black">{tier.promoCode}</span> · expires {tier.promoExpiry}
                </p>
            )}

            {!inCart ? (
                <button
                    onClick={onAdd}
                    className={`mb-6 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[14px] font-semibold text-white transition-all duration-300 ${
                        showPromo
                            ? "bg-green-600 hover:bg-green-700"
                            : "bg-[#1C232B] hover:bg-[#2D3748]"
                    }`}
                >
                    <Plus className="h-4 w-4" />
                    {showPromo ? "Start free — add to cart" : tier.cta}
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
                    WHAT IS INCLUDED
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

// function AddonCard({
//     feature,
//     inCart,
//     onAdd,
//     onRemove,
//     count,
// }: {
//     feature: Feature;
//     inCart: boolean;
//     onAdd: () => void;
//     onRemove: () => void;
//     count: number;
// }) {
//     const Icon = feature.icon;

//     return (
//         <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
//             {feature.popular && (
//                 <div className="absolute right-3 top-3">
//                     <div className="rounded-full bg-[#FBBF24] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
//                         Popular
//                     </div>
//                 </div>
//             )}

//             <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F9FAFB] p-2 shadow-sm ring-1 ring-black/5">
//                 <Icon className="h-6 w-6 text-[#0066FF]" />
//             </div>

//             <h4 className="mb-2 text-[16px] font-bold text-[#1C232B]">{feature.name}</h4>
//             <p className="mb-4 text-[13px] leading-relaxed text-[#6B7280]">{feature.description}</p>

//             <div className="mb-5 flex items-baseline gap-1">
//                 <span className="text-[28px] font-bold text-[#0066FF]">${feature.price.toFixed(2)}</span>
//                 {feature.priceType && (
//                     <span className="text-[12px] font-medium text-[#9CA3AF]">
//                         {formatPriceType(feature.priceType)}
//                     </span>
//                 )}
//             </div>

//             {!inCart ? (
//                 <button
//                     onClick={onAdd}
//                     className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1C232B] py-3 text-[14px] font-semibold text-white transition-all duration-300 hover:bg-[#2D3748]"
//                 >
//                     <Plus className="h-4 w-4" />
//                     Add to Cart
//                 </button>
//             ) : (
//                 <div className="flex items-center gap-2">
//                     <button
//                         onClick={onRemove}
//                         className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#EF4444] py-3 text-[14px] font-semibold text-white transition-all duration-300 hover:bg-[#DC2626]"
//                     >
//                         <X className="h-4 w-4" />
//                         Remove
//                     </button>
//                     <div className="flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-3 font-semibold text-white">
//                         <CheckCircle2 className="h-5 w-5" />
//                         {count}
//                     </div>
//                 </div>
//             )}
//         </div>
//     );
// }

export function PricingSection() {
    const [cart, setCart] = useState<CartState>({});
    const [showCart, setShowCart] = useState(false);
    // ── Detect utm_source=google to auto-apply FAIREVICTIONS promo ──
    const [promoActive, setPromoActive] = useState(false);

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const utmSource = params.get("utm_source");
        // Auto-apply promo for Google Ads traffic OR if already on /evict path
        if (utmSource === "google" || window.location.pathname === "/evict") {
            setPromoActive(true);
        }
    }, []);

    const router = useRouter();
    const { ConfirmModal } = useConfirmDeduction();

    const handleCheckout = () => {
        setShowCart(false);
        router.push("/auth/login");
    };

    const tiers: PricingTier[] = useMemo(
        () => [
        
            {
                id: "eviction",
                name: "Eviction",
                tagline: "Eviction notice and legal support",
                price: "$199.99",
                period: "",
                description: "Eviction notice and legal support",
                features: [
                    "Texas-compliant notice templates",
                    "Guided step-by-step workflow",
                    "Ready-to-file documents",
                    "Support guidance",
                ],
                cta: "Add to Cart",
                popular: false,
                icon: Gavel,
                featureName: "Eviction",
                // ── PROMO fields ──
                promoPrice: "$0.00",
                promoBadge: `Free · ${EVICTION_COUPON_CODE}`,
                promoCode: EVICTION_COUPON_CODE,
                promoExpiry: EVICTION_PROMO_SHORT_DATE,
            },
        ],
        []
    );

    // const gridFeatures: Feature[] = useMemo(
    //     () => [
    //         {
    //             id: "loi",
    //             name: "Free Letter of Intent (LOI)",
    //             description: "Professional LOI generation",
    //             price: 0.00,
    //             icon: FileText,
    //             popular: false,
    //         },
    //         {
    //             id: "estoppel",
    //             name: "Estoppel",
    //             description: "Estoppel certificate processing",
    //             price: 9.99,
    //             priceType: "per document",
    //             icon: BadgeCheck,
    //             popular: false,
    //         },
    //         {
    //             id: "renewal-reminder",
    //             name: "Renewal Reminder",
    //             description: "Automated lease renewal notifications",
    //             price: 4.99,
    //             priceType: "per month",
    //             icon: Bell,
    //             popular: true,
    //         },
    //         {
    //             id: "storage",
    //             name: "Storage",
    //             description: "Secure document storage and management",
    //             price: 19.99,
    //             priceType: "per month",
    //             icon: Cloud,
    //             popular: false,
    //         },
    //     ],
    //     []
    // );

    const toggleCart = (id: string) => {
        setCart((prev) => {
            const next = { ...prev };
            if (next[id]) delete next[id];
            else next[id] = 1;
            return next;
        });
    };

    // const updateQuantity = (id: string, delta: number) => {
    //     setCart((prev) => {
    //         const next = { ...prev };
    //         const newQty = (next[id] || 0) + delta;
    //         if (newQty <= 0) delete next[id];
    //         else next[id] = newQty;
    //         return next;
    //     });
    // };

    const handleAddToCart = (id: string) => {
        toggleCart(id);
    };

    // ── Effective price: $0 for eviction when promo active ──
    const calculateTotal = () => {
        let total = 0;
        for (const [id, qty] of Object.entries(cart)) {
            const tier = tiers.find((t) => t.id === id);
            if (tier) {
                const isEvictionPromo = id === "eviction";
                const price = isEvictionPromo ? 0 : parseTierPrice(tier.price);
                total += price * qty;
                continue;
            }
            // const feat = gridFeatures.find((f) => f.id === id);
            // if (feat) total += feat.price * qty;
        }
        return total;
    };

    const cartCount = Object.keys(cart).length;

    const evictionTier = useMemo(
        () => tiers.find((t) => t.id === "eviction") ?? null,
        [tiers]
    );

    const remainingTiers = useMemo(() => {
        const order = ["review-lease", "draft-lease", "demand-letter", "assignment-amendment"];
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

                                {/* <div className="flex-1 overflow-y-auto p-6">
                                    {Object.entries(cart).map(([id, qty]) => {
                                        const tier = tiers.find((t) => t.id === id);
                                        // const feat = gridFeatures.find((f) => f.id === id);
                                        const item = tier || feat;
                                        if (!item) return null;

                                        const isEvictionPromo = id === "eviction";
                                        const price = isEvictionPromo
                                            ? 0
                                            : tier
                                                ? parseTierPrice(tier.price)
                                                : feat!.price;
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
                                                                {isEvictionPromo ? (
                                                                    <span className="flex items-center gap-1.5">
                                                                        <span className="line-through text-[#9CA3AF]">{tier!.price}</span>
                                                                        <span className="text-green-600 font-bold">$0.00</span>
                                                                        <span className="text-[10px] bg-green-100 text-green-700 px-1.5 py-0.5 rounded-full font-bold">FAIREVICTIONS</span>
                                                                    </span>
                                                                ) : (
                                                                    <>
                                                                        ${price.toFixed(2)}{" "}
                                                                        {priceType ? (
                                                                            <span className="text-[#9CA3AF]">
                                                                                {formatPriceType(priceType)}
                                                                            </span>
                                                                        ) : null}
                                                                    </>
                                                                )}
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
                                </div> */}

                                <div className="border-t border-[#E5E7EB] p-6">
                                    <div className="mb-4 flex items-center justify-between">
                                        <span className="text-lg font-semibold text-[#1C232B]">Total</span>
                                        <span className="text-3xl font-bold text-[#0066FF]">
                                            ${calculateTotal().toFixed(2)}
                                        </span>
                                    </div>
                                    {cart["eviction"] && (
                                        <p className="mb-3 text-[12px] text-center text-green-700 font-medium bg-green-50 rounded-xl px-3 py-2">
                                            🎉 {EVICTION_COUPON_CODE} applied — Eviction workflow is free!
                                        </p>
                                    )}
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
                            {promoActive && (
                                <span className="block mt-2 text-green-700 font-semibold">
                                    🎉 Code {EVICTION_COUPON_CODE} automatically applied — Eviction workflow is free until {EVICTION_PROMO_SHORT_DATE}.
                                </span>
                            )}
                        </p>
                    </div>

                    <div className="mb-16 space-y-6">
                        {/* Eviction — featured hero card at the top */}
                        {evictionTier && (
                            <div className="flex justify-center">
                                <div className="w-full max-w-[560px]">
                                    <TierCard
                                        tier={evictionTier}
                                        inCart={!!cart[evictionTier.id]}
                                        onAdd={() => void handleAddToCart(evictionTier.id)}
                                        onRemove={() => toggleCart(evictionTier.id)}
                                        count={cart[evictionTier.id] || 0}
                                    />
                                </div>
                            </div>
                        )}

                        {/* Remaining four cards in a 2×2 grid */}
                        <div className="flex justify-center">
                            <div className="grid w-full max-w-[1100px] grid-cols-1 gap-6 sm:grid-cols-2">
                                {remainingTiers.map((tier) => (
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
                        {/* <div className="mb-8 text-center">
                            <h3 className="mb-2 text-[28px] font-bold text-[#1C232B]">Optional Add-ons</h3>
                            <p className="text-[15px] text-[#6B7280]">Enhance your plan with these premium features</p>
                        </div> */}

                        {/* <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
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
                        </div> */}
                    </div>
                </div>
            </section>
        </>
    );
}
