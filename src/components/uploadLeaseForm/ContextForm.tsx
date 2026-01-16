import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useFormikContext } from 'formik';
import { getloiDataAsync } from '@/services/dashboard/asyncThunk';
import type { RootState, AppDispatch } from '@/redux/store';
import { LoiSummary } from '@/redux/slices/dashboardSlice';

type FormValues = {
  leaseId: string;
  leaseTitle: string;
  startDate: string;
  endDate: string;
  propertyAddress: string;
  notes: string;
};

type ContextFormProps = {
  isDocSelected?: boolean;
};

export const ContextForm: React.FC<ContextFormProps> = ({ isDocSelected }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { myLOIs, isLoading } = useSelector((s: RootState) => s.dashboard);
  const { setFieldValue, values } = useFormikContext<FormValues>();

  useEffect(() => {
    dispatch(getloiDataAsync());
  }, [dispatch]);

  const handleSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;

    // always update leaseId so Formik controls the select
    setFieldValue('leaseId', id);

    const selected = myLOIs?.find(
      (x: LoiSummary) => (x.id ?? x._id) === id
    );

    if (selected) {
      // optionally populate other fields if you want
      setFieldValue('leaseTitle', selected.title ?? '');
      setFieldValue('propertyAddress', selected.propertyAddress ?? '');
      // setFieldValue('startDate', selected.startDate ?? '');
      // setFieldValue('endDate', selected.endDate ?? '');
    } else {
      setFieldValue('leaseTitle', '');
      setFieldValue('propertyAddress', '');
      setFieldValue('startDate', '');
      setFieldValue('endDate', '');
    }
  };

  return (
    <div className="space-y-2">
      <label
        htmlFor="leaseId"
        className="block text-xs font-medium text-slate-700"
      >
        Select LOI
      </label>

      <select
        id="leaseId"
        name="leaseId"
        value={values.leaseId}
        onChange={isDocSelected ? undefined : handleSelect}
        disabled={isDocSelected}
        className={`block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                    ${isDocSelected ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <option value="">-- Select a LOI --</option>
        {myLOIs?.map((loi) => {
          const id = loi.id ?? loi._id;
          return (
            <option key={id} value={id}>
              {loi.title}
              {loi.propertyAddress ? ` — ${loi.propertyAddress}` : ''}
            </option>
          );
        })}
        {!isLoading && (!myLOIs || myLOIs.length === 0) && (
          <option disabled>No LOIs found</option>
        )}
      </select>
    </div>
  );
};
