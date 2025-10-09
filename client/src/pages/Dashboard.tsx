import {
  BarChart as BarChartIcon,
  CheckCircle,
  ShoppingCart,
  FileText,
  TrendingUp,
} from "lucide-react";
import { useAuthStore } from "../stores/authStore";
import { dashboardService } from "../services/dashboardService";
import LoadingSkeleton from "../components/LoadingSkeleton";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { useFetch } from "../hooks";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

interface DashboardStats {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  totalProducts: number;
  totalPosts: number;
  totalEvents: number;
  totalUrls: number;
  recentTasks: Array<{
    _id: string;
    title: string;
    status: string;
    dueDate?: string;
  }>;
}

const Dashboard = () => {
  const { user } = useAuthStore();

  const { data: stats, isLoading } = useFetch<DashboardStats>({
    fetchFn: dashboardService.getStats,
    dependencies: [],
  });

  const statCards = [
    {
      icon: CheckCircle,
      label: "Total Tasks",
      value: stats?.totalTasks || 0,
      color: "bg-blue-500",
      bgColor: "bg-blue-100",
    },
    {
      icon: ShoppingCart,
      label: "Products",
      value: stats?.totalProducts || 0,
      color: "bg-green-500",
      bgColor: "bg-green-100",
    },
    {
      icon: FileText,
      label: "Blog Posts",
      value: stats?.totalPosts || 0,
      color: "bg-purple-500",
      bgColor: "bg-purple-100",
    },
    {
      icon: TrendingUp,
      label: "Events",
      value: stats?.totalEvents || 0,
      color: "bg-orange-500",
      bgColor: "bg-orange-100",
    },
  ];

  // Chart data
  const taskChartData = {
    labels: ["Completed", "Pending", "In Progress"],
    datasets: [
      {
        label: "Tasks",
        data: [
          stats?.completedTasks || 0,
          stats?.pendingTasks || 0,
          (stats?.totalTasks || 0) -
            (stats?.completedTasks || 0) -
            (stats?.pendingTasks || 0),
        ],
        backgroundColor: [
          "rgba(34, 197, 94, 0.8)",
          "rgba(251, 191, 36, 0.8)",
          "rgba(59, 130, 246, 0.8)",
        ],
        borderColor: [
          "rgba(34, 197, 94, 1)",
          "rgba(251, 191, 36, 1)",
          "rgba(59, 130, 246, 1)",
        ],
        borderWidth: 2,
      },
    ],
  };

  const activityChartData = {
    labels: ["Tasks", "Products", "Posts", "Events", "URLs"],
    datasets: [
      {
        label: "Total Count",
        data: [
          stats?.totalTasks || 0,
          stats?.totalProducts || 0,
          stats?.totalPosts || 0,
          stats?.totalEvents || 0,
          stats?.totalUrls || 0,
        ],
        backgroundColor: "rgba(37, 99, 235, 0.8)",
        borderColor: "rgba(37, 99, 235, 1)",
        borderWidth: 2,
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Welcome back, {user?.username}!</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isLoading ? (
          <LoadingSkeleton count={4} type="card" />
        ) : (
          statCards.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="card-hover">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">
                      {stat.label}
                    </p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">
                      {stat.value}
                    </p>
                  </div>
                  <div className={`${stat.bgColor} p-4 rounded-lg`}>
                    <Icon
                      className={`${stat.color.replace("bg-", "text-")}`}
                      size={32}
                    />
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Tasks */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              Recent Tasks
            </h2>
            <BarChartIcon className="text-gray-400" size={24} />
          </div>
          <div className="space-y-3">
            {isLoading ? (
              <div className="text-center py-4 text-gray-500">Loading...</div>
            ) : stats && stats.recentTasks && stats.recentTasks.length > 0 ? (
              stats.recentTasks.slice(0, 5).map((task) => (
                <div
                  key={task._id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <CheckCircle
                    className={
                      task.status === "completed"
                        ? "text-green-500"
                        : task.status === "in-progress"
                          ? "text-blue-500"
                          : "text-gray-400"
                    }
                    size={20}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{task.title}</p>
                    <p className="text-sm text-gray-600">
                      {task.dueDate
                        ? `Due: ${new Date(task.dueDate).toLocaleDateString()}`
                        : "No due date"}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-center py-4 text-gray-500">No recent tasks</p>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Quick Actions
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <button className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all">
              <CheckCircle className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">New Task</p>
            </button>
            <button className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all">
              <FileText className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">New Post</p>
            </button>
            <button className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all">
              <ShoppingCart className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">New Product</p>
            </button>
            <button className="p-4 border-2 border-gray-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all">
              <TrendingUp className="text-primary-600 mb-2" size={24} />
              <p className="font-medium text-gray-900">New Event</p>
            </button>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Task Status Chart */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Task Distribution
          </h2>
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <p className="text-gray-500">Loading chart...</p>
            </div>
          ) : stats && stats.totalTasks > 0 ? (
            <div className="h-64">
              <Doughnut
                data={taskChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      position: "bottom",
                    },
                  },
                }}
              />
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center bg-gray-50 rounded-lg">
              <p className="text-gray-500">No task data available</p>
            </div>
          )}
        </div>

        {/* Activity Overview Chart */}
        <div className="card">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Activity Overview
          </h2>
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <p className="text-gray-500">Loading chart...</p>
            </div>
          ) : (
            <div className="h-64">
              <Bar
                data={activityChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: {
                      display: false,
                    },
                  },
                  scales: {
                    y: {
                      beginAtZero: true,
                      ticks: {
                        precision: 0,
                      },
                    },
                  },
                }}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
