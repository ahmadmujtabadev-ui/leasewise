/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useMemo } from "react";
import { EstoppelVariables } from "./VariablesPanel";
import { renderTemplate } from "@/utils/estoppels/template";

export default function CertificatePreview({
  facts,
  variables,
  body,
}: {
  facts: any;
  variables: EstoppelVariables;
  body: string;
}) {
  const preview = useMemo(() => {
    return renderTemplate(body, { ...facts, ...variables });
  }, [body, facts, variables]);

  return (
    <div className="border border-gray-200 rounded-lg p-3">
      <div className="text-sm font-semibold mb-2">Preview</div>

      <div className="border border-gray-200 rounded-md p-3 bg-muted/20 whitespace-pre-wrap text-sm">
        {preview}
      </div>
    </div>
  );
}
