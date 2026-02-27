import { ActiveTreatmentStageSummary } from '../../types';

interface Props {
  summary: ActiveTreatmentStageSummary | null | undefined;
}

export default function TreatmentStageBadge({ summary }: Props) {
  if (!summary) return null;
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-indigo-100 text-indigo-800">
      Stage {summary.currentStageIndex} of {summary.totalStages}: {summary.currentStageName}
    </span>
  );
}