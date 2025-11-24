// components/dashboard/assignments/steps/DraftStep.tsx
import React from 'react';
import { useFormikContext } from 'formik';
import { AssignmentFormValues } from '@/types/assignments';

type Props = {
  lastSaved?: string | null;
  onSave: (values: AssignmentFormValues) => Promise<void> | void;
  onContinue: () => void;
};

const inputBase =
  'h-10 w-full rounded-md border border-gray-300 px-3 text-[14px] focus:outline-none focus:ring-2 focus:ring-blue-200';
const textAreaBase =
  'w-full min-h-[280px] rounded-md border border-gray-300 px-3 py-2 text-[14px] leading-6 focus:outline-none focus:ring-2 focus:ring-blue-200';

export const DraftStep: React.FC<Props> = ({ lastSaved, onSave, onContinue }) => {
  const { values, setFieldValue, validateForm } = useFormikContext<AssignmentFormValues>();

  // format YYYY-MM-DD → "Month D, YYYY" for the side panel display
  const prettyDate = (iso?: string) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });
  };

  const handleSave = async () => {
    const errs = await validateForm();
    // allow save even if validation is partial (like your LOI flow); remove if you want strict
    await onSave(values);
  };

  const handleContinue = async () => {
    const errs = await validateForm();
    // require valid form to continue
    if (Object.keys(errs).length === 0) onContinue();
  };

  return (
    <div className="grid grid-cols-12 gap-4">
      {/* Main editor */}
      <div className="col-span-12 xl:col-span-9">
        <h3 className="text-[16px] font-semibold text-gray-900">Assignment Draft</h3>
        <p className="text-[13px] text-gray-600 mb-3">
          Two-pane editor with inline diffs coming soon. Use comments to coordinate changes.
        </p>

        <textarea
          className={textAreaBase}
          value={
            (values as any).draftText ??
            'Section 1. Parties and Assignment...\nSection 2. Consideration and Deposit...\nSection 3. Representations and Warranties...\nSection 4. Landlord Consent...\nSection 5. Notices and Addresses...\nSection 6. Liability Tail...'
          }
          onChange={(e) => setFieldValue('draftText', e.target.value)}
        />

        <div className="mt-2 flex items-center justify-between text-[12px] text-gray-500">
          <span>Last autosaved {lastSaved ?? '--:--:--'}</span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="h-9 px-4 rounded-md border border-gray-300 bg-white text-[14px] hover:bg-gray-50"
            >
              Save
            </button>
            <button
              type="button"
              onClick={handleContinue}
              className="h-9 px-4 rounded-md bg-blue-600 text-white text-[14px] hover:bg-blue-700"
            >
              Continue to Review
            </button>
          </div>
        </div>
      </div>

      {/* Variables side panel */}
      <aside className="col-span-12 xl:col-span-3">
        <div className="rounded-xl border border-gray-300 bg-white p-4">
          <h4 className="text-[14px] font-semibold text-gray-900 mb-3">Variables</h4>

          <label className="block text-[11px] text-gray-500 mb-1 tracking-wide">ASSIGNEELEGALNAME</label>
          <input
            className={`${inputBase} mb-3`}
            value={values?.assignee?.legalName}
            onChange={(e) => setFieldValue('assignee.legalName', e.target.value)}
          />

          <label className="block text-[11px] text-gray-500 mb-1 tracking-wide">EFFECTIVEDATE</label>
          <input
            className={`${inputBase} mb-3 bg-gray-50`}
            value={prettyDate(values?.assignmentStructure?.effectiveDate)}
            readOnly
          />

          <label className="block text-[11px] text-gray-500 mb-1 tracking-wide">NOTICESADDRESS</label>
          <input
            className={`${inputBase} mb-4`}
            value={(values as any).variables?.noticesAddress ?? ''}
            onChange={(e) => setFieldValue('variables.noticesAddress', e.target.value)}
            placeholder="123 Commerce Way, Suite 700…"
          />

          <button
            type="button"
            className="h-10 w-full rounded-md bg-blue-600 text-white text-[14px] hover:bg-blue-700"
            onClick={() => {
              // In this version fields already bind live; keep the button for UX parity
              // If you later compute & inject text into draftText, do it here.
            }}
          >
            Update Variables
          </button>
        </div>
      </aside>
    </div>
  );
};
