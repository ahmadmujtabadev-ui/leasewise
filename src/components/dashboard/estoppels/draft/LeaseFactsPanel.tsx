// FILE: components/dashboard/estoppels/draft/LeaseFactsPanel.tsx

import React from "react";

interface LeaseFacts {
    tenant?: string;
    landlord?: string;
    premises?: string;
    commencement_date?: string;
    expiration_date?: string;
    monthly_base_rent?: string;
    paid_through?: string | number;
    security_deposit?: string | number;
    options_remaining?: string | number;
    default_status?: string;
}

interface LeaseFactsPanelProps {
    facts: LeaseFacts;
    estoppelId: string;
    onUpdate?: () => void;
}

const LeaseFactsPanel: React.FC<LeaseFactsPanelProps> = ({ facts }) => {
    const rows = [
        { label: "Lease Start", value: facts?.commencement_date ?? "—" },
        { label: "Lease End", value: facts?.expiration_date ?? "—" },
        { label: "Base Rent", value: facts?.monthly_base_rent ?? "—" },
        { label: "Paid Through", value: facts?.paid_through ?? "—" },
        { label: "Deposit", value: facts?.security_deposit ?? "—" },
        { label: "Options Remaining", value: facts?.options_remaining ?? "—" },
        { label: "Defaults Known", value: facts?.default_status ?? "—" },
    ];

    return (
        <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
            <div className="text-sm font-semibold mb-3">Lease facts</div>
            <div className="space-y-2.5">
                {rows.map((r) => (
                    <div key={r.label} className="flex items-center justify-between text-sm">
                        <div className="text-gray-600">{r.label}</div>
                        <div className="font-medium text-right max-w-[200px] truncate">
                            {String(r.value)}
                        </div>
                    </div>
                ))}
            </div>
            {/* <button
                onClick={onUpdate}
                className="w-full mt-4 h-9 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
                Update
            </button> */}
        </div>
    );
};

export default LeaseFactsPanel;