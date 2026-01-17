/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from "react";
import { ChevronDown, Check, X } from "lucide-react";

import { MailType } from "@/types/legal-notice";
import { getLoggedInUserAsync } from "@/services/dashboard/asyncThunk";
import { useAppDispatch } from "@/hooks/hooks";
// import { selectParty } from "@/redux/slices/partySlice";
// import { PartySlice } from "@/components/dashboard/loi/steps/Dropdpwn";
import { fetchLandlordsAsync, fetchTenantsAsync } from "@/services/auth/partyAsyncThunk";
// import { RootState } from "@/redux/store";

interface MailTypeSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (selectedType: MailType, selectedEmail?: string) => void;
  initialMailType: MailType;
}

const MailTypeSelectorModal: React.FC<MailTypeSelectorModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  initialMailType,
}) => {
  const dispatch = useAppDispatch();
  const [selectedType, setSelectedType] = useState<MailType>(initialMailType);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedEmail, setSelectedEmail] = useState<string>("");
  // const [searchTerm, setSearchTerm] = useState("");
  console.log(setSelectedEmail)
  // const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
  // const { landlords, tenants } = useAppSelector(selectParty) as PartySlice;

  useEffect(() => {
    dispatch(fetchLandlordsAsync());
    dispatch(fetchTenantsAsync());
    dispatch(getLoggedInUserAsync());
  }, [dispatch]);

  useEffect(() => {
    if (initialMailType) {
      setSelectedType(initialMailType);
    }
  }, [initialMailType]);

  // const availableEmails = React.useMemo(() => {
  //   if (!loggedInUser) return [];

  //   if (loggedInUser.role === "landlord") {      return tenants
  //       .filter(tenant => tenant.email)
  //       .map(tenant => ({
  //         name: tenant.name || tenant.fullName || "Unknown Tenant",
  //         email: tenant.email as string,
  //         id: (tenant.id || tenant._id) as string
  //       }));
  //   }

  //   if (loggedInUser.role === "tenant") {
  //     return landlords
  //       .filter(landlord => landlord.email)
  //       .map(landlord => ({
  //         name: landlord.name || landlord.fullName || "Unknown Landlord",
  //         email: landlord.email as string,
  //         id: (landlord.id || landlord._id) as string
  //       }));
  //   }

  //   return [];
  // }, [loggedInUser, landlords, tenants]);

  // Early return after all hooks
  if (!isOpen) return null;

  const mailTypes: MailType[] = [
    "Email",
    "Certified Mail",
    "Return Receipt Request",
    "Other",
  ];

  const handleSubmit = () => {
    onSubmit(selectedType, selectedEmail);
  };

  // // Get initials for avatar
  // const getInitials = (name: string) => {
  //   return name
  //     .split(' ')
  //     .map(word => word[0])
  //     .join('')
  //     .toUpperCase()
  //     .slice(0, 2);
  // };

  // // Generate avatar color based on name
  // const getAvatarColor = (name: string) => {
  //   const colors = [
  //     'bg-blue-100 text-blue-600',
  //     'bg-green-100 text-green-600',
  //     'bg-purple-100 text-purple-600',
  //     'bg-orange-100 text-orange-600',
  //     'bg-pink-100 text-pink-600',
  //   ];
  //   const index = name.charCodeAt(0) % colors.length;
  //   return colors[index];
  // };

  return (
    <div className="fixed inset-0 z-40 bg-black/20 flex items-center justify-center backdrop-blur-[1px] px-4">
      <div className="bg-white rounded-xl w-full max-w-md sm:max-w-lg shadow-2xl h-[60vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between p-5 sm:p-6">
          <div className="flex-1 pr-3">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
              Send via Email
            </h2>
            <p className="text-sm text-gray-500 mt-1.5 leading-relaxed">
              Select Email. E-Mail provides tracking and proof of delivery; upload the receipt when available.
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 flex-shrink-0 -mt-1"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 sm:px-6 py-10 sm:py-10 space-y-5 sm:space-y-2 overflow-y-auto flex-1">
          {/* Email Type Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-900 mb-1">
              Email Type
            </label>
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowDropdown(!showDropdown)}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-left flex items-center justify-between hover:border-gray-400 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-colors bg-white"
              >
                <span className="text-sm text-gray-900 truncate">
                  {selectedType === "Email" ? "Email" : selectedType}
                </span>
                <ChevronDown className="text-gray-400 flex-shrink-0 ml-2" size={18} />
              </button>

              {showDropdown && (
                <div className="absolute z-30 w-full mt-1.5 bg-white border border-gray-200 rounded-lg shadow-xl">
                  <div className="py-1.5 max-h-64 overflow-y-auto">
                    {mailTypes.map((type) => (
                      <button
                        key={type}
                        type="button"
                        onClick={() => {
                          setSelectedType(type);
                          setShowDropdown(false);
                        }}
                        className="w-full px-4 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between transition-colors"
                      >
                        <span className="truncate">{type}</span>
                        {selectedType === type && (
                          <Check size={18} className="text-blue-600 flex-shrink-0 ml-2" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Search and Email List - Currently commented out */}
          {/* Uncomment this section if you want to enable email selection */}
          {/* <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-900 mb-2">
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

            <div className="border border-gray-200 rounded-lg divide-y divide-gray-200 max-h-48 sm:max-h-60 overflow-y-auto">
              {loadingLandlords ? (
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
                    onClick={() => setSelectedEmail(item.email || '')}
                    className={`w-full p-3 flex items-center gap-3 hover:bg-gray-50 transition-colors ${
                      selectedEmail === item.email ? 'bg-blue-50' : ''
                    }`}
                  >
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-xs sm:text-sm font-medium flex-shrink-0 ${getAvatarColor(item.name)}`}>
                      {getInitials(item.name)}
                    </div>
                    <div className="flex-1 text-left min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {item.email}
                      </div>
                    </div>
                    {selectedEmail === item.email && (
                      <Check size={18} className="text-blue-600 flex-shrink-0" />
                    )}
                  </button>
                ))
              )}
            </div>
          </div> */}
        </div>

        {/* Footer */}
        <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 sm:gap-3 px-5 sm:px-6 py-4 sm:py-5 border-t border-gray-100 bg-white">
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors border border-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 active:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors shadow-sm"
          >
            Generate
          </button>
        </div>
      </div>
    </div>
  );
};

export default MailTypeSelectorModal;