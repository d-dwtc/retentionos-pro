interface ScoreBadgeProps {
  label: string;
  score: number;
  explanation?: string;
}

export function ScoreBadge({ label, score, explanation }: ScoreBadgeProps) {
  const percentage = (score / 10) * 100;
  const color = score >= 7 ? 'bg-green-500' : score >= 5 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="space-y-1">
      <div className="flex justify-between items-center">
        <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">{label}</span>
        <span className="text-sm font-bold text-gray-900 dark:text-white">{score}/10</span>
      </div>
      <div className="w-full bg-gray-300 dark:bg-gray-700 rounded-full h-2">
        <div className={`h-2 rounded-full ${color}`} style={{ width: `${percentage}%` }}></div>
      </div>
      {explanation && <p className="text-xs text-gray-600 dark:text-gray-400">{explanation}</p>}
    </div>
  );
}