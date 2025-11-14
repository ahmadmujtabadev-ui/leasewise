/* eslint-disable @typescript-eslint/no-explicit-any */

// components/dashboard/lease/steps/LeaseOpsMaintenance.tsx
import { Field, useFormikContext } from "formik";
import { Wrench, Zap, Plus, X } from "lucide-react";
import { MAINTENANCE_CATEGORIES, MaintenanceRow } from "../utils/maintenance";
import { INSURANCE_CATEGORIES } from "../utils/insurance";
import { InsuranceRow } from "../utils/insurancerow";
import { useState } from "react";

interface CustomInsurance {
    id: string;
    label: string;
    limit: string;
    customLimitValue?: string;
}

export const LeaseOpsMaintenanceStep: React.FC = () => {
    const { values, setFieldValue } = useFormikContext<any>();
    const [customInsurance, setCustomInsurance] = useState<CustomInsurance[]>([]);

    const handleAddCustomInsurance = () => {
        const newId = `custom_${Date.now()}`;
        const newItem: CustomInsurance = { id: newId, label: '', limit: '', customLimitValue: '' };
        const updatedCustomInsurance = [...customInsurance, newItem];
        setCustomInsurance(updatedCustomInsurance);

        // Also update Formik values if needed
        setFieldValue('customInsurance', updatedCustomInsurance);
    };

    const handleCustomInsuranceChange = (id: string, field: keyof CustomInsurance, value: string) => {
        const updatedCustomInsurance = customInsurance.map(item =>
            item.id === id ? { ...item, [field]: value } : item
        );
        setCustomInsurance(updatedCustomInsurance);
        setFieldValue('customInsurance', updatedCustomInsurance);
    };

    const handleRemoveCustomInsurance = (id: string) => {
        const updatedCustomInsurance = customInsurance.filter(item => item.id !== id);
        setCustomInsurance(updatedCustomInsurance);
        setFieldValue('customInsurance', updatedCustomInsurance);
    };

    return (
        <>
            <div className="space-y-6">
                <h3 className="text-lg font-semibold mb-4">Operations & Maintenance</h3>
                <p className="text-gray-600">Operating expenses, insurance, upkeep, and services.</p>

                {/* Insurance & Risk Management — rows with Coverage + Limit */}
                <div className="border border-gray-300 rounded-lg p-6 space-y-4">
                    <h4 className="font-semibold">Insurance & Risk Management</h4>

                    {/* Header: Coverage | Limit */}
                    <div className="grid grid-cols-12 items-center text-xs font-semibold text-gray-600 p-3 bg-gray-50 rounded">
                        <div className="col-span-10">Coverage</div>
                        <div className="col-span-2 text-center">Limit</div>
                    </div>

                    <div className="rounded-lg border border-gray-200 divide-y divide-gray-200">
                        {INSURANCE_CATEGORIES.map(({ key, label, help, limitOptions }) => (
                            <InsuranceRow
                                key={key}
                                rowKey={key}
                                label={label}
                                help={help}
                                limitOptions={limitOptions}
                            />
                        ))}

                        {customInsurance.map((customItem) => (
                            <div key={customItem.id} className="grid grid-cols-12 items-center p-4 gap-4  hover:bg-blue-100 transition-colors">
                                <div className="col-span-10 space-y-2">
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="text"
                                            placeholder="Enter coverage name"
                                            value={customItem.label}
                                            onChange={(e) => handleCustomInsuranceChange(customItem.id, 'label', e.target.value)}
                                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleRemoveCustomInsurance(customItem.id)}
                                            className="p-2 text-red-600 hover:text-white hover:bg-red-600 rounded-lg transition-colors"
                                            title="Remove this custom coverage"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                                <div className="col-span-2 flex flex-col gap-2">
                                    <select
                                        value={customItem.limit}
                                        onChange={(e) => handleCustomInsuranceChange(customItem.id, 'limit', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                                    >
                                        <option value="">Select</option>
                                        <option value="n/a">Not Applicable</option>
                                        <option value="1M">$1,000,000</option>
                                        <option value="2M">$2,000,000</option>
                                        <option value="5M">$5,000,000</option>
                                        <option value="10M">$10,000,000</option>
                                        <option value="custom">Custom</option>
                                    </select>
                                    {customItem.limit === 'custom' && (
                                        <input
                                            type="text"
                                            placeholder="Enter amount"
                                            value={customItem.customLimitValue || ''}
                                            onChange={(e) => handleCustomInsuranceChange(customItem.id, 'customLimitValue', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none"
                                        />
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Add Custom Coverage Button */}
                    <button
                        type="button"
                        onClick={handleAddCustomInsurance}
                        className="w-full py-3 px-4 border-2 border-dashed border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 hover:border-solid transition-all text-sm font-medium flex items-center justify-center gap-2"
                    >
                        <Plus className="w-5 h-5" />
                        Add Custom Coverage Type
                    </button>

                    <p className="mt-3 text-xs text-gray-500">
                        Choose required limits per coverage. Defaults match the client is standards; customize as needed.
                    </p>
                </div>

                {/* Maintenance, Repairs & Alterations — unchanged logic */}
                <div className="border border-gray-300 rounded-lg p-6 space-y-6">
                    <h4 className="font-semibold flex items-center gap-2">
                        <Wrench className="w-5 h-5 text-orange-500" />
                        Maintenance, Repairs & Alterations *
                    </h4>

                    <div className="mb-2 grid grid-cols-12 items-center text-xs font-semibold text-gray-600 p-4 bg-gray-50 rounded">
                        <div className="col-span-8">Category</div>
                        <div className="col-span-2 text-center">Landlord</div>
                        <div className="col-span-2 text-center">Tenant</div>
                    </div>

                    <div className="rounded-lg border border-gray-200">
                        {MAINTENANCE_CATEGORIES.map(({ key: rowKey, label }) => (
                            <MaintenanceRow key={rowKey} rowKey={rowKey} label={label} />
                        ))}
                    </div>

                    <p className="mt-3 text-xs text-gray-500">Per category, only one party can be selected.</p>

                    <div className="flex flex-wrap gap-6">
                        <label className="flex items-center gap-3">
                            <Field
                                type="checkbox"
                                name="hvac_contract_required"
                                className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500"
                            />
                            <span className="text-sm font-medium">HVAC Contract Required</span>
                        </label>

                        {values.hvac_contract_required && (
                            <div className="mt-3 w-full md:w-1/3">
                                <label className="block text-sm font-medium mb-2">
                                    HVAC Contract Frequency (Months)
                                </label>
                                <Field
                                    name="hvac_contract_months"
                                    type="number"
                                    placeholder="HVAC Contract every _________ Months"
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                        )}
                    </div>

                </div>
            </div>

            <div className="border border-gray-300 rounded-lg p-6 space-y-6">
                <h4 className="font-semibold flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-500" />
                    Utilities & Services
                </h4>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium mb-2">Service Hours (Office)</label>
                        <Field
                            name="service_hours"
                            placeholder="e.g., Mon–Fri 8am–6pm"
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                        />
                        <p className="text-xs text-gray-500 mt-1">Typical building services availability.</p>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                        <label className="flex items-center gap-3">
                            <Field type="checkbox" name="vent_hood" className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500" />
                            <span className="text-sm font-medium">Vent Hood (Restaurant Use)</span>
                        </label>
                        <label className="flex items-center gap-3">
                            <Field type="checkbox" name="grease_trap" className="w-5 h-5 text-blue-600 rounded focus:ring-2 focus:ring-blue-500" />
                            <span className="text-sm font-medium">Grease Trap (Restaurant Use)</span>
                        </label>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Available Utilities</label>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-2">
                        {["Electric", "Gas", "Water", "Sewer", "Internet", "Phone", "HVAC", "Security"].map((u) => (
                            <label key={u} className="flex items-center gap-2">
                                <Field type="checkbox" name="utilities" value={u} className="w-4 h-4 text-blue-600 rounded focus:ring-2 focus:ring-blue-500" />
                                <span className="text-sm">{u}</span>
                            </label>
                        ))}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium mb-2">Responsibility</label>
                    <div className="flex flex-wrap gap-6 mt-2">
                        <label className="flex items-center gap-2">
                            <Field type="radio" name="utility_responsibility" value="Tenant direct" />
                            <span className="text-sm">Tenant direct</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <Field type="radio" name="utility_responsibility" value="Sub-metered" />
                            <span className="text-sm">Sub-metered</span>
                        </label>
                        <label className="flex items-center gap-2">
                            <Field type="radio" name="utility_responsibility" value="Landlord with allocation" />
                            <span className="text-sm">Landlord with allocation</span>
                        </label>
                    </div>
                </div>
            </div>
        </>
    );
};