import React, { useState, useEffect, useRef } from 'react';
import { Eye, Check, FileText, Sparkles, AlertCircle, CheckCircle, Calendar, Search } from 'lucide-react';

const ContractAnimation = () => {
  const [currentView, setCurrentView] = useState('list');
  const [showCursor, setShowCursor] = useState(false);
  const [cursorPosition, setCursorPosition] = useState({ x: 0, y: 0 });
  const [isClicking, setIsClicking] = useState(false);
  const [animationStep, setAnimationStep] = useState(0);
  const [fixedClauses, setFixedClauses] = useState({ clause1: false, clause2: false });
  
  const containerRef = useRef(null);
  const reviewButtonRef = useRef(null);
  const aiButtonRef = useRef(null);
  const fixButton1Ref = useRef(null);
  const fixButton2Ref = useRef(null);
  const signButtonRef = useRef(null);
  const finalSignRef = useRef(null);

  const moveCursorToElement = (elementRef, delay = 100) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        if (elementRef.current) {
          const rect = elementRef.current.getBoundingClientRect();
          setCursorPosition({
            x: rect.left + rect.width / 2,
            y: rect.top + rect.height / 2
          });
          resolve();
        }
      }, delay);
    });
  };

  const clickAnimation = () => {
    return new Promise((resolve) => {
      setIsClicking(true);
      setTimeout(() => {
        setIsClicking(false);
        resolve();
      }, 200);
    });
  };

  useEffect(() => {
    const runAnimation = async () => {
      // Step 0: Start from top-left corner, move to REVIEW button
      if (animationStep === 0) {
        await new Promise(resolve => setTimeout(resolve, 500));
        setShowCursor(true);
        
        // Start from top-left corner (outside container)
        if (containerRef.current) {
          const rect = containerRef.current.getBoundingClientRect();
          setCursorPosition({ x: rect.left - 150, y: rect.top - 100 });
        }
        
        await new Promise(resolve => setTimeout(resolve, 100));
        await moveCursorToElement(reviewButtonRef, 100);
        await new Promise(resolve => setTimeout(resolve, 2500));
        await clickAnimation();
        await new Promise(resolve => setTimeout(resolve, 300));
        setCurrentView('detail');
        setAnimationStep(1);
      }

      // Step 1: Move to AI button
      else if (animationStep === 1) {
        await moveCursorToElement(aiButtonRef, 500);
        await new Promise(resolve => setTimeout(resolve, 2000));
        await clickAnimation();
        await new Promise(resolve => setTimeout(resolve, 300));
        setCurrentView('ai-detection');
        setAnimationStep(2);
      }

      // Step 2: Click Fix button 1
      else if (animationStep === 2) {
        await moveCursorToElement(fixButton1Ref, 500);
        await new Promise(resolve => setTimeout(resolve, 2000));
        await clickAnimation();
        setFixedClauses(prev => ({ ...prev, clause1: true }));
        await new Promise(resolve => setTimeout(resolve, 500));
        setAnimationStep(3);
      }

      // Step 3: Click Fix button 2
      else if (animationStep === 3) {
        await moveCursorToElement(fixButton2Ref, 100);
        await new Promise(resolve => setTimeout(resolve, 2000));
        await clickAnimation();
        setFixedClauses(prev => ({ ...prev, clause2: true }));
        await new Promise(resolve => setTimeout(resolve, 500));
        setCurrentView('signature');
        setAnimationStep(4);
      }

      // Step 4: Click Sign button
      else if (animationStep === 4) {
        await moveCursorToElement(signButtonRef, 500);
        await new Promise(resolve => setTimeout(resolve, 2000));
        await clickAnimation();
        await new Promise(resolve => setTimeout(resolve, 300));
        setCurrentView('final-signature');
        setAnimationStep(5);
      }

      // Step 5: Click final Sign button and restart
      else if (animationStep === 5) {
        await moveCursorToElement(finalSignRef, 500);
        await new Promise(resolve => setTimeout(resolve, 2000));
        await clickAnimation();
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Reset and restart
        setCurrentView('list');
        setShowCursor(false);
        setFixedClauses({ clause1: false, clause2: false });
        setAnimationStep(0);
        setCursorPosition({ x: 0, y: 0 });
      }
    };

    runAnimation();
  }, [animationStep]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8 relative">
      <div ref={containerRef} className="w-full max-w-7xl">
        {/* List View */}
        {currentView === 'list' && (
          <div className="bg-white rounded-3xl shadow-lg p-12">
            <div className="flex items-center justify-between mb-10">
              <h1 className="text-5xl font-bold text-gray-900">All Contracts</h1>
              <button className="bg-gray-900 text-white px-8 py-4 rounded-2xl text-lg font-medium hover:bg-gray-800 transition-colors">
                New Contract
              </button>
            </div>

            <div className="flex gap-4 mb-10">
              <button className="px-8 py-3.5 border-2 border-gray-200 rounded-full text-gray-600 text-lg bg-white hover:bg-gray-50 transition-colors">
                Current status
              </button>
              <button className="px-8 py-3.5 border-2 border-gray-200 rounded-full text-gray-600 text-lg bg-white hover:bg-gray-50 transition-colors">
                Type
              </button>
              <button className="px-8 py-3.5 border-2 border-gray-200 rounded-full text-gray-600 text-lg bg-white hover:bg-gray-50 transition-colors">
                Date
              </button>
              <button className="px-8 py-3.5 border-2 border-gray-200 rounded-full text-gray-600 text-lg bg-white hover:bg-gray-50 transition-colors flex items-center gap-2">
                All
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="4" y1="6" x2="20" y2="6"/>
                  <line x1="4" y1="12" x2="20" y2="12"/>
                  <line x1="4" y1="18" x2="20" y2="18"/>
                </svg>
              </button>
              <button className="px-4 py-3.5 border-2 border-gray-200 rounded-full text-gray-600 bg-white hover:bg-gray-50 transition-colors">
                <Search className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-5">
              {/* Contract 1 */}
              <div className="flex items-center justify-between p-8 bg-gray-50 rounded-2xl border border-gray-100">
                <h3 className="text-2xl font-medium text-gray-900">NDA with Sedona Inc.</h3>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-green-50">
                    <div className="bg-green-600 rounded-lg p-2">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-semibold text-green-700 text-lg">COMPLETED</span>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 flex items-center justify-center text-2xl shadow-md">
                    👨🏾
                  </div>
                </div>
              </div>

              {/* Contract 2 */}
              <div className="flex items-center justify-between p-8 bg-gray-50 rounded-2xl border border-gray-100">
                <h3 className="text-2xl font-medium text-gray-900">MSA with Potrero Labs</h3>
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-purple-50">
                    <div className="bg-purple-600 rounded-lg p-2">
                      <FileText className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-semibold text-purple-700 text-lg">SIGN</span>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-2xl shadow-md">
                    👩🏼
                  </div>
                </div>
              </div>

              {/* Contract 3 - REVIEW */}
              <div className="flex items-center justify-between p-8 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-gray-100 transition-colors">
                <h3 className="text-2xl font-medium text-gray-900">Order with Sedona Inc.</h3>
                <div className="flex items-center gap-6">
                  <div 
                    ref={reviewButtonRef}
                    className="flex items-center gap-3 px-5 py-3 rounded-xl bg-blue-50"
                  >
                    <div className="bg-blue-600 rounded-lg p-2">
                      <Eye className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-semibold text-blue-700 text-lg">REVIEW</span>
                  </div>
                  <div className="w-14 h-14 rounded-full bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-2xl shadow-md">
                    👩🏽
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Detail View */}
        {currentView === 'detail' && (
          <div className="bg-white rounded-3xl shadow-lg p-16">
            <div className="flex items-center gap-4 mb-16 pb-8 border-b border-gray-200">
              <FileText className="w-10 h-10 text-gray-700" />
              <h1 className="text-5xl font-bold text-gray-900">Order with Sedona Inc.</h1>
            </div>

            <div className="max-w-4xl">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                It's time for you to review
              </h2>
              <p className="text-xl text-gray-600 mb-12 leading-relaxed">
                Take a moment to review the documents<br />and properties in this contract.
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center -space-x-3">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 border-4 border-white flex items-center justify-center text-2xl shadow-lg relative">
                    👩🏼
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-gray-900 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-400 to-pink-500 border-4 border-white flex items-center justify-center text-2xl shadow-lg relative">
                    👩🏻
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-gray-900 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 border-4 border-white flex items-center justify-center text-2xl shadow-lg">
                    👩🏽
                  </div>
                </div>

                <button
                  ref={aiButtonRef}
                  className="bg-gray-900 text-white px-10 py-5 rounded-2xl font-semibold text-xl flex items-center gap-3 hover:bg-gray-800 transition-all shadow-lg"
                >
                  <Sparkles className="w-6 h-6" />
                  Review with AI
                </button>
              </div>
            </div>
          </div>
        )}

        {/* AI Detection View */}
        {currentView === 'ai-detection' && (
          <div className="bg-white rounded-3xl shadow-lg p-16">
            <div className="flex items-center gap-4 mb-10">
              <Sparkles className="w-10 h-10 text-gray-700" />
              <h1 className="text-5xl font-bold text-gray-900">AI Clause Detection</h1>
            </div>

            <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-6 mb-12 flex items-center gap-4">
              <AlertCircle className="w-7 h-7 text-gray-900 flex-shrink-0" />
              <span className="text-xl text-gray-900 font-medium">2 clauses need to be fixed before signature.</span>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div className="border-3 border-gray-900 rounded-3xl p-10 bg-white">
                <div className="flex items-start gap-4 mb-8">
                  <AlertCircle className="w-7 h-7 text-orange-600 flex-shrink-0 mt-1" />
                  <div>
                    <div className="text-gray-500 text-base mb-2">Confidentiality</div>
                    <div className="text-2xl font-medium text-gray-900">Custom language</div>
                  </div>
                </div>
                <button
                  ref={fixButton1Ref}
                  className={`w-full py-4 rounded-2xl font-semibold text-xl transition-all ${
                    fixedClauses.clause1
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-900 text-white hover:bg-gray-800'
                  }`}
                >
                  {fixedClauses.clause1 ? 'Fixed ✓' : 'Fix'}
                </button>
              </div>

              <div className="border-2 border-gray-200 rounded-3xl p-10 bg-white">
                <div className="flex items-start gap-4 mb-8">
                  <AlertCircle className="w-7 h-7 text-orange-600 flex-shrink-0 mt-1" />
                  <div>
                    <div className="text-gray-500 text-base mb-2">Governing law</div>
                    <div className="text-2xl font-medium text-gray-900">New York</div>
                  </div>
                </div>
                <button
                  ref={fixButton2Ref}
                  className={`w-full py-4 rounded-2xl font-semibold text-xl transition-all ${
                    fixedClauses.clause2
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-900 text-white hover:bg-gray-800'
                  }`}
                >
                  {fixedClauses.clause2 ? 'Fixed ✓' : 'Fix'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Signature View */}
        {currentView === 'signature' && (
          <div className="bg-white rounded-3xl shadow-lg p-16">
            <div className="flex items-center gap-4 mb-10 pb-8 border-b border-gray-200">
              <FileText className="w-10 h-10 text-gray-700" />
              <h1 className="text-5xl font-bold text-gray-900">Signature</h1>
            </div>

            <div className="bg-green-50 border-2 border-green-200 rounded-2xl p-6 mb-16 flex items-center gap-4">
              <CheckCircle className="w-7 h-7 text-green-600" />
              <span className="text-xl text-gray-900 font-medium">Review Completed</span>
            </div>

            <div className="max-w-4xl">
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                It's time for you to sign
              </h2>
              <p className="text-xl text-gray-600 mb-12 leading-relaxed">
                Take a moment to review the documents<br />and properties in this contract.
              </p>

              <div className="flex items-center justify-between">
                <div className="flex items-center -space-x-3">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-emerald-500 border-4 border-white flex items-center justify-center text-2xl shadow-lg relative">
                    👩🏼
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-600 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-red-400 to-pink-500 border-4 border-white flex items-center justify-center text-2xl shadow-lg relative">
                    👩🏻
                    <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-green-600 rounded-full flex items-center justify-center">
                      <Check className="w-4 h-4 text-white" />
                    </div>
                  </div>
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-300 to-gray-400 border-4 border-white flex items-center justify-center text-2xl shadow-lg">
                    👩🏽
                  </div>
                </div>

                <button
                  ref={signButtonRef}
                  className="bg-gray-900 text-white px-12 py-5 rounded-2xl font-semibold text-xl hover:bg-gray-800 transition-all shadow-lg"
                >
                  Sign
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Final Signature View */}
        {currentView === 'final-signature' && (
          <div className="bg-white rounded-3xl shadow-lg p-16">
            <div className="flex items-center gap-4 mb-16 pb-8 border-b border-gray-200">
              <FileText className="w-10 h-10 text-gray-700" />
              <h1 className="text-5xl font-bold text-gray-900">Signature</h1>
            </div>

            <div className="max-w-3xl mx-auto bg-gray-50 rounded-3xl p-16 border border-gray-200">
              <h2 className="text-3xl font-bold text-gray-900 mb-12">Sedona, Inc.</h2>

              <div className="mb-10">
                <div className="text-gray-700 mb-4 text-xl">Authorized Signature:</div>
                <button
                  ref={finalSignRef}
                  className="bg-purple-500 text-white px-10 py-5 rounded-2xl font-semibold text-xl flex items-center gap-3 hover:bg-purple-600 transition-colors shadow-md"
                >
                  <FileText className="w-6 h-6" />
                  Sign
                </button>
              </div>

              <div>
                <div className="text-gray-700 mb-4 text-xl">Date:</div>
                <button className="bg-purple-200 text-gray-900 px-8 py-4 rounded-2xl font-semibold text-lg flex items-center gap-3">
                  <Calendar className="w-6 h-6" />
                  Date
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Animated Cursor */}
      {showCursor && (
        <div
          className="fixed pointer-events-none z-50 transition-all duration-[2500ms] ease-in-out"
          style={{
            left: `${cursorPosition.x}px`,
            top: `${cursorPosition.y}px`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          <svg
            width="36"
            height="36"
            viewBox="0 0 24 24"
            fill="black"
            className={`transition-transform duration-100 ${isClicking ? 'scale-90' : 'scale-100'}`}
          >
            <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
          </svg>
          {isClicking && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="w-20 h-20 bg-blue-400 rounded-full opacity-40 animate-ping"></div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ContractAnimation;