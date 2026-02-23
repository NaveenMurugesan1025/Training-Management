import React from 'react';
import { useApp } from '../context/AppContext';
import { Card } from './FormComponents';
import { BookOpen, FileText, Clock, Users } from 'lucide-react';

export const Dashboard = () => {
  const { stats } = useApp();

  const statCards = [
    {
      label: 'Total Subjects',
      value: stats.totalSubjects,
      icon: BookOpen,
      color: 'bg-blue-500',
    },
    {
      label: 'Total Courses',
      value: stats.totalCourses,
      icon: FileText,
      color: 'bg-green-500',
    },
    {
      label: 'Total Batches',
      value: stats.totalBatches,
      icon: Clock,
      color: 'bg-purple-500',
    },
    {
      label: 'Total Students',
      value: stats.totalStudents,
      icon: Users,
      color: 'bg-orange-500',
    },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="flex flex-col items-center justify-center p-8">
              <div className={`${stat.color} p-4 rounded-full mb-4`}>
                <Icon size={32} className="text-white" />
              </div>
              <p className="text-gray-600 dark:text-gray-400 text-sm font-medium">
                {stat.label}
              </p>
              <p className="text-4xl font-bold text-gray-900 dark:text-white mt-2">
                {stat.value}
              </p>
            </Card>
          );
        })}
      </div>

      <Card className="mt-8">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Quick Stats
        </h3>
        <div className="space-y-3 text-gray-700 dark:text-gray-300">
          <p>
            <strong>Average Students per Batch:</strong>{' '}
            {stats.totalBatches > 0
              ? (stats.totalStudents / stats.totalBatches).toFixed(2)
              : 0}
          </p>
          <p>
            <strong>Average Subjects per Course:</strong>{' '}
            {stats.totalCourses > 0
              ? (stats.totalSubjects / stats.totalCourses).toFixed(2)
              : 0}
          </p>
          <p>
            <strong>System Status:</strong> <span className="text-green-600 dark:text-green-400">All Systems Operational</span>
          </p>
        </div>
      </Card>
    </div>
  );
};
