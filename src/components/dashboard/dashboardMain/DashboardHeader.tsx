// components/dashboard/DashboardHeader-Simple.tsx
// A cleaner, more minimal version

import React, { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/hooks/hooks';
import { getLoggedInUserAsync } from '@/services/dashboard/asyncThunk';
import type { RootState } from '@/redux/store';
import { User, CheckCircle, TrendingUp, DollarSign } from 'lucide-react';
import { LoggedInUser } from '@/types/user';

export const DashboardHeader: React.FC = () => {
  const dispatch = useAppDispatch();
  const loggedInUser = useAppSelector((s: RootState) => s.dashboard.loggedInUser) as LoggedInUser | null;
  const isLoading = useAppSelector((s: RootState) => s.dashboard.isLoading);

  useEffect(() => {
    if (!loggedInUser) {
      dispatch(getLoggedInUserAsync());
    }
  }, [dispatch, loggedInUser]);

  const getInitials = (name?: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const activePlansCount = loggedInUser?.purchased_plans?.filter(p => p.status === 'active').length || 0;
  const totalSpent = loggedInUser?.purchased_plans?.reduce((sum, p) => sum + (p.total_spent || 0), 0) || 0;

  if (isLoading) {
    return (
      <header className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 sm:p-8">
        <div className="h-20 bg-gray-100 rounded-lg animate-pulse" />
      </header>
    );
  }

  return (
    <header className="bg-white rounded-xl border border-gray-200 shadow-sm">
      <div className="p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          {/* Left Section */}
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white font-bold text-xl shadow-lg">
              {getInitials(loggedInUser?.fullName)}
            </div>
            
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                Welcome back, {loggedInUser?.fullName?.split(' ')[0] || 'User'}!
              </h1>
              <p className="text-base text-gray-600">
                Here is what is happening with your leases and LOIs today.
              </p>
              <div className="flex items-center gap-2 mt-2">
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                  <User className="h-3 w-3 mr-1" />
                  {loggedInUser?.role}
                </span>
                {loggedInUser?.verified_email && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Verified
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right Section - Stats */}
          <div className="flex gap-4">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 min-w-[120px] border border-blue-200">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="h-4 w-4 text-blue-600" />
                <span className="text-xs font-medium text-blue-700">Active Plans</span>
              </div>
              <p className="text-2xl font-bold text-blue-900">{activePlansCount}</p>
            </div>

            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 min-w-[120px] border border-green-200">
              <div className="flex items-center gap-2 mb-1">
                <DollarSign className="h-4 w-4 text-green-600" />
                <span className="text-xs font-medium text-green-700">Total Spent</span>
              </div>
              <p className="text-2xl font-bold text-green-900">
                ${totalSpent.toLocaleString('en-US', { minimumFractionDigits: 0 })}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};