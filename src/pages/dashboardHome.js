import React, { useEffect, useState } from "react";
import axios from "axios";
import { Pie, Line } from "react-chartjs-2";
import { ShoppingCart, Users } from "lucide-react";

import {
  Chart as ChartJS,
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import AdminLayout from "./adminLayout";

const API_URL = process.env.REACT_APP_API_URL;

ChartJS.register(
  ArcElement,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend
);

const AdminOrderStats = () => {
  const [stats, setStats] = useState(null);
  const [guestOrderCount, setGuestOrderCount] = useState(0);
  const [showCharts, setShowCharts] = useState(false);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get(`${API_URL}/api/admin/overview`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const data = response.data;

        // Count guest orders from stats.ordersByStatus
        const guestOrderTotal = data.ordersByStatus
          .filter((o) => o.type === "GUEST_ORDER")
          .reduce((acc, cur) => acc + cur.count, 0);

        setStats(data);
        setGuestOrderCount(guestOrderTotal);

        setTimeout(() => {
          setShowCharts(true);
        }, 300);
      } catch (error) {
        console.error("Error fetching admin stats:", error);
      }
    };

    fetchStats();
  }, []);

  if (!stats) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-red-500 border-solid"></div>
      </div>
    );
  }

  // Aggregate Pie Data: PENDING and PAID only (user + guest combined)
  const statusCountMap = {
    PENDING: 0,
    PAID: 0,
  };

  stats.ordersByStatus.forEach((entry) => {
    if (entry.status === "PENDING" || entry.status === "PAID") {
      statusCountMap[entry.status] += entry.count;
    }
  });

  const pieData = {
    labels: ["Pending", "Paid"],
    datasets: [
      {
        label: "# of Orders",
        data: [statusCountMap["PENDING"], statusCountMap["PAID"]],
        backgroundColor: ["#FFCE56", "#4bc0c0"],
      },
    ],
  };

  // Prepare Line Chart Data (totalOrders per date)
  const lineData = {
    labels: stats.ordersOverTime.map((d) => d.date),
    datasets: [
      {
        label: "Total Orders",
        data: stats.ordersOverTime.map((d) => d.totalOrders),
        fill: false,
        borderColor: "#4bc0c0",
        tension: 0.4,
      },
    ],
  };

  return (
    <AdminLayout>
      <div className="p-6">
        <h2 className="text-2xl font-semibold mb-4 mt-12">Order Analytics</h2>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mb-8">
          {[
            {
              title: "Total Orders",
              value: stats.totalOrders,
              icon: <ShoppingCart size={24} />,
            },
            {
              title: "Total Guest Orders",
              value: guestOrderCount,
              icon: <ShoppingCart size={24} />,
            },
            {
              title: "Total Customers",
              value: stats.totalUsers,
              icon: <Users size={24} />,
            },
          ].map((item, index) => (
            <div
              key={index}
              className="bg-white p-6 rounded-lg shadow-md transition-all duration-300 hover:scale-105 hover:shadow-lg hover:bg-gradient-to-r hover:from-red-400 hover:to-red-600 hover:text-white"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-500 hover:text-white">{item.title}</p>
                  <h3 className="text-2xl font-bold">{item.value}</h3>
                </div>
                <div className="bg-gray-100 p-3 rounded-full transition-all duration-300 hover:bg-opacity-80 hover:bg-red-300">
                  {item.icon}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts */}
        {showCharts && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded shadow">
              <h3 className="text-lg font-bold mb-2">Orders by Status</h3>
              <Pie data={pieData} />
            </div>
            <div className="bg-white p-4 rounded shadow">
              <h3 className="text-lg font-bold mb-2">Orders Over Time</h3>
              <Line data={lineData} />
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminOrderStats;
