'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Eye, Check, FileText, Sparkles, AlertCircle, CheckCircle, Calendar, Search } from 'lucide-react';

type View = 'list' | 'detail' | 'ai-detection' | 'signature' | 'final-signature';

const ContractAnimationSection = () => {
  const [currentView, setCurrentView] = useState<View>('list');
  const [showCursor, setShowCursor] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 }); // relative to container
  const [isClicking, setIsClicking] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);
  const [fixedClauses, setFixedClauses] = useState({ clause1: false, clause2: false });

  const containerRef = useRef<HTMLDivElement | null>(null);
  const reviewButtonRef = useRef<HTMLDivElement | null>(null);
  const aiButtonRef = useRef<HTMLButtonElement | null>(null);
  const fixButton1Ref = useRef<HTMLButtonElement | null>(null);
  const fixButton2Ref = useRef<HTMLButtonElement | null>(null);
  const signButtonRef = useRef<HTMLButtonElement | null>(null);
  const finalSignRef = useRef<HTMLButtonElement | null>(null);

  const cancelledRef = useRef(false);

  const moveCursorToElement = (elementRef: React.RefObject<HTMLElement>, delay = 100) => {
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        if (!containerRef.current || !elementRef.current) return resolve();

        const containerRect = containerRef.current.getBoundingClientRect();
        const rect = elementRef.current.getBoundingClientRect();

        // Cursor position RELATIVE to container
        setCursorPosition({
          x: rect.left - containerRect.left + rect.width / 2,
          y: rect.top - containerRect.top + rect.height / 2,
        });

        resolve();
      }, delay);
    });
  };

  const clickAnimation = () => {
    return new Promise<void>((resolve) => {
      setIsClicking(true);
      setTimeout(() => {
        setIsClicking(false);
        resolve();
      }, 200);
    });
  };

  useEffect(() => {
    cancelledRef.current = false;

    const runAnimation = async () => {
      // Step 0: Start -> REVIEW
      if (animationStep === 0) {
        await new Promise((resolve) => setTimeout(resolve, 500));
        if (cancelledRef.current) return;

        setShowCursor(true);
        setCursorPosition({ x: -120, y: -80 }); // compact start

        await new Promise((resolve) => setTimeout(resolve, 100));
        if (cancelledRef.current) return;

        await moveCursorToElement(reviewButtonRef as unknown as React.RefObject<HTMLElement>, 100);
        await new Promise((resolve) => setTimeout(resolve, 1800)); // same flow, just UI smaller
        if (cancelledRef.current) return;

        await clickAnimation();
        await new Promise((resolve) => setTimeout(resolve, 250));
        if (cancelledRef.current) return;

        setCurrentView('detail');
        setAnimationStep(1);
      }

      // Step 1: AI button
      else if (animationStep === 1) {
        await moveCursorToElement(aiButtonRef as unknown as React.RefObject<HTMLElement>, 450);
        await new Promise((resolve) => setTimeout(resolve, 1600));
        if (cancelledRef.current) return;

        await clickAnimation();
        await new Promise((resolve) => setTimeout(resolve, 250));
        if (cancelledRef.current) return;

        setCurrentView('ai-detection');
        setAnimationStep(2);
      }

      // Step 2: Fix 1
      else if (animationStep === 2) {
        await moveCursorToElement(fixButton1Ref as unknown as React.RefObject<HTMLElement>, 450);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        if (cancelledRef.current) return;

        await clickAnimation();
        setFixedClauses((prev) => ({ ...prev, clause1: true }));
        await new Promise((resolve) => setTimeout(resolve, 400));
        if (cancelledRef.current) return;

        setAnimationStep(3);
      }

      // Step 3: Fix 2
      else if (animationStep === 3) {
        await moveCursorToElement(fixButton2Ref as unknown as React.RefObject<HTMLElement>, 120);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        if (cancelledRef.current) return;

        await clickAnimation();
        setFixedClauses((prev) => ({ ...prev, clause2: true }));
        await new Promise((resolve) => setTimeout(resolve, 450));
        if (cancelledRef.current) return;

        setCurrentView('signature');
        setAnimationStep(4);
      }

      // Step 4: Sign
      else if (animationStep === 4) {
        await moveCursorToElement(signButtonRef as unknown as React.RefObject<HTMLElement>, 450);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        if (cancelledRef.current) return;

        await clickAnimation();
        await new Promise((resolve) => setTimeout(resolve, 250));
        if (cancelledRef.current) return;

        setCurrentView('final-signature');
        setAnimationStep(5);
      }

      // Step 5: Final Sign -> restart
      else if (animationStep === 5) {
        await moveCursorToElement(finalSignRef as unknown as React.RefObject<HTMLElement>, 450);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        if (cancelledRef.current) return;

        await clickAnimation();
        await new Promise((resolve) => setTimeout(resolve, 900));
        if (cancelledRef.current) return;

        setCurrentView('list');
        setShowCursor(false);
        setFixedClauses({ clause1: false, clause2: false });
        setAnimationStep(0);
        setCursorPosition({ x: 0, y: 0 });
      }
    };

    runAnimation();

    return () => {
      cancelledRef.current = true;
    };
  }, [animationStep]);

  return (
    <section className="w-full py-8">
      <div className="mx-auto max-w-6xl px-6">
        <div className="relative mx-auto max-w-5xl">

          <div
            ref={containerRef}
            className="relative rounded-2xl bg-white shadow-[0_14px_32px_rgba(0,0,0,0.06)] ring-1 ring-black/5 overflow-hidden"
          >
            <div className="p-6 md:p-8">
              {/* List View */}
              {currentView === 'list' && (
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl md:text-3xl font-bold text-gray-900">All Contracts</h1>
                    <button className="bg-gray-900 text-white px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-800 transition-colors">
                      New Contract
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-2.5 mb-6">
                    <button className="px-4 py-2 border border-gray-200 rounded-full text-gray-600 text-sm bg-white hover:bg-gray-50 transition-colors">
                      Current status
                    </button>
                    <button className="px-4 py-2 border border-gray-200 rounded-full text-gray-600 text-sm bg-white hover:bg-gray-50 transition-colors">
                      Type
                    </button>
                    <button className="px-4 py-2 border border-gray-200 rounded-full text-gray-600 text-sm bg-white hover:bg-gray-50 transition-colors">
                      Date
                    </button>
                    <button className="px-4 py-2 border border-gray-200 rounded-full text-gray-600 text-sm bg-white hover:bg-gray-50 transition-colors flex items-center gap-2">
                      All
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <line x1="4" y1="6" x2="20" y2="6" />
                        <line x1="4" y1="12" x2="20" y2="12" />
                        <line x1="4" y1="18" x2="20" y2="18" />
                      </svg>
                    </button>
                    <button className="px-3 py-2 border border-gray-200 rounded-full text-gray-600 bg-white hover:bg-gray-50 transition-colors">
                      <Search className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <h3 className="text-base md:text-lg font-medium text-gray-900">NDA with Sedona Inc.</h3>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-green-50">
                          <div className="bg-green-600 rounded-md p-1.5">
                            <Check className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-green-700 text-xs md:text-sm">COMPLETED</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-lg shadow-sm">
                          👨🏾
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100">
                      <h3 className="text-base md:text-lg font-medium text-gray-900">MSA with Potrero Labs</h3>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-purple-50">
                          <div className="bg-purple-600 rounded-md p-1.5">
                            <FileText className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-purple-700 text-xs md:text-sm">SIGN</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-lg shadow-sm">
                          👩🏼
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 hover:bg-gray-100 transition-colors">
                      <h3 className="text-base md:text-lg font-medium text-gray-900">Order with Sedona Inc.</h3>
                      <div className="flex items-center gap-4">
                        <div ref={reviewButtonRef} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-blue-50">
                          <div className="bg-blue-600 rounded-md p-1.5">
                            <Eye className="w-4 h-4 text-white" />
                          </div>
                          <span className="font-semibold text-blue-700 text-xs md:text-sm">REVIEW</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-lg shadow-sm">
                          👩🏽
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Detail View (matches screenshot style) */}
              {currentView === 'detail' && (
                <div>
                  <div className="flex items-center gap-3 mb-6 pb-4 border-b border-gray-200">
                    <FileText className="w-6 h-6 text-gray-700" />
                    <h1 className="text-xl md:text-2xl font-bold text-gray-900">Order with Sedona Inc.</h1>
                  </div>

                  <div className="flex items-center justify-between gap-6 flex-wrap">
                    <div className="max-w-xl">
                      <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-2">It is time for you to review</h2>
                      <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                        Take a moment to review the documents
                        <br />
                        and properties in this contract.
                      </p>
                    </div>

                    <div className="flex items-center gap-5">
                      <div className="flex items-center -space-x-2">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 border-2 border-white flex items-center justify-center text-base shadow-sm relative">
                          👩🏼
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gray-900 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-400 to-pink-500 border-2 border-white flex items-center justify-center text-base shadow-sm relative">
                          👩🏻
                          <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gray-900 rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" />
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 border-2 border-white flex items-center justify-center text-base shadow-sm">
                          👩🏽
                        </div>
                      </div>

                      <button
                        ref={aiButtonRef}
                        className="bg-gray-900 text-white px-5 py-2.5 rounded-xl font-semibold text-sm md:text-base flex items-center gap-2 hover:bg-gray-800 transition-all shadow-sm"
                      >
                        <Sparkles className="w-4 h-4" />
                        Review with AI
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* AI Detection View (compact) */}
              {currentView === 'ai-detection' && (
                <div>
                  <div className="flex items-center gap-3 mb-5">
                    <Sparkles className="w-6 h-6 text-gray-700" />
                    <h1 className="text-xl md:text-2xl font-bold text-gray-900">AI Clause Detection</h1>
                  </div>

                  <div className="bg-red-50 border border-red-200 rounded-xl p-3.5 mb-6 flex items-center gap-3">
                    <AlertCircle className="w-5 h-5 text-gray-900 flex-shrink-0" />
                    <span className="text-sm md:text-base text-gray-900 font-medium">
                      2 clauses need to be fixed before signature.
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div className="border-2 border-gray-900 rounded-2xl p-6 bg-white">
                      <div className="flex items-start gap-3 mb-5">
                        <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-gray-500 text-xs md:text-sm mb-1">Confidentiality</div>
                          <div className="text-lg md:text-xl font-semibold text-gray-900">Custom language</div>
                        </div>
                      </div>
                      <button
                        ref={fixButton1Ref}
                        className={`w-full py-3 rounded-xl font-semibold text-sm md:text-base transition-all ${
                          fixedClauses.clause1 ? 'bg-green-600 text-white' : 'bg-gray-900 text-white hover:bg-gray-800'
                        }`}
                      >
                        {fixedClauses.clause1 ? 'Fixed ✓' : 'Fix'}
                      </button>
                    </div>

                    <div className="border border-gray-200 rounded-2xl p-6 bg-white">
                      <div className="flex items-start gap-3 mb-5">
                        <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <div className="text-gray-500 text-xs md:text-sm mb-1">Governing law</div>
                          <div className="text-lg md:text-xl font-semibold text-gray-900">New York</div>
                        </div>
                      </div>
                      <button
                        ref={fixButton2Ref}
                        className={`w-full py-3 rounded-xl font-semibold text-sm md:text-base transition-all ${
                          fixedClauses.clause2 ? 'bg-green-600 text-white' : 'bg-gray-900 text-white hover:bg-gray-800'
                        }`}
                      >
                        {fixedClauses.clause2 ? 'Fixed ✓' : 'Fix'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Signature View (compact) */}
              {currentView === 'signature' && (
                <div>
                  <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-200">
                    <FileText className="w-6 h-6 text-gray-700" />
                    <h1 className="text-xl md:text-2xl font-bold text-gray-900">Signature</h1>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-xl p-3.5 mb-6 flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm md:text-base text-gray-900 font-medium">Review Completed</span>
                  </div>

                  <div className="flex items-center justify-between gap-6 flex-wrap">
                    <div className="max-w-xl">
                      <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-2">It is time for you to sign</h2>
                      <p className="text-sm md:text-base text-gray-600 leading-relaxed">
                        Take a moment to review the documents
                        <br />
                        and properties in this contract.
                      </p>
                    </div>

                    <button
                      ref={signButtonRef}
                      className="bg-gray-900 text-white px-6 py-3 rounded-xl font-semibold text-sm md:text-base hover:bg-gray-800 transition-all shadow-sm"
                    >
                      Sign
                    </button>
                  </div>
                </div>
              )}

              {/* Final Signature View (compact) */}
              {currentView === 'final-signature' && (
                <div>
                  <div className="flex items-center gap-3 mb-5 pb-4 border-b border-gray-200">
                    <FileText className="w-6 h-6 text-gray-700" />
                    <h1 className="text-xl md:text-2xl font-bold text-gray-900">Signature</h1>
                  </div>

                  <div className="max-w-2xl mx-auto bg-gray-50 rounded-2xl p-6 md:p-8 border border-gray-200">
                    <h2 className="text-lg md:text-xl font-bold text-gray-900 mb-6">Sedona, Inc.</h2>

                    <div className="mb-5">
                      <div className="text-gray-700 mb-2 text-sm md:text-base">Authorized Signature:</div>
                      <button
                        ref={finalSignRef}
                        className="bg-purple-500 text-white px-6 py-3 rounded-xl font-semibold text-sm md:text-base flex items-center gap-2 hover:bg-purple-600 transition-colors shadow-sm"
                      >
                        <FileText className="w-4 h-4" />
                        Sign
                      </button>
                    </div>

                    <div>
                      <div className="text-gray-700 mb-2 text-sm md:text-base">Date:</div>
                      <button className="bg-purple-200 text-gray-900 px-5 py-2.5 rounded-xl font-semibold text-sm md:text-base flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Date
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Animated Cursor (same animation, now compact layout) */}
            {showCursor && (
              <div
                className="absolute pointer-events-none z-50 transition-all duration-[2500ms] ease-in-out"
                style={{
                  left: `${cursorPosition.x}px`,
                  top: `${cursorPosition.y}px`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <svg
                  width="32"
                  height="32"
                  viewBox="0 0 24 24"
                  fill="black"
                  className={`transition-transform duration-100 ${isClicking ? 'scale-90' : 'scale-100'}`}
                >
                  <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                </svg>

                {isClicking && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
                    <div className="w-16 h-16 bg-blue-400 rounded-full opacity-35 animate-ping" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContractAnimationSection;
