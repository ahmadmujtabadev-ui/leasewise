"use client";

import React from "react";

export const LoiListHeader: React.FC<{ onNew: () => void }> = ({ onNew }) => {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Letters of Intent</h1>
        <p className="mt-1 text-sm text-gray-500">Search, filter, and sort your LOIs.</p>
      </div>
      <button
        type="button"
        onClick={onNew}
        className="h-10 px-4 rounded-lg bg-blue-600 text-white text-sm font-medium shadow-sm hover:bg-blue-700"
      >
        + New LOI
      </button>
    </div>
  );
};
