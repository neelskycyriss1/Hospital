import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { patientService } from '../../services/patientService';
import { TreatmentPlan, TreatmentPlanMilestone } from '../../types';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  ClipboardDocumentListIcon,
  CalendarIcon,
  UserIcon,
  CheckCircleIcon,
  ClockIcon,
  FlagIcon,
  ChevronDownIcon,
  ChevronUpIcon,
} from '@heroicons/react/24/outline';

const getStatusBadge = (status: string) => {
  switch (status.toUpperCase()) {
    case 'ACTIVE':
      return <Badge variant="success">Active</Badge>;
    case 'COMPLETED':
      return <Badge variant="info">Completed</Badge>;
    case 'ON_HOLD':
      return <Badge variant="warning">On Hold</Badge>;
    case 'CANCELLED':
      return <Badge variant="danger">Cancelled</Badge>;
    default:
      return <Badge variant="gray">{status}</Badge>;
  }
};

const getMilestoneStatusBadge = (status: string) => {
  switch (status.toUpperCase()) {
    case 'PENDING':
      return <Badge variant="warning" size="sm">Pending</Badge>;
    case 'IN_PROGRESS':
      return <Badge variant="info" size="sm">In Progress</Badge>;
    case 'COMPLETED':
      return <Badge variant="success" size="sm">Completed</Badge>;
    case 'SKIPPED':
      return <Badge variant="gray" size="sm">Skipped</Badge>;
    default:
      return <Badge variant="gray" size="sm">{status}</Badge>;
  }
};

const MilestoneTimeline = ({ milestones }: { milestones: TreatmentPlanMilestone[] }) => {
  const sortedMilestones = [...milestones].sort((a, b) => a.sequenceOrder - b.sequenceOrder);
  
  return (
    <div className="mt-4">
      <h4 className="text-sm font-medium text-gray-900 mb-3">Treatment Stages</h4>
      <div className="relative">
        {sortedMilestones.map((milestone, index) => (
          <div key={milestone.id} className="relative pb-6 last:pb-0">
            {/* Connecting line */}
            {index < sortedMilestones.length - 1 && (
              <span
                className={`absolute top-5 left-3 -ml-px h-full w-0.5 ${
                  milestone.status === 'COMPLETED' ? 'bg-green-500' : 'bg-gray-200'
                }`}
                aria-hidden="true"
              />
            )}
            <div className="relative flex items-start">
              {/* Status icon */}
              <span className="flex h-6 w-6 items-center justify-center">
                {milestone.status === 'COMPLETED' ? (
                  <CheckCircleIcon className="h-6 w-6 text-green-500" />
                ) : milestone.status === 'IN_PROGRESS' ? (
                  <div className="h-4 w-4 rounded-full bg-blue-500 border-2 border-white animate-pulse" />
                ) : (
                  <div className="h-3 w-3 rounded-full bg-gray-300 border-2 border-white" />
                )}
              </span>
              <div className="ml-4 min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-medium ${
                    milestone.status === 'COMPLETED' ? 'text-gray-500' : 'text-gray-900'
                  }`}>
                    {milestone.milestoneName}
                  </p>
                  {getMilestoneStatusBadge(milestone.status)}
                </div>
                {milestone.description && (
                  <p className="mt-1 text-sm text-gray-500">{milestone.description}</p>
                )}
                <div className="mt-1 flex items-center space-x-4 text-xs text-gray-400">
                  {milestone.targetDate && (
                    <span className="flex items-center">
                      <CalendarIcon className="h-3 w-3 mr-1" />
                      Target: {new Date(milestone.targetDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                  {milestone.completedDate && (
                    <span className="flex items-center text-green-600">
                      <CheckCircleIcon className="h-3 w-3 mr-1" />
                      Completed: {new Date(milestone.completedDate).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  )}
                </div>
                {milestone.notes && (
                  <p className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded">
                    {milestone.notes}
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default function MyTreatmentPlans() {
  const [treatmentPlans, setTreatmentPlans] = useState<TreatmentPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [expandedPlan, setExpandedPlan] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');

  useEffect(() => {
    const fetchTreatmentPlans = async () => {
      setLoading(true);
      try {
        const data = await patientService.getMyTreatmentPlans(page, 20);
        if (filter === 'active') {
          setTreatmentPlans(data.content.filter(p => p.status.toUpperCase() === 'ACTIVE'));
        } else if (filter === 'completed') {
          setTreatmentPlans(data.content.filter(p => p.status.toUpperCase() === 'COMPLETED'));
        } else {
          setTreatmentPlans(data.content);
        }
        setTotalPages(data.totalPages);
      } catch (error) {
        toast.error('Failed to load treatment plans');
      } finally {
        setLoading(false);
      }
    };

    fetchTreatmentPlans();
  }, [page, filter]);

  const activePlans = treatmentPlans.filter(p => p.status.toUpperCase() === 'ACTIVE').length;
  const completedPlans = treatmentPlans.filter(p => p.status.toUpperCase() === 'COMPLETED').length;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">My Treatment Plans</h1>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100">
          <div className="flex items-center">
            <div className="p-3 bg-green-200 rounded-lg">
              <ClockIcon className="h-6 w-6 text-green-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-green-700">Active Plans</p>
              <p className="text-2xl font-bold text-green-800">{activePlans}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100">
          <div className="flex items-center">
            <div className="p-3 bg-blue-200 rounded-lg">
              <CheckCircleIcon className="h-6 w-6 text-blue-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-blue-700">Completed</p>
              <p className="text-2xl font-bold text-blue-800">{completedPlans}</p>
            </div>
          </div>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100">
          <div className="flex items-center">
            <div className="p-3 bg-purple-200 rounded-lg">
              <ClipboardDocumentListIcon className="h-6 w-6 text-purple-700" />
            </div>
            <div className="ml-4">
              <p className="text-sm text-purple-700">Total Plans</p>
              <p className="text-2xl font-bold text-purple-800">{treatmentPlans.length}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Filter Tabs */}
      <div className="flex space-x-2 border-b border-gray-200 pb-2">
        <button
          onClick={() => { setFilter('all'); setPage(0); }}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
            filter === 'all'
              ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          All
        </button>
        <button
          onClick={() => { setFilter('active'); setPage(0); }}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
            filter === 'active'
              ? 'bg-green-100 text-green-700 border-b-2 border-green-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Active
        </button>
        <button
          onClick={() => { setFilter('completed'); setPage(0); }}
          className={`px-4 py-2 text-sm font-medium rounded-t-lg ${
            filter === 'completed'
              ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
          }`}
        >
          Completed
        </button>
      </div>

      {/* Treatment Plans List */}
      {treatmentPlans.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <ClipboardDocumentListIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No treatment plans found</p>
            <p className="text-sm text-gray-400 mt-2">
              Treatment plans will appear here when your doctor creates them for you.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {treatmentPlans.map((plan) => (
            <Card key={plan.id}>
              <div
                className="cursor-pointer"
                onClick={() => setExpandedPlan(expandedPlan === plan.id ? null : plan.id)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h3 className="text-lg font-medium text-gray-900">{plan.planName}</h3>
                      {getStatusBadge(plan.status)}
                    </div>
                    <p className="mt-1 text-sm text-gray-600">{plan.diagnosis}</p>
                    <div className="mt-2 flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center">
                        <UserIcon className="h-4 w-4 mr-1" />
                        Dr. {plan.doctorName}
                      </span>
                      <span className="flex items-center">
                        <CalendarIcon className="h-4 w-4 mr-1" />
                        Started: {new Date(plan.startDate).toLocaleDateString('en-IN')}
                      </span>
                      {plan.estimatedDuration && (
                        <span className="flex items-center">
                          <ClockIcon className="h-4 w-4 mr-1" />
                          Duration: {plan.estimatedDuration}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="ml-4 flex items-center">
                    {plan.milestones.length > 0 && (
                      <div className="text-right mr-4">
                        <p className="text-sm text-gray-500">Progress</p>
                        <p className="text-lg font-medium text-gray-900">
                          {plan.milestones.filter(m => m.status === 'COMPLETED').length}/{plan.milestones.length}
                        </p>
                      </div>
                    )}
                    {expandedPlan === plan.id ? (
                      <ChevronUpIcon className="h-5 w-5 text-gray-400" />
                    ) : (
                      <ChevronDownIcon className="h-5 w-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </div>

              {/* Expanded Details */}
              {expandedPlan === plan.id && (
                <div className="mt-4 pt-4 border-t">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {plan.treatmentGoals && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500 flex items-center">
                          <FlagIcon className="h-4 w-4 mr-1" />
                          Treatment Goals
                        </h4>
                        <p className="mt-1 text-sm text-gray-900">{plan.treatmentGoals}</p>
                      </div>
                    )}
                    {plan.treatmentApproach && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Treatment Approach</h4>
                        <p className="mt-1 text-sm text-gray-900">{plan.treatmentApproach}</p>
                      </div>
                    )}
                    {plan.proceduresPlanned && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Procedures Planned</h4>
                        <p className="mt-1 text-sm text-gray-900">{plan.proceduresPlanned}</p>
                      </div>
                    )}
                    {plan.expectedEndDate && (
                      <div>
                        <h4 className="text-sm font-medium text-gray-500">Expected End Date</h4>
                        <p className="mt-1 text-sm text-gray-900">
                          {new Date(plan.expectedEndDate).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    )}
                  </div>

                  {plan.progressNotes && (
                    <div className="mt-4">
                      <h4 className="text-sm font-medium text-gray-500">Progress Notes</h4>
                      <p className="mt-1 text-sm text-gray-900 bg-gray-50 p-3 rounded-lg">
                        {plan.progressNotes}
                      </p>
                    </div>
                  )}

                  {plan.milestones.length > 0 && (
                    <MilestoneTimeline milestones={plan.milestones} />
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setPage(Math.max(0, page - 1))}
            disabled={page === 0}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-sm text-gray-700">
            Page {page + 1} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
            disabled={page >= totalPages - 1}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
