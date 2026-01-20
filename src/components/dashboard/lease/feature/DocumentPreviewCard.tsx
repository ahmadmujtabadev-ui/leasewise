import Card from "@/components/ui/Card";
import { Eye } from "lucide-react";

export const DocumentPreviewCard = ({ onPreview }: { onPreview: () => void }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Document Preview</h3>
      <button
        onClick={onPreview}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-colors"
      >
    <Eye className="w-4 h-4" />
        Preview Updated Document
      </button>
      <p className="text-xs text-gray-500 mt-2">See how your changes will look in the final lease document</p>
    </Card>
  );
};
