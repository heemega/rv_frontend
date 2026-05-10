import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from "recharts";

const COLORS = [
  "#0088FE",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#8884D8",
  "#82CA9D",
];

// Helper to convert currency code to symbol
const getCurrencySymbol = (code: string): string => {
  const symbols: Record<string, string> = {
    usd: "$",
    eur: "€",
    gbp: "£",
    jpy: "¥",
    cad: "C$",
    aud: "A$",
  };
  return symbols[code?.toLowerCase()] || code?.toUpperCase() || "€";
};

const AdminAnalytics = () => {
  const [mrr, setMrr] = useState<any>(null);
  const [users, setUsers] = useState<any>(null);
  const [subscribed, setSubscribed] = useState<number | null>(null);
  const [geo, setGeo] = useState<any[]>([]);
  const [activeByOrg, setActiveByOrg] = useState<Record<string, number> | null>(
    null
  );

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [mrrRes, usersRes, subRes, geoRes, activeRes] = await Promise.all(
          [
            axios.get(`${import.meta.env.VITE_BASE_URL}/admin/analytics/mrr`, {
              headers,
            }),
            axios.get(
              `${import.meta.env.VITE_BASE_URL}/admin/analytics/users`,
              { headers }
            ),
            axios.get(
              `${import.meta.env.VITE_BASE_URL}/admin/analytics/subscribed`,
              { headers }
            ),
            axios.get(`${import.meta.env.VITE_BASE_URL}/admin/analytics/geo`, {
              headers,
            }),
            axios.get(
              `${import.meta.env.VITE_BASE_URL}/admin/analytics/active`,
              { headers }
            ),
          ]
        );
        setMrr(mrrRes.data.data);
        setUsers(usersRes.data.data);
        setSubscribed(subRes.data.data.subscribedUsers);

        // Debug logging
        console.log("Geo response:", geoRes.data);
        console.log("Active response:", activeRes.data);

        setGeo(geoRes.data.data || []);
        setActiveByOrg(activeRes.data.data?.activeByOrg || {});
      } catch (error) {
        console.error("Error fetching analytics:", error);
      }
    };
    fetchAll();
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold mb-6">Admin Analytics Dashboard</h1>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="p-6 bg-white rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="text-sm text-gray-600 font-medium">
            Monthly Recurring Revenue
          </div>
          <div className="text-3xl font-bold mt-2">
            {mrr
              ? `${getCurrencySymbol(
                  mrr.currency
                )} ${mrr.mrr?.toLocaleString()}`
              : "—"}
          </div>
          <div className="text-xs text-gray-500 mt-2">
            MoM Growth:{" "}
            <span
              className={
                mrr?.growth && mrr.growth > 0
                  ? "text-green-600"
                  : "text-red-600"
              }
            >
              {mrr?.growth ?? "—"}%
            </span>
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg shadow-md border-l-4 border-green-500">
          <div className="text-sm text-gray-600 font-medium">Total Users</div>
          <div className="text-3xl font-bold mt-2">
            {users?.totalUsers?.toLocaleString() ?? "—"}
          </div>
          <div className="text-xs text-gray-500 mt-2">
            This month: +{users?.thisMonth ?? 0} ({users?.growthRate ?? "—"}%
            growth)
          </div>
        </div>

        <div className="p-6 bg-white rounded-lg shadow-md border-l-4 border-purple-500">
          <div className="text-sm text-gray-600 font-medium">
            Subscribed Users
          </div>
          <div className="text-3xl font-bold mt-2">
            {subscribed?.toLocaleString() ?? "—"}
          </div>
          <div className="text-xs text-gray-500 mt-2">Active subscriptions</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Users by Country - Bar Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Users by Country</h3>
          {geo && geo.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={geo}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="country" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="count" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-gray-500 text-center py-8">
              No data available
            </div>
          )}
        </div>

        {/* Active Users by Organization - Pie Chart */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">
            Active Users by Organization
          </h3>
          {activeByOrg && Object.keys(activeByOrg).length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={Object.entries(activeByOrg).map(([org, count]) => ({
                    name: org,
                    value: count as number,
                  }))}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }: any) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {Object.entries(activeByOrg).map((_, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-gray-500 text-center py-8">
              No active users
            </div>
          )}
        </div>
      </div>

      {/* Table Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users by Country - Table */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">
            Geographic Distribution
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-2 px-2">Country</th>
                  <th className="text-right py-2 px-2">Users</th>
                </tr>
              </thead>
              <tbody>
                {geo && geo.length > 0 ? (
                  geo.slice(0, 10).map((g: any) => (
                    <tr key={g.country} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-2">{g.country || "Unknown"}</td>
                      <td className="text-right py-2 px-2 font-medium">
                        {g.count}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={2} className="text-gray-500 text-center py-4">
                      No data
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active Users by Organization - Table */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Organization Activity</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b">
                <tr>
                  <th className="text-left py-2 px-2">Organization</th>
                  <th className="text-right py-2 px-2">Active Users</th>
                </tr>
              </thead>
              <tbody>
                {activeByOrg && Object.keys(activeByOrg).length > 0 ? (
                  Object.entries(activeByOrg)
                    .sort(([, a], [, b]) => (b as number) - (a as number))
                    .map(([org, cnt]) => (
                      <tr key={org} className="border-b hover:bg-gray-50">
                        <td className="py-2 px-2">{org}</td>
                        <td className="text-right py-2 px-2 font-medium">
                          {cnt}
                        </td>
                      </tr>
                    ))
                ) : (
                  <tr>
                    <td colSpan={2} className="text-gray-500 text-center py-4">
                      No active users
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
