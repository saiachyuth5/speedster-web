/**
 * StatCard Component
 * Displays a single statistic
 */

export const StatCard = ({ label, value, unit, className = '' }) => {
  return (
    <div className={className}>
      <div className="text-sm text-teal-200 mb-1">{label}</div>
      <div className="flex items-baseline gap-1">
        <div className="text-3xl font-bold">{value}</div>
        {unit && <div className="text-teal-200 text-base">{unit}</div>}
      </div>
    </div>
  );
};
