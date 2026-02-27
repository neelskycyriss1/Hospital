import { useEffect, useState } from 'react';
import {
  UsersIcon,
  CalendarIcon,
  UserGroupIcon,
  BeakerIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline';
import { adminService, AnalyticsDashboard as AnalyticsData } from '../../services/adminService';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const data = await adminService.getDashboardAnalytics();
        setAnalytics(data);
      } catch (error) {
        console.error('Failed to fetch analytics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center text-gray-500">
        Failed to load analytics data. Please try again later.
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const statCards = [
    {
      title: 'Total Patients',
      value: analytics.totalPatients,
      subValue: `+${analytics.newPatientsToday} today`,
      icon: UsersIcon,
      color: 'bg-blue-500',
      trend: analytics.newPatientsToday > 0 ? 'up' : 'neutral',
    },
    {
      title: "Today's Appointments",
      value: analytics.totalAppointmentsToday,
      subValue: `${analytics.completedAppointmentsToday} completed`,
      icon: CalendarIcon,
      color: 'bg-green-500',
      trend: 'neutral',
    },
    {
      title: 'Active Doctors',
      value: analytics.activeDoctors,
      subValue: `${analytics.doctorsOnLeave} on leave`,
      icon: UserGroupIcon,
      color: 'bg-purple-500',
      trend: 'neutral',
    },
    {
      title: 'Pending Lab Orders',
      value: analytics.pendingLabOrders,
      subValue: `${analytics.completedLabOrdersToday} completed today`,
      icon: BeakerIcon,
      color: 'bg-orange-500',
      trend: analytics.pendingLabOrders > 10 ? 'down' : 'up',
    },
  ];

  const revenueCards = [
    { title: "Today's Revenue", value: analytics.revenueToday, color: 'text-green-600' },
    { title: 'This Week', value: analytics.revenueThisWeek, color: 'text-blue-600' },
    { title: 'This Month', value: analytics.revenueThisMonth, color: 'text-purple-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
      </div>

      {/* Main Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => (
          <Card key={stat.title}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.subValue}</p>
              </div>
              <div className={`${stat.color} p-3 rounded-lg text-white`}>
                <stat.icon className="h-8 w-8" />
              </div>
            </div>
            {stat.trend !== 'neutral' && (
              <div className="mt-2 flex items-center">
                {stat.trend === 'up' ? (
                  <ArrowTrendingUpIcon className="h-4 w-4 text-green-500" />
                ) : (
                  <ArrowTrendingDownIcon className="h-4 w-4 text-red-500" />
                )}
              </div>
            )}
          </Card>
        ))}
      </div>

      {/* Revenue Overview */}
      <Card title="Revenue Overview">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {revenueCards.map((rev) => (
            <div key={rev.title} className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-500">{rev.title}</p>
              <p className={`text-2xl font-bold ${rev.color}`}>
                {formatCurrency(rev.value)}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Department Stats */}
      <Card title="Department Performance">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Department
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Doctors
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Today's Appts
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Monthly Appts
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Monthly Revenue
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {analytics.departmentStats.map((dept) => (
                <tr key={dept.departmentId} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {dept.departmentName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {dept.doctorCount}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {dept.appointmentsToday}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {dept.totalAppointmentsThisMonth}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                    {formatCurrency(dept.revenueThisMonth)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Appointment Trend */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Appointment Trend (Last 7 Days)">
          <div className="space-y-2">
            {Object.entries(analytics.appointmentTrend).map(([date, count]) => (
              <div key={date} className="flex items-center">
                <span className="w-16 text-sm text-gray-500">{date}</span>
                <div className="flex-1 mx-2">
                  <div
                    className="bg-blue-500 h-6 rounded"
                    style={{
                      width: `${Math.max(5, (count / Math.max(...Object.values(analytics.appointmentTrend), 1)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="w-12 text-sm text-gray-900 text-right">{count}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Revenue Trend (Last 7 Days)">
          <div className="space-y-2">
            {Object.entries(analytics.revenueTrend).map(([date, amount]) => (
              <div key={date} className="flex items-center">
                <span className="w-16 text-sm text-gray-500">{date}</span>
                <div className="flex-1 mx-2">
                  <div
                    className="bg-green-500 h-6 rounded"
                    style={{
                      width: `${Math.max(5, (amount / Math.max(...Object.values(analytics.revenueTrend), 1)) * 100)}%`,
                    }}
                  />
                </div>
                <span className="w-24 text-sm text-gray-900 text-right">
                  {formatCurrency(amount)}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Staff Overview */}
      <Card title="Staff Overview">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-blue-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-blue-600">{analytics.totalDoctors}</p>
            <p className="text-sm text-gray-500">Total Doctors</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-green-600">{analytics.activeDoctors}</p>
            <p className="text-sm text-gray-500">Active Doctors</p>
          </div>
          <div className="p-4 bg-purple-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-purple-600">{analytics.totalLabTechnicians}</p>
            <p className="text-sm text-gray-500">Lab Technicians</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg text-center">
            <p className="text-3xl font-bold text-orange-600">{analytics.totalAdminStaff}</p>
            <p className="text-sm text-gray-500">Admin Staff</p>
          </div>
        </div>
      </Card>

      {/* Appointment Status Today */}
      <Card title="Today's Appointment Status">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="p-4 bg-gray-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-gray-900">{analytics.totalAppointmentsToday}</p>
            <p className="text-sm text-gray-500">Total</p>
          </div>
          <div className="p-4 bg-green-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-green-600">{analytics.completedAppointmentsToday}</p>
            <p className="text-sm text-gray-500">Completed</p>
          </div>
          <div className="p-4 bg-yellow-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-yellow-600">{analytics.pendingAppointmentsToday}</p>
            <p className="text-sm text-gray-500">Pending</p>
          </div>
          <div className="p-4 bg-red-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-red-600">{analytics.cancelledAppointmentsToday}</p>
            <p className="text-sm text-gray-500">Cancelled</p>
          </div>
          <div className="p-4 bg-orange-50 rounded-lg text-center">
            <p className="text-2xl font-bold text-orange-600">{analytics.noShowAppointmentsToday}</p>
            <p className="text-sm text-gray-500">No Show</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
