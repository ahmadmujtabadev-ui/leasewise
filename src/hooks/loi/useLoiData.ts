/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMemo } from "react";
import { useAppSelector } from "@/hooks/hooks";
import { RootState } from "@/redux/store";
import { shapeLOI } from "@/utils/mappers/loi";

export function useLOIData(): any {
    const { currentLOI, isLoading, loiError } = useAppSelector(
        (s: RootState) => s.loi
    );

    const loi = useMemo(() => shapeLOI(currentLOI), [currentLOI]);

    const hasClauses = !!(loi?.shapedClauses?.length);

    return { loi, currentLOI, isLoading, loiError, hasClauses };
}