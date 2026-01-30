// components/loaders/AmendmentTableSkeleton.tsx
import React from 'react';
import { Skeleton } from './sekeletonLoador';

export function AmendmentTableSkeleton() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <tr key={index} className="border-b border-gray-200">
          <td className="px-6 py-4">
            <Skeleton className="h-4 w-32" />
          </td>
          <td className="px-6 py-4">
            <Skeleton className="h-4 w-48" />
          </td>
          <td className="px-6 py-4">
            <Skeleton className="h-6 w-24 rounded-full" />
          </td>
          <td className="px-6 py-4">
            <Skeleton className="h-4 w-24" />
          </td>
          <td className="px-6 py-4">
            <Skeleton className="h-8 w-8 rounded-md" />
          </td>
        </tr>
      ))}
    </>
  );
}