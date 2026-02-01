/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { Search,X, Check } from "lucide-react";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import { useAppDispatch, useAppSelector } from "@/hooks/hooks";
import { selectParty } from "@/redux/slices/partySlice";
import { PartySlice } from "@/components/dashboard/loi/steps/Dropdpwn";
import { fetchLandlordsAsync, fetchTenantsAsync } from "@/services/auth/partyAsyncThunk";
import { RootState } from "@/redux/store";
import { LoggedInUser } from "@/types/user";

interface SendEmailModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: (selectedEmail: string) => void; // Modified to pass email
  mailData: any;
}

const SendEmailModal: React.FC<SendEmailModalProps> = ({
  isOpen,
  onClose,
  onContinue,
  mailData,
}) => {
  const dispatch = useAppDispatch();
  const [email, setEmail] = useState(mailData?.tenant_email || "");
  const [searchTerm, setSearchTerm] = useState("");

  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
  const { landlords, tenants, loadingLandlords, loadingTenants } = useAppSelector(selectParty) as PartySlice;

  // Load data on mount
  useEffect(() => {
    dispatch(fetchLandlordsAsync());
    dispatch(fetchTenantsAsync());
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  // Update email when mailData changes
  useEffect(() => {
    if (mailData?.tenant_email) {
      setEmail(mailData.tenant_email);
    }
  }, [mailData]);

  // Determine which emails to show based on logged-in user role
  const availableEmails = React.useMemo(() => {
    if (!loggedInUser) return [];

    // If logged-in user is landlord, show tenant emails
    if (loggedInUser.role === "landlord") {
      return tenants
        .filter(tenant => tenant.email)
        .map(tenant => ({
          name: tenant.name || tenant.fullName || "Unknown Tenant",
          email: tenant.email as string,
          id: (tenant.id || tenant._id) as string
        }));
    }
    
    // If logged-in user is tenant, show landlord emails
    if (loggedInUser.role === "tenant") {
      return landlords
        .filter(landlord => landlord.email)
        .map(landlord => ({
          name: landlord.name || landlord.fullName || "Unknown Landlord",
          email: landlord.email as string,
          id: (landlord.id || landlord._id) as string
        }));
    }

    return [];
  }, [loggedInUser, landlords, tenants]);

  // Filter emails based on search term
  const filteredEmails = availableEmails.filter(item => 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Early return after all hooks
  if (!isOpen) return null;

  // Get initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  // Generate avatar color based on name
  const getAvatarColor = (name: string) => {
    const colors = [
      'bg-blue-100 text-blue-600',
      'bg-green-100 text-green-600',
      'bg-purple-100 text-purple-600',
      'bg-orange-100 text-orange-600',
      'bg-pink-100 text-pink-600',
    ];
    const index = name.charCodeAt(0) % colors.length;
    return colors[index];
  };

  const isLoading = loadingLandlords || loadingTenants;

  const handleContinue = () => {
    onContinue(email); // Pass the selected email
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-center justify-center backdrop-blur-[1px]">
      <div className="bg-white rounded-lg max-w-md w-full shadow-xl max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Configure Email Delivery
            </h2>
            <p className="text-xs font-medium text-blue-600 mt-1">
              Step 2 · Email Settings
            </p>
            <p className="text-sm text-gray-500 mt-1">
              Confirm email details before previewing the notice.
            </p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Recipient Email Input */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              Recipient Email
            </label>
            <div className="relative">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="recipient@example.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Search Input */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-2">
              {loggedInUser?.role === "landlord" ? "Select Tenant" : "Select Landlord"}
            </label>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                placeholder={loggedInUser?.role === "landlord" ? "Search tenants..." : "Search landlords..."}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            {/* Email List */}
            <div className="border border-gray-200 rounded-lg divide-y divide-gray-200 max-h-60 overflow-y-auto">
              {isLoading ? (
                <div className="p-4 text-center text-sm text-gray-500">
                  Loading...
                </div>
              ) : filteredEmails.length === 0 ? (
                <div className="p-4 text-center text-sm text-gray-500">
                  No {loggedInUser?.role === "landlord" ? "tenants" : "landlords"} found
                </div>
              ) : (
                filteredEmails.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setEmail(item.email)}
                    className={`w-full p-3 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      email === item.email ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium ${getAvatarColor(item.name)}`}>
                      {getInitials(item.name)}
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm font-medium text-gray-900">
                        {item.name}
                      </div>
                      <div className="text-xs text-gray-500">
                        {item.email}
                      </div>
                    </div>
                    {email === item.email && (
                      <Check size={18} className="text-blue-600" />
                    )}
                  </button>
                ))
              )}
            </div>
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
            disabled={!email}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            Continue to Preview
          </button>
        </div>
      </div>
    </div>
  );
};

export default SendEmailModal;
