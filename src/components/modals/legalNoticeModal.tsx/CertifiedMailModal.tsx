/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { ChevronDown, X, Mail } from "lucide-react";

interface CertifiedMailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: (email: string) => void; // Updated to accept email parameter
  mailData: any;
}

const CertifiedMailModal: React.FC<CertifiedMailModalProps> = ({
  isOpen,
  onClose,
  onContinue,
  mailData,
}) => {
  const [type, setType] = useState("Individual");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");

  // Initialize with mailData when component mounts or mailData changes
  useEffect(() => {
    if (mailData) {
      setName(mailData.name_tenant || "");
      setAddress(mailData.premises_address || "");
      setEmail(mailData.tenant_email || "");
    }
  }, [mailData]);

  if (!isOpen) return null;

  const handleContinue = () => {
    onContinue(email); // Pass the email when continuing
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-center justify-center backdrop-blur-[1px]">
      <div className="bg-white rounded-lg max-w-md w-full shadow-xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Configure Certified Mail
            </h2>
            <p className="text-xs font-medium text-blue-600 mt-1">
              Step 2 · Mailing Details
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Certified Mail provides tracking and proof of delivery; upload the receipt when available.
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Type
            </label>
            <div className="relative">
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none"
              >
                <option value="Individual">Individual</option>
                <option value="Entity">Entity</option>
              </select>
              <ChevronDown className="absolute right-3 top-3 text-gray-400 pointer-events-none" size={16} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Recipient Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Mailing Address
            </label>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Street Address, City, State, ZIP"
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Email Address (Optional)
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="recipient@example.com"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <p className="text-xs text-gray-500 mt-1">
              For tracking notifications
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 p-6 border-t border-gray-200 bg-gray-50 rounded-b-lg">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg"
          >
            Cancel
          </button>
          <button
            onClick={handleContinue}
            disabled={!name || !address}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue to Preview
          </button>
        </div>
      </div>
    </div>
  );
};

export default CertifiedMailModal;