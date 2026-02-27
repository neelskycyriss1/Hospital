import { QueueStatus } from '../types';
import type { QueueEntry } from '../types';

/**
 * Returns a fixed, human-readable status message for queue entries using existing enum statuses
 * and optional treatment stage summary. Used for in-consultation sub-states.
 */
export function getQueueStatusDisplayMessage(entry: QueueEntry): string {
  const status = entry.status;
  const stage = entry.activeTreatmentStageSummary;
  const stageLabel = stage ? `${stage.currentStageName}` : '';

  switch (status) {
    case QueueStatus.WAITING:
      return 'Waiting';
    case QueueStatus.CALLED:
      return 'Called';
    case QueueStatus.IN_CONSULTATION:
      if (stage && stage.totalStages > 0 && stage.currentStageIndex >= stage.totalStages) {
        return 'In consultation – treatment plan is completed';
      }
      if (stageLabel) {
        return `In consultation – treatment plan in progress – ${stageLabel}`;
      }
      return 'In consultation';
    case QueueStatus.SENT_TO_LAB:
      if (stageLabel) {
        return `In consultation – treatment plan in progress – ${stageLabel} – waiting for lab reports`;
      }
      return 'In consultation – waiting for lab reports';
    case QueueStatus.LAB_SAMPLE_COLLECTED:
    case QueueStatus.LAB_IN_PROGRESS:
      if (stageLabel) {
        return `In consultation – treatment plan in progress – ${stageLabel} – waiting for lab reports`;
      }
      return 'In consultation – waiting for lab reports';
    case QueueStatus.LAB_REPORTS_READY:
      if (stageLabel) {
        return `In consultation – treatment plan in progress – ${stageLabel}`;
      }
      return 'In consultation – lab reports received';
    case QueueStatus.REFERRED_OUT:
      return 'Referred to another doctor';
    case QueueStatus.COMPLETED:
      return 'Completed';
    case QueueStatus.SKIPPED:
      return 'Cancelled';
    default:
      return status ?? 'Unknown';
  }
}
