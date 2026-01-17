import React, { useEffect } from "react";
import { LoggedInUser } from "@/services/dashboard/asyncThunk";

interface RoleSelectionProps {
  loggedInUser: LoggedInUser | null;
  userRoleMeta: string;
  onRoleSelect: (role: "assignor" | "assignee") => void;
}

export const RoleSelection: React.FC<RoleSelectionProps> = ({
  loggedInUser,
  userRoleMeta,
  onRoleSelect,
}) => {
  useEffect(() => {
    if (!loggedInUser) return;

    // If nothing selected yet, auto-select default
    if (!userRoleMeta) {
      onRoleSelect("assignor"); // default selection
    }
  }, [loggedInUser, userRoleMeta, onRoleSelect]);

  if (!loggedInUser) return null;

  return (
    <section className="bg-blue-50 border border-blue-200 rounded-lg p-4">
      <div className="space-y-3">
        {loggedInUser.role === "tenant" && (
          <div className="space-y-2">
            <label className="block text-[13px] font-medium text-gray-700">
              Select Role: <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="userRole"
                  value="assignor"
                  checked={userRoleMeta === "assignor"}
                  onChange={() => onRoleSelect("assignor")}
                  className="h-4 w-4"
                />
                <span className="text-[14px]">Existing Tenant (Assignor)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="userRole"
                  value="assignee"
                  checked={userRoleMeta === "assignee"}
                  onChange={() => onRoleSelect("assignee")}
                  className="h-4 w-4"
                />
                <span className="text-[14px]">New Tenant (Assignee)</span>
              </label>
            </div>
          </div>
        )}

        {loggedInUser.role === "landlord" && (
          <div className="space-y-2">
            <label className="block text-[13px] font-medium text-gray-700">
              Select your role: <span className="text-red-500">*</span>
            </label>
            <div className="flex gap-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="userRole"
                  value="assignor"
                  checked={userRoleMeta === "assignor"}
                  onChange={() => onRoleSelect("assignor")}
                  className="h-4 w-4"
                />
                <span className="text-[14px]">Existing Landlord (Assignor)</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="userRole"
                  value="assignee"
                  checked={userRoleMeta === "assignee"}
                  onChange={() => onRoleSelect("assignee")}
                  className="h-4 w-4"
                />
                <span className="text-[14px]">New Landlord (Assignee)</span>
              </label>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
