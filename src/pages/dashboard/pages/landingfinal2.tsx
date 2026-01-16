import React, { useState, useEffect } from 'react';
import { FileText, Sparkles, Send } from 'lucide-react';

type AnimationStage = 'automation' | 'insights' | 'assistant';

const ContractAutomationUI: React.FC = () => {
  const [stage, setStage] = useState<AnimationStage>('automation');
  const [progress, setProgress] = useState(0);
  const [showDragDrop, setShowDragDrop] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showStackedDocs, setShowStackedDocs] = useState(false);
  const [showRedFiles, setShowRedFiles] = useState(false);
  const [showCursor, setShowCursor] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [showTableLoading, setShowTableLoading] = useState(false);
  const [showDocument, setShowDocument] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [dragDropComplete, setDragDropComplete] = useState(false);
  
  const assistantText = "Draft, review, negotiate, and research with Jurist, an AI assistant that uses agents specifically designed for legal work.";
  const words = assistantText.split(' ');

  // Reset progress when stage changes
  useEffect(() => {
    setProgress(0);
    setShowDragDrop(false);
    setShowUploadModal(false);
    setShowStackedDocs(false);
    setShowRedFiles(false);
    setShowCursor(false);
    setShowTable(false);
    setShowTableLoading(false);
    setShowDocument(false);
    setTypedText('');
    setDragDropComplete(false);
  }, [stage]);

  // Progress bar animation - slower for better timing
  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          return 100;
        }
        return prev + 0.6;
      });
    }, 50);

    return () => clearInterval(timer);
  }, [stage]);

  // Automation stage animations with proper timing and fade transitions
  useEffect(() => {
    if (stage === 'automation') {
      // 1. Show upload modal (at start)
      if (progress >= 2 && !showUploadModal) {
        setShowUploadModal(true);
      }
      
      // 2. Show drag and drop animation ONCE (0-3 seconds)
      if (progress >= 5 && !showDragDrop && !dragDropComplete) {
        setShowDragDrop(true);
      }
      
      // 3. Hide drag drop after animation completes and show stacked documents
      if (progress >= 21 && !showStackedDocs && !dragDropComplete) {
        setShowDragDrop(false);
        setShowStackedDocs(true);
        setDragDropComplete(true); // Mark as complete so it never shows again
      }
      
      // 4. Fade out stacked docs and show red files (at 5 seconds)
      if (progress >= 30 && !showRedFiles) {
        setShowStackedDocs(false);
        setShowRedFiles(true);
      }
      
      // 5. Show cursor on Import button (at 8 seconds)
      if (progress >= 48 && !showCursor) {
        setShowCursor(true);
      }
      
      // 6. Show table with skeleton loading (at 9.5 seconds)
      if (progress >= 57 && !showTableLoading && !showTable) {
        setShowTableLoading(true);
        // After 2 seconds of loading, show actual data
        setTimeout(() => {
          setShowTableLoading(false);
          setShowTable(true);
        }, 2000);
      }
      
      // Complete and move to next stage
      if (progress >= 100) {
        setTimeout(() => setStage('insights'), 1000);
      }
    }
  }, [progress, stage, showDragDrop, showUploadModal, showStackedDocs, showRedFiles, showCursor, showTable, showTableLoading, dragDropComplete]);

  // Insights stage animations
  useEffect(() => {
    if (stage === 'insights') {
      if (progress >= 30 && !showDocument) {
        setShowDocument(true);
      }
      if (progress >= 100) {
        setTimeout(() => setStage('assistant'), 1000);
      }
    }
  }, [progress, stage, showDocument]);

  // Assistant stage - typing animation
  useEffect(() => {
    if (stage === 'assistant' && progress >= 20) {
      const wordIndex = Math.floor(((progress - 20) / 80) * words.length);
      const wordsToShow = words.slice(0, Math.min(wordIndex + 1, words.length));
      setTypedText(wordsToShow.join(' '));
    }
  }, [progress, stage]);

  // Skeleton loader component
  const SkeletonRow = ({ delay = 0 }: { delay?: number }) => (
    <tr className="border-b border-gray-100 animate-pulse" style={{ animationDelay: `${delay}s` }}>
      <td className="py-4 pr-4">
        <div className="w-4 h-4 bg-gray-200 rounded"></div>
      </td>
      <td className="py-4">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-200 rounded-full"></div>
          <div className="h-4 bg-gray-200 rounded w-48"></div>
        </div>
      </td>
      <td className="py-4">
        <div className="h-4 bg-gray-200 rounded w-20"></div>
      </td>
      <td className="py-4">
        <div className="h-6 bg-gray-200 rounded-full w-32"></div>
      </td>
      <td className="py-4">
        <div className="h-6 bg-gray-200 rounded-full w-32"></div>
      </td>
    </tr>
  );

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-5xl font-bold text-gray-900 mb-16">
          AI designed for contracts and <span className="italic font-serif">built for impact</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left Side - Navigation */}
          <div className="space-y-8">
            {/* Automation */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-2xl font-semibold text-gray-900">Automation</h2>
              </div>
              <div className="h-1 bg-gray-200 rounded-full mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    stage === 'automation' ? 'bg-teal-600' : 'bg-gray-400'
                  }`}
                  style={{ width: stage === 'automation' ? `${progress}%` : '100%' }}
                />
              </div>
              {stage === 'automation' && (
                <>
                  <div className="text-sm text-gray-600 mb-4">
                    AI runs behind the scenes for every contract workflow, making each step smarter and faster.
                  </div>
                  <button className="mt-4 px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 flex items-center gap-2 text-sm font-medium">
                    LEARN MORE <span>→</span>
                  </button>
                </>
              )}
            </div>

            {/* Insights */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-2xl font-semibold text-gray-900">Insights</h2>
              </div>
              <div className="h-1 bg-gray-200 rounded-full mb-4">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    stage === 'insights' ? 'bg-teal-600' : stage === 'assistant' ? 'bg-gray-400' : 'bg-gray-200'
                  }`}
                  style={{ width: stage === 'insights' ? `${progress}%` : stage === 'assistant' ? '100%' : '0%' }}
                />
              </div>
              {stage === 'insights' && (
                <div className="text-sm text-gray-600 mb-4">
                  AI analyzes contract data to surface business critical insights that drive growth across the org.
                </div>
              )}
            </div>

            {/* AI Assistant */}
            <div>
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-2xl font-semibold text-gray-900">AI Assistant</h2>
              </div>
              <div className="h-1 bg-gray-200 rounded-full mb-4">
                <div
                  className={`h-full bg-teal-600 rounded-full transition-all duration-300`}
                  style={{ width: stage === 'assistant' ? `${progress}%` : '0%' }}
                />
              </div>
              {stage === 'assistant' && (
                <div className="text-sm text-gray-600 mb-4">
                  {typedText}
                </div>
              )}
            </div>
          </div>

          {/* Right Side - Animation Display */}
          <div className="bg-gradient-to-br from-purple-600 to-purple-800 rounded-3xl p-8 min-h-[600px] flex items-center justify-center relative overflow-hidden">
            {/* Automation Stage */}
            {stage === 'automation' && !showTable && !showTableLoading && (
              <div className="w-full relative h-full flex items-center justify-center">
                {/* Drag and Drop Animation - Only shows ONCE */}
                {showDragDrop && (
                  <div className="absolute inset-0 pointer-events-none z-50">
                    <div className="animate-dragDrop absolute" style={{ bottom: '40%', left: '10%' }}>
                      <div className="relative flex items-center justify-center">
                        <svg width="50" height="50" viewBox="0 0 24 24" fill="none" className="text-white absolute -top-12 -left-12 z-30">
                          <path d="M8 4L16 12L11 13L13 20L8 4Z" fill="currentColor" stroke="currentColor" strokeWidth="1.5"/>
                        </svg>
                        <div className="w-28 h-32 bg-red-500 rounded-xl shadow-2xl flex items-center justify-center">
                          <FileText className="w-14 h-14 text-white" />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Upload Records Modal */}
                {showUploadModal && (
                  <div className="bg-white rounded-lg p-6 shadow-2xl animate-fadeIn relative w-full max-w-xl">
                    <h3 className="text-lg font-semibold mb-4">Upload records</h3>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-green-600" />
                      <span className="text-sm text-green-800">You are using Smart Import to find suggested metadata in your</span>
                    </div>
                    
                    <div className="flex flex-col items-center justify-center py-12 relative min-h-[220px]">
                      {/* Stacked White Documents */}
                      {showStackedDocs && (
                        <div className="absolute inset-0 flex items-center justify-end pr-8 animate-fadeIn">
                          <div className="relative w-40 h-48">
                            {[...Array(4)].map((_, i) => (
                              <div
                                key={i}
                                className="absolute bg-white rounded-lg shadow-xl border border-gray-200 flex items-center justify-center"
                                style={{
                                  width: '120px',
                                  height: '140px',
                                  left: `${i * 12}px`,
                                  top: `${i * 8}px`,
                                  zIndex: 4 - i,
                                  transform: `rotate(${i * 2}deg)`
                                }}
                              >
                                <div className="text-gray-400 space-y-1 p-4">
                                  <div className="h-2 bg-gray-300 rounded w-full"></div>
                                  <div className="h-2 bg-gray-300 rounded w-3/4"></div>
                                  <div className="h-2 bg-gray-300 rounded w-full"></div>
                                  <div className="h-2 bg-gray-300 rounded w-2/3"></div>
                                </div>
                              </div>
                            ))}
                            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="text-gray-900 absolute -bottom-4 right-8 z-20">
                              <path d="M8 4L16 12L11 13L13 20L8 4Z" fill="currentColor" stroke="currentColor" strokeWidth="1"/>
                            </svg>
                          </div>
                        </div>
                      )}

                      {/* 5 Red PDF Files */}
                      {showRedFiles && (
                        <div className="animate-fadeIn">
                          <div className="text-center text-sm text-gray-600 mb-4">5 files selected</div>
                          <div className="flex gap-3 justify-center">
                            {[...Array(5)].map((_, i) => (
                              <div key={i} className="relative animate-slideUp" style={{ animationDelay: `${i * 0.15}s` }}>
                                <div className="w-16 h-20 bg-red-500 rounded-lg flex items-center justify-center shadow-lg">
                                  <FileText className="w-8 h-8 text-white" />
                                </div>
                                <div className="absolute -top-2 -right-2 bg-gray-900 rounded-full w-5 h-5 flex items-center justify-center cursor-pointer">
                                  <span className="text-white text-xs">×</span>
                                </div>
                                <div className="mt-2 h-1 w-full bg-gray-200 rounded"></div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex justify-end gap-3 relative">
                      <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancel</button>
                      <button className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Clear files</button>
                      <button className="px-6 py-2 bg-teal-700 text-white rounded hover:bg-teal-800 relative">
                        Import
                        {showCursor && (
                          <div className="absolute -bottom-6 -right-6 animate-cursorClick z-10">
                            <svg width="35" height="35" viewBox="0 0 24 24" fill="none" className="text-gray-900">
                              <path d="M8 4L16 12L11 13L13 20L8 4Z" fill="currentColor" stroke="currentColor" strokeWidth="1"/>
                            </svg>
                          </div>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Table View with Skeleton Loading */}
            {stage === 'automation' && (showTableLoading || showTable) && (
              <div className="w-full bg-white rounded-lg shadow-2xl p-6 animate-tableAppear max-h-[90vh] overflow-auto">
                <div className="mb-6">
                  <h3 className="text-2xl font-bold mb-4">Imports</h3>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="relative flex-1 max-w-xs">
                      <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                      <input 
                        type="text" 
                        placeholder="Search records" 
                        className="border rounded-lg px-10 py-2 w-full text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-xs flex-wrap">
                    <span className="text-gray-600">Imported 1 min ago</span>
                    <button className="px-3 py-1.5 bg-gray-900 text-white rounded hover:bg-gray-800">
                      Convert to view
                    </button>
                    <button className="px-3 py-1.5 border border-gray-300 rounded text-gray-700 hover:bg-gray-50">
                      Remove import
                    </button>
                    <button className="px-3 py-1.5 border border-gray-300 rounded text-gray-700 hover:bg-gray-50">
                      Delete duplicates in imports
                    </button>
                    <button className="px-3 py-1.5 border border-gray-300 rounded text-gray-700 hover:bg-gray-50 flex items-center gap-1">
                      <span>⬇</span> Update with Metadata
                    </button>
                  </div>
                </div>
                
                {showTable && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4 flex items-center gap-2 animate-fadeIn">
                    <Sparkles className="w-4 h-4 text-green-600 flex-shrink-0" />
                    <span className="text-sm text-green-800">We found AI-powered insights for your imported contracts.</span>
                  </div>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200 text-left">
                        <th className="pb-3 pr-4">
                          <input type="checkbox" className="rounded" />
                        </th>
                        <th className="pb-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">RECORD NAME</th>
                        <th className="pb-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">RECORD TYPE</th>
                        <th className="pb-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">COUNTERPARTY NAME</th>
                        <th className="pb-3 text-xs font-semibold text-gray-600 uppercase tracking-wide">ENTITY</th>
                      </tr>
                    </thead>
                    <tbody>
                      {showTableLoading ? (
                        // Skeleton Loaders
                        <>
                          <SkeletonRow delay={0} />
                          <SkeletonRow delay={0.1} />
                          <SkeletonRow delay={0.2} />
                          <SkeletonRow delay={0.3} />
                        </>
                      ) : (
                        // Actual Data
                        [
                          { name: 'SaaS Software Agreement...', company: 'Nimbus Enterprises' },
                          { name: 'Software Agreement...', company: 'Apex Innovations Group' },
                          { name: 'Software Agreement...', company: 'Luminary Labs, INC.' },
                          { name: 'Software Agreement...', company: 'PeachPerfect' }
                        ].map((item, i) => (
                          <tr 
                            key={i} 
                            className="border-b border-gray-100 hover:bg-gray-50 transition-colors animate-tableRow" 
                            style={{ animationDelay: `${i * 0.15}s` }}
                          >
                            <td className="py-4 pr-4">
                              <input type="checkbox" className="rounded" />
                            </td>
                            <td className="py-4">
                              <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-gray-400 rounded-full flex-shrink-0"></div>
                                <span className="text-sm text-gray-900">{item.name}</span>
                              </div>
                            </td>
                            <td className="py-4 text-sm text-gray-600">Imported</td>
                            <td className="py-4">
                              <div className="flex items-center gap-1.5">
                                <span className="bg-teal-500 text-white text-xs px-2 py-0.5 rounded flex items-center gap-1">
                                  <span className="text-lg">+</span> {item.company}
                                </span>
                              </div>
                            </td>
                            <td className="py-4">
                              <div className="flex items-center gap-1.5">
                                <span className="bg-teal-500 text-white text-xs px-2 py-0.5 rounded flex items-center gap-1">
                                  <span className="text-lg">+</span> {item.company}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Insights Stage */}
            {stage === 'insights' && showDocument && (
              <div className="w-full max-w-md animate-fadeIn">
                <div className="bg-gradient-to-b from-pink-100 to-pink-50 rounded-lg p-8 shadow-2xl relative">
                  <div className="absolute -left-6 top-8 bg-orange-500 rounded-full p-3 animate-pulse">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div className="space-y-3">
                    <div className="h-4 bg-pink-200 rounded w-3/4 animate-shimmer"></div>
                    <div className="h-3 bg-pink-200 rounded w-full"></div>
                    <div className="h-3 bg-pink-200 rounded w-5/6"></div>
                    <div className="h-3 bg-pink-200 rounded w-1/2"></div>
                    <div className="h-3 bg-pink-300 rounded w-full"></div>
                    <div className="h-3 bg-pink-200 rounded w-4/5"></div>
                    <div className="h-3 bg-pink-200 rounded w-2/3"></div>
                    <div className="h-4 bg-pink-300 rounded w-full mt-6"></div>
                    <div className="h-3 bg-pink-200 rounded w-full"></div>
                    <div className="h-3 bg-pink-200 rounded w-5/6"></div>
                    <div className="h-3 bg-pink-200 rounded w-3/4"></div>
                    <div className="h-3 bg-pink-200 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            )}

            {/* AI Assistant Stage */}
            {stage === 'assistant' && (
              <div className="w-full max-w-md animate-fadeIn">
                <div className="bg-gradient-to-br from-teal-500 to-teal-700 rounded-2xl p-6 shadow-2xl relative">
                  <div className="bg-white rounded-xl p-6">
                    <div className="flex items-start justify-between mb-4">
                      <input 
                        type="text" 
                        value="Dra"
                        readOnly
                        className="w-full border-none outline-none text-gray-900 text-lg"
                      />
                      <button className="bg-gray-600 text-white rounded-full p-2 ml-4 flex-shrink-0 hover:bg-gray-700">
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-4 pt-4 border-t border-gray-200">
                      <button className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900 bg-gray-100 px-3 py-2 rounded-lg">
                        <FileText className="w-4 h-4" />
                        Add files
                      </button>
                      <button className="flex items-center gap-2 text-sm text-gray-700 hover:text-gray-900 bg-gray-100 px-3 py-2 rounded-lg">
                        <span className="w-4 h-4">📚</span>
                        Prompt library
                      </button>
                    </div>
                    <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-200">
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
                      </label>
                      <span className="text-sm text-gray-700">Access the web</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes fadeOut {
          from { opacity: 1; }
          to { opacity: 0; }
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes dragDrop {
          0% { 
            transform: translate(0, 0) scale(0.8);
            opacity: 0;
          }
          10% {
            opacity: 1;
          }
          30% { 
            transform: translate(150px, -120px) scale(0.85);
          }
          50% { 
            transform: translate(280px, -180px) scale(0.9);
          }
          70% {
            transform: translate(380px, -200px) scale(0.85);
          }
          90% {
            transform: translate(450px, -180px) scale(0.7);
          }
          100% { 
            transform: translate(480px, -150px) scale(0.5);
            opacity: 0;
          }
        }

        @keyframes tableAppear {
          0% { 
            opacity: 0;
            transform: scale(0.95) translateY(20px);
          }
          100% { 
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes tableRow {
          0% { 
            opacity: 0;
            transform: translateX(-20px);
          }
          100% { 
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes cursorClick {
          0%, 100% { 
            transform: scale(1);
          }
          50% {
            transform: scale(0.9);
          }
        }

        @keyframes shimmer {
          0% { opacity: 0.6; }
          50% { opacity: 1; }
          100% { opacity: 0.6; }
        }

        .animate-fadeIn {
          animation: fadeIn 0.5s ease-out forwards;
        }

        .animate-fadeOut {
          animation: fadeOut 0.5s ease-out forwards;
        }

        .animate-slideUp {
          animation: slideUp 0.6s ease-out forwards;
          opacity: 0;
        }

        .animate-dragDrop {
          animation: dragDrop 3s ease-in-out forwards;
        }

        .animate-tableAppear {
          animation: tableAppear 0.6s ease-out forwards;
        }

        .animate-tableRow {
          animation: tableRow 0.5s ease-out forwards;
          opacity: 0;
        }

        .animate-cursorClick {
          animation: cursorClick 0.4s ease-in-out infinite;
        }

        .animate-shimmer {
          animation: shimmer 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default ContractAutomationUI;