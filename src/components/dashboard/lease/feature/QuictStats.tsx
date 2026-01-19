import Card from "@/components/ui/Card";

export const QuickStats = ({ total, completionRate, openComments }: { total: number; completionRate: number; openComments: number }) => {
  return (
    <Card className="p-4">
      <h3 className="text-sm font-semibold text-gray-900 mb-3">Quick Stats</h3>

      <div className="space-y-2">
        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-xs text-gray-600">Total Clauses:</span>
          <span className="text-sm font-semibold text-gray-900">{total}</span>
        </div>

        <div className="flex justify-between items-center py-2 border-b border-gray-100">
          <span className="text-xs text-gray-600">Completion Rate:</span>
          <span className="text-sm font-semibold text-gray-900">{completionRate}%</span>
        </div>

        <div className="flex justify-between items-center py-2">
          <span className="text-xs text-gray-600">Open Comments:</span>
          <span className="text-sm font-semibold text-gray-900">{openComments}</span>
        </div>
      </div>
    </Card>
  );
};
