/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { Send, X, Edit2 } from "lucide-react";
import { MailType } from "@/types/legal-notice";
import { LoadingOverlay } from "@/components/loaders/overlayloader";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (mailText: string) => void; // Modified to pass mailText
  isSending: boolean;
  mailText: string;
  mailType: MailType;
}

const PreviewModal: React.FC<PreviewModalProps> = ({
  isOpen,
  onClose,
  onSend,
  isSending,
  mailText,
  mailType,
}) => {
  const [editableMailText, setEditableMailText] = useState(mailText);
  const [isEditing, setIsEditing] = useState(false);

  // Update local state when mailText prop changes
  useEffect(() => {
    setEditableMailText(mailText);
  }, [mailText]);

  if (!isOpen) return null;

  const handleSend = () => {
    onSend(editableMailText); // Pass the edited mail text
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-center justify-center backdrop-blur-[1px]">
      <div className="bg-white rounded-lg max-w-3xl w-full shadow-xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Preview Legal Notice
            </h2>
            <p className="text-xs font-medium text-blue-600 mt-1">
              Step 3 · Review & Send
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Delivery Method: <span className="font-medium">{mailType}</span>
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-gray-600"
            disabled={isSending}
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-gray-600">
              {isEditing ? "Edit the notice text below" : "Review the notice before sending"}
            </p>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="flex items-center gap-2 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              disabled={isSending}
            >
              <Edit2 size={14} />
              {isEditing ? "Done Editing" : "Edit Text"}
            </button>
          </div>

          {isEditing ? (
            <textarea
              value={editableMailText}
              onChange={(e) => setEditableMailText(e.target.value)}
              className="w-full h-96 p-4 border border-gray-300 rounded-lg text-sm text-gray-800 font-sans leading-relaxed focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              placeholder="Enter notice text..."
            />
          ) : (
            <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-sans leading-relaxed">
                {editableMailText || "No preview text available."}
              </pre>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
            disabled={isSending}
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
            disabled={isSending || !editableMailText.trim()}
          >
            <Send size={16} />
            {isSending ? <LoadingOverlay visible /> : "Send Notice"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PreviewModal;
