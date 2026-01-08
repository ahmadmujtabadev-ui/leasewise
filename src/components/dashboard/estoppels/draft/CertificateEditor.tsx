// FILE: components/dashboard/estoppels/draft/CertificateEditor.tsx

import React from "react";

interface CertificateEditorProps {
    value: string;
    onChange: (value: string) => void;
}

const CertificateEditor: React.FC<CertificateEditorProps> = ({ value, onChange }) => {
    const placeholderText = `ESTOPPEL CERTIFICATE

1. Lease Start: {{startDate}}
2. Lease End: {{endDate}}
3. Current Base Rent: {{currentRent}}
4. Rent Paid Through: {{paidThrough}}
5. Security Deposit: {{securityDeposit}}
6. Options Remaining: {{optionsRemaining}}
7. Defaults Known: {{defaultsKnown}}
8. Notices: Landlord {{notices.landlord}}, Tenant {{notices.tenant}}`;

    return (
    <div className="border  border-gray-200  rounded-lg p-4 bg-white shadow-sm">
            <div className="flex items-center justify-between mb-3">
                <div className="text-sm font-semibold">Certificate body</div>
                <div className="flex gap-2">
                    <button className="px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50">
                        Insert Template
                    </button>
                    <button className="px-3 py-1.5 text-xs border border-gray-300 rounded hover:bg-gray-50">
                        Comment
                    </button>
                </div>
            </div>
            <textarea
                className="w-full min-h-[350px] rounded-md border border-gray-300 px-3 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholderText}
            />
            <div className="mt-2 text-xs text-gray-500">
                Use placeholders like {`{{currentRent}}`} and {`{{paidThrough}}`}
            </div>
        </div>
    );
};

export default CertificateEditor;