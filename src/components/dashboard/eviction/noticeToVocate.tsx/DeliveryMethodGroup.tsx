// import { useField } from "formik";
// import { useRef, useState } from "react";
// import { DeliveryMethod } from "@/services/evicton/endpoints";

// const METHOD_FIELD_MAP: Partial<Record<DeliveryMethod, string>> = {
//   [DeliveryMethod.CERTIFIED_MAIL]: "certified_mail_proofs",
//   [DeliveryMethod.IN_PERSON]: "in_person_delivery_proofs",
//   [DeliveryMethod.POSTING_ON_DOOR]: "posting_on_door_proofs",
// };

// const ACCEPTED = ".png,.jpg,.jpeg";
// const ACCEPTED_LABEL = "PNG, JPG or JPEG";

// // ─── sub-component ────────────────────────────────────────────────────────────

// interface ProofUploaderProps {
//   fieldName: string;
//   label: string;
// }

// /**
//  * Formik field is (File | string)[]:
//  *   string  → existing S3 URL (pre-loaded from API, sent back on submit to preserve)
//  *   File    → newly uploaded file
//  */
// function DeliveryProofUploader({ fieldName, label }: ProofUploaderProps) {
//   const [, meta, helpers] = useField<(File | string)[]>(fieldName);
//   const items: (File | string)[] = meta.value || [];
//   const inputRef = useRef<HTMLInputElement>(null);aa
//   const [dragOver, setDragOver] = useState(false);
//   const isError = meta.touched && !!meta.error;

//   const existingUrls = items.filter((i): i is string => typeof i === "string");
//   const newFiles = items.filter((i): i is File => i instanceof File);

//   const addFiles = (incoming: FileList | null) => {
//     if (!incoming) return;
//     const valid = Array.from(incoming).filter((f) =>
//       ["image/png", "image/jpeg"].includes(f.type)
//     );
//     if (!valid.length) return;
//     helpers.setValue([...items, ...valid]);
//     helpers.setTouched(true);
//     if (inputRef.current) inputRef.current.value = "";
//   };

//   const removeFile = (item: File | string) => {
//     helpers.setValue(items.filter((i) => i !== item));
//     helpers.setTouched(true);
//   };

//   const isImage = (url: string) => /\.(png|jpe?g)(\?.*)?$/i.test(url);
//   const shortName = (url: string) => url.split("/").pop()?.split("_").slice(-1)[0] || url;

//   return (
//     <div className="mt-3 pl-6 border-l-2 border-blue-100">
//       <p className="text-xs font-medium text-gray-600 mb-2">
//         {label}{" "}
//         <span className="text-gray-400 font-normal">(single or multiple · {ACCEPTED_LABEL})</span>
//       </p>

//       {/* ── existing S3 URL rows (green) ── */}
//       {existingUrls.length > 0 && (
//         <ul className="mb-2 space-y-1">
//           {existingUrls.map((url) => (
//             <li key={url}
//               className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-gray-700">
//               <div className="flex items-center gap-2 min-w-0">
//                 {isImage(url) ? (
//                   <img src={url} alt={shortName(url)}
//                     className="w-6 h-6 rounded object-cover border border-emerald-200 shrink-0"
//                     onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
//                 ) : (
//                   <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                       d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
//                   </svg>
//                 )}
//                 <span className="truncate max-w-[260px]">{shortName(url)}</span>
//                 <span className="text-emerald-600 font-medium shrink-0">✓ Uploaded</span>
//               </div>
//               <div className="flex items-center gap-2 shrink-0 ml-2">
//                 <a href={url} target="_blank" rel="noopener noreferrer"
//                   className="text-blue-500 hover:text-blue-700">View</a>
//                 <button type="button" onClick={() => removeFile(url)}
//                   className="text-red-400 hover:text-red-600" title="Remove">×</button>
//               </div>
//             </li>
//           ))}
//         </ul>
//       )}

//       {/* ── new File rows (blue) ── */}
//       {newFiles.length > 0 && (
//         <ul className="mb-2 space-y-1">
//           {newFiles.map((f, i) => (
//             <li key={`${f.name}-${i}`}
//               className="flex items-center justify-between rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs text-gray-700">
//               <div className="flex items-center gap-2 min-w-0">
//                 <svg className="w-4 h-4 text-blue-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
//                     d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
//                 </svg>
//                 <span className="truncate">{f.name}</span>
//                 <span className="text-gray-400 shrink-0">({(f.size / 1024).toFixed(0)} KB)</span>
//                 <span className="text-blue-600 font-medium shrink-0">New</span>
//               </div>
//               <button type="button" onClick={() => removeFile(f)}
//                 className="ml-2 text-red-400 hover:text-red-600 shrink-0" title="Remove">×</button>
//             </li>
//           ))}
//         </ul>
//       )}

//       {/* ── drop zone ── */}
//       <div
//         onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
//         onDragLeave={() => setDragOver(false)}
//         onDrop={(e) => { e.preventDefault(); setDragOver(false); addFiles(e.dataTransfer.files); }}
//         onClick={() => inputRef.current?.click()}
//         className={[
//           "flex items-center gap-2 rounded-md border-2 border-dashed px-3 py-2 cursor-pointer transition-colors",
//           dragOver ? "border-blue-400 bg-blue-50" : "border-gray-300 hover:border-blue-400 hover:bg-gray-50",
//         ].join(" ")}
//       >
//         <svg className="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
//           <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
//         </svg>
//         <span className="text-xs text-blue-600 font-medium">
//           {items.length === 0 ? "Upload file(s)" : "Add more files"}
//         </span>
//         <span className="text-xs text-gray-400">or drag &amp; drop</span>
//         <input ref={inputRef} type="file" accept={ACCEPTED} multiple className="hidden"
//           onChange={(e) => addFiles(e.target.files)} />
//       </div>

//       {isError && <p className="mt-1 text-xs text-red-600">{meta.error as string}</p>}
//     </div>
//   );
// }

// // ─── main export ──────────────────────────────────────────────────────────────

// export default function DeliveryMethodGroup() {
//   const [field, meta, helpers] = useField<DeliveryMethod[]>("delivery_method");
//   const selected: DeliveryMethod[] = field.value || [];
//   const isError = meta.touched && !!meta.error;

//   // Read existing URL counts directly from Formik for the badge
//   const [certField] = useField<(File | string)[]>("certified_mail_proofs");
//   const [inPersonField] = useField<(File | string)[]>("in_person_delivery_proofs");
//   const [postingField] = useField<(File | string)[]>("posting_on_door_proofs");

//   const existingCountMap: Partial<Record<DeliveryMethod, number>> = {
//     [DeliveryMethod.CERTIFIED_MAIL]: (certField.value || []).filter((i) => typeof i === "string").length,
//     [DeliveryMethod.IN_PERSON]: (inPersonField.value || []).filter((i) => typeof i === "string").length,
//     [DeliveryMethod.POSTING_ON_DOOR]: (postingField.value || []).filter((i) => typeof i === "string").length,
//   };

//   const toggle = (m: DeliveryMethod) => {
//     const next = selected.includes(m)
//       ? selected.filter((x) => x !== m)
//       : [...selected, m];
//     helpers.setValue(next);
//     helpers.setTouched(true);
//   };

//   return (
//     <div>
//       <label className="block text-sm font-medium text-gray-700 mb-3">
//         Delivery Methods <span className="text-red-500">*</span>
//       </label>

//       <div className="space-y-3">
//         {Object.values(DeliveryMethod).map((m) => {
//           const proofField = METHOD_FIELD_MAP[m];
//           const isChecked = selected.includes(m);
//           const existingCount = existingCountMap[m] ?? 0;

//           return (
//             <div key={m}>
//               <label className="flex items-center cursor-pointer">
//                 <input type="checkbox" checked={isChecked} onChange={() => toggle(m)}
//                   className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500" />
//                 <span className="ml-2 text-sm text-gray-700">{m}</span>
//                 {existingCount > 0 && (
//                   <span className="ml-2 text-xs text-emerald-600 font-medium">
//                     ({existingCount} file{existingCount !== 1 ? "s" : ""} uploaded)
//                   </span>
//                 )}
//               </label>

//               {proofField && (isChecked || existingCount > 0) && (
//                 <DeliveryProofUploader fieldName={proofField} label={`${m} Proof`} />
//               )}
//             </div>
//           );
//         })}
//       </div>

//       {isError && <div className="mt-1 text-xs text-red-600">{meta.error as string}</div>}
//     </div>
//   );
// }

import { useField } from "formik";
import { useRef, useState } from "react";
import { DeliveryMethod } from "@/services/evicton/endpoints";

const METHOD_FIELD_MAP: Partial<Record<DeliveryMethod, string>> = {
  [DeliveryMethod.CERTIFIED_MAIL]: "certified_mail_proofs",
  [DeliveryMethod.IN_PERSON]: "in_person_delivery_proofs",
  [DeliveryMethod.POSTING_ON_DOOR]: "posting_on_door_proofs",
};

const ACCEPTED = ".png,.jpg,.jpeg";
const ACCEPTED_LABEL = "PNG, JPG or JPEG";

interface ExistingProofs {
  certified_mail_proofs?: Record<string, string> | string[] | undefined;
  in_person_delivery_proofs?: Record<string, string> | string[] | undefined;
  posting_on_door_proofs?: Record<string, string> | string[] | undefined;
}

interface DeliveryMethodGroupProps {
  existingProofs?: ExistingProofs;
}

interface ProofUploaderProps {
  fieldName: string;
  label: string;
}

function DeliveryProofUploader({ fieldName, label }: ProofUploaderProps) {
  const [, meta, helpers] = useField<(File | string)[]>(fieldName);
  const items: (File | string)[] = meta.value || [];
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const isError = meta.touched && !!meta.error;

  const existingUrls = items.filter((i): i is string => typeof i === "string");
  const newFiles = items.filter((i): i is File => i instanceof File);

  const addFiles = (incoming: FileList | null) => {
    if (!incoming) return;
    const valid = Array.from(incoming).filter((f) =>
      ["image/png", "image/jpeg"].includes(f.type)
    );
    if (!valid.length) return;
    helpers.setValue([...items, ...valid]);
    helpers.setTouched(true);
    if (inputRef.current) inputRef.current.value = "";
  };

  const removeFile = (item: File | string) => {
    helpers.setValue(items.filter((i) => i !== item));
    helpers.setTouched(true);
  };

  const isImage = (url: string) => /\.(png|jpe?g)(\?.*)?$/i.test(url);
  const shortName = (url: string) =>
    url.split("/").pop()?.split("_").slice(-1)[0] || url;

  return (
    <div className="mt-3 pl-6 border-l-2 border-blue-100">
      <p className="text-xs font-medium text-gray-600 mb-2">
        {label}{" "}
        <span className="text-gray-400 font-normal">
          (single or multiple · {ACCEPTED_LABEL})
        </span>
      </p>

      {existingUrls.length > 0 && (
        <ul className="mb-2 space-y-1">
          {existingUrls.map((url) => (
            <li
              key={url}
              className="flex items-center justify-between rounded-md border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-gray-700"
            >
              <div className="flex items-center gap-2 min-w-0">
                {isImage(url) ? (
                  <img
                    src={url}
                    alt={shortName(url)}
                    className="w-6 h-6 rounded object-cover border border-emerald-200 shrink-0"
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = "none";
                    }}
                  />
                ) : (
                  <svg
                    className="w-4 h-4 text-emerald-500 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                )}
                <span className="truncate max-w-[260px]">{shortName(url)}</span>
                <span className="text-emerald-600 font-medium shrink-0">
                  ✓ Uploaded
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0 ml-2">
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-500 hover:text-blue-700"
                >
                  View
                </a>
                <button
                  type="button"
                  onClick={() => removeFile(url)}
                  className="text-red-400 hover:text-red-600"
                  title="Remove"
                >
                  ×
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {newFiles.length > 0 && (
        <ul className="mb-2 space-y-1">
          {newFiles.map((f, i) => (
            <li
              key={`${f.name}-${i}`}
              className="flex items-center justify-between rounded-md border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs text-gray-700"
            >
              <div className="flex items-center gap-2 min-w-0">
                <svg
                  className="w-4 h-4 text-blue-500 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span className="truncate">{f.name}</span>
                <span className="text-gray-400 shrink-0">
                  ({(f.size / 1024).toFixed(0)} KB)
                </span>
                <span className="text-blue-600 font-medium shrink-0">New</span>
              </div>
              <button
                type="button"
                onClick={() => removeFile(f)}
                className="ml-2 text-red-400 hover:text-red-600 shrink-0"
                title="Remove"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        onClick={() => inputRef.current?.click()}
        className={[
          "flex items-center gap-2 rounded-md border-2 border-dashed px-3 py-2 cursor-pointer transition-colors",
          dragOver
            ? "border-blue-400 bg-blue-50"
            : "border-gray-300 hover:border-blue-400 hover:bg-gray-50",
        ].join(" ")}
      >
        <svg
          className="w-4 h-4 text-blue-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 4v16m8-8H4"
          />
        </svg>
        <span className="text-xs text-blue-600 font-medium">
          {items.length === 0 ? "Upload file(s)" : "Add more files"}
        </span>
        <span className="text-xs text-gray-400">or drag &amp; drop</span>
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />
      </div>

      {isError && (
        <p className="mt-1 text-xs text-red-600">{meta.error as string}</p>
      )}
    </div>
  );
}

const getExistingProofCount = (
  proofs: Record<string, string> | string[] | undefined
) => {
  if (!proofs) return 0;
  if (Array.isArray(proofs)) return proofs.length;
  return Object.keys(proofs).length;
};

export default function DeliveryMethodGroup({
  existingProofs,
}: DeliveryMethodGroupProps) {
  const [field, meta, helpers] = useField<DeliveryMethod[]>("delivery_method");
  const selected: DeliveryMethod[] = field.value || [];
  const isError = meta.touched && !!meta.error;

  const [certField] = useField<(File | string)[]>("certified_mail_proofs");
  const [inPersonField] = useField<(File | string)[]>("in_person_delivery_proofs");
  const [postingField] = useField<(File | string)[]>("posting_on_door_proofs");

  const existingCountMap: Partial<Record<DeliveryMethod, number>> = {
    [DeliveryMethod.CERTIFIED_MAIL]:
      (certField.value || []).filter((i) => typeof i === "string").length ||
      getExistingProofCount(existingProofs?.certified_mail_proofs),

    [DeliveryMethod.IN_PERSON]:
      (inPersonField.value || []).filter((i) => typeof i === "string").length ||
      getExistingProofCount(existingProofs?.in_person_delivery_proofs),

    [DeliveryMethod.POSTING_ON_DOOR]:
      (postingField.value || []).filter((i) => typeof i === "string").length ||
      getExistingProofCount(existingProofs?.posting_on_door_proofs),
  };

  const toggle = (m: DeliveryMethod) => {
    const next = selected.includes(m)
      ? selected.filter((x) => x !== m)
      : [...selected, m];
    helpers.setValue(next);
    helpers.setTouched(true);
  };

  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-3">
        Delivery Methods <span className="text-red-500">*</span>
      </label>

      <div className="space-y-3">
        {Object.values(DeliveryMethod).map((m) => {
          const proofField = METHOD_FIELD_MAP[m];
          const isChecked = selected.includes(m);
          const existingCount = existingCountMap[m] ?? 0;

          return (
            <div key={m}>
              <label className="flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggle(m)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="ml-2 text-sm text-gray-700">{m}</span>
                {existingCount > 0 && (
                  <span className="ml-2 text-xs text-emerald-600 font-medium">
                    ({existingCount} file{existingCount !== 1 ? "s" : ""} uploaded)
                  </span>
                )}
              </label>

              {proofField && (isChecked || existingCount > 0) && (
                <DeliveryProofUploader
                  fieldName={proofField}
                  label={`${m} Proof`}
                />
              )}
            </div>
          );
        })}
      </div>

      {isError && (
        <div className="mt-1 text-xs text-red-600">{meta.error as string}</div>
      )}
    </div>
  );
}