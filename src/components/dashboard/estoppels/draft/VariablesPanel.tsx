// FILE: components/dashboard/estoppels/draft/VariablesPanel.tsx

import React from "react";

export interface EstoppelVariables {
    currentRent: string;
    paidThrough: string;
    securityDeposit: string;
    optionsRemaining: string;
    landlordNotices: string;
    tenantNotices: string;
    exceptionsText: string;
}

interface VariablesPanelProps {
    value: EstoppelVariables;
    onChange: (next: EstoppelVariables) => void;
    onSave?: () => void;
    saving?: boolean;
}

interface FieldProps {
    label: string;
    children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({ label, children }) => {
    return (
        <div className="space-y-1.5">
            <div className="text-sm text-gray-700 font-medium">{label}</div>
            {children}
        </div>
    );
};

const VariablesPanel: React.FC<VariablesPanelProps> = ({ value, onChange, onSave, saving }) => {
    const inputCls = "w-full h-10 border-gray-200 rounded-md border border-gray-300 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent";

    return (
        <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
            <div className="text-sm font-semibold mb-4">Variables</div>

            <div className="space-y-4">
                <Field label="Current Base Rent">
                    <input
                        className={inputCls}
                        value={value.currentRent}
                        onChange={(e) => onChange({ ...value, currentRent: e.target.value })}
                        placeholder="25000"
                    />
                </Field>

                <Field label="Paid Through">
                    <input
                        className={inputCls}
                        value={value.paidThrough}
                        onChange={(e) => onChange({ ...value, paidThrough: e.target.value })}
                        placeholder="325342"
                    />
                </Field>

                <Field label="Security Deposit">
                    <input
                        className={inputCls}
                        value={value.securityDeposit}
                        onChange={(e) => onChange({ ...value, securityDeposit: e.target.value })}
                        placeholder="280"
                    />
                </Field>

                <Field label="Options Remaining">
                    <input
                        className={inputCls}
                        value={value.optionsRemaining}
                        onChange={(e) => onChange({ ...value, optionsRemaining: e.target.value })}
                        placeholder="8096"
                    />
                </Field>

                <Field label="Exception Text">
                    <input
                        className={inputCls}
                        value={value.exceptionsText}
                        onChange={(e) => onChange({ ...value, exceptionsText: e.target.value })}
                        placeholder="xxxxxxx"
                    />
                </Field>

                <Field label="Landlord Notice Address">
                    <input
                        className={inputCls}
                        value={value.landlordNotices}
                        onChange={(e) => onChange({ ...value, landlordNotices: e.target.value })}
                        placeholder="Address"
                    />
                </Field>

                <Field label="Tenant Notice Address">
                    <input
                        className={inputCls}
                        value={value.tenantNotices}
                        onChange={(e) => onChange({ ...value, tenantNotices: e.target.value })}
                        placeholder="Address"
                    />
                </Field>
            </div>

            <button
                onClick={onSave}
                disabled={saving}
                className="w-full mt-4 h-9 rounded-md bg-green-600 text-white text-sm font-medium hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed transition-colors"
            >
                {saving ? "Saving..." : "Save Variables"}
            </button>
        </div>
    );
};

export default VariablesPanel;