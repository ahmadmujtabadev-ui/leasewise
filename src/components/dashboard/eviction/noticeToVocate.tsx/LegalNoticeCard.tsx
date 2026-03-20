import { LegalNoticeServed } from "@/types/home";

export default function LegalNoticeCard({
  value,
  onChange,
  onGoLegalNotice,
  error,
}: {
  value: LegalNoticeServed;
  onChange: (v: LegalNoticeServed) => void;
  onGoLegalNotice: () => void;
  error?: string | null;
}) {
  return (
    <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <div className="text-sm font-medium text-gray-900">
        Has a legal notice been served?
      </div>
      <div className="text-xs text-gray-600 mt-1">
        Select Yes to continue with eviction intake. Select No to go to Legal Notice.
      </div>

      <div className="mt-3 flex items-center gap-6">
        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={value === "yes"}
            onChange={() => onChange(value === "yes" ? "" : "yes")}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          Yes
        </label>

        <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={value === "no"}
            onChange={() => onChange(value === "no" ? "" : "no")}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          No
        </label>
      </div>

      {value === "no" && (
        <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3">
          <div className="text-sm font-medium text-amber-900">
            Serving a legal notice is usually the first legal step before proceeding to eviction.
          </div>
          <div className="text-sm text-amber-800 mt-1">
            You’ll be redirected to the Legal Notice page when you click Next.
          </div>

          <button
            type="button"
            onClick={onGoLegalNotice}
            className="mt-3 inline-flex items-center px-3 py-2 rounded-md bg-amber-600 text-white text-sm hover:bg-amber-700"
          >
            Go to Legal Notice
          </button>
        </div>
      )}

      {error ? <div className="mt-3 text-sm text-red-600">{error}</div> : null}
    </div>
  );
}

// import { LegalNoticeServed } from "@/types/home";

// export default function LegalNoticeCard({
//   value,
//   onChange,
//   onGoLegalNotice,
//   error,
// }: {
//   value: LegalNoticeServed;
//   onChange: (v: LegalNoticeServed) => void;
//   onGoLegalNotice: () => void;
//   error?: string | null;
// }) {
//   return (
//     <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
//       <div className="text-sm font-medium text-gray-900">Has a legal notice been served?</div>
//       <div className="text-xs text-gray-600 mt-1">
//         Select Yes to continue with eviction intake. Select No to go to Legal Notice.
//       </div>

//       <div className="mt-3 flex items-center gap-6">
//         <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
//           <input
//             type="checkbox"
//             checked={value === "yes"}
//             onChange={() => onChange(value === "yes" ? "" : "yes")}
//             className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
//           />
//           Yes
//         </label>

//         <label className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
//           <input
//             type="checkbox"
//             checked={value === "no"}
//             onChange={() => onChange(value === "no" ? "" : "no")}
//             className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
//           />
//           No
//         </label>
//       </div>

//       {value === "no" && (
//         <div className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3">
//           <div className="text-sm font-medium text-amber-900">
//             Serving a legal notice is usually the first legal step before proceeding to eviction.
//           </div>
//           <div className="text-sm text-amber-800 mt-1">
//             You’ll be redirected to the Legal Notice page when you click Next.
//           </div>

//           <button
//             type="button"
//             onClick={onGoLegalNotice}
//             className="mt-3 inline-flex items-center px-3 py-2 rounded-md bg-amber-600 text-white text-sm hover:bg-amber-700"
//           >
//             Go to Legal Notice
//           </button>
//         </div>
//       )}

//       {error ? <div className="mt-3 text-sm text-red-600">{error}</div> : null}
//     </div>
//   );
// }
