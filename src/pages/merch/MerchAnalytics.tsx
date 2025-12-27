import { 
  Box, 
  Typography, 
  Paper, 
  Card, 
  CardContent,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button
} from "@mui/material";
import { 
  TrendingUp,
  TrendingDown,
  Download,
  CalendarToday
} from "@mui/icons-material";
import { useOrders } from "../../context/OrderContext";
import { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

export default function MerchAnalytics() {
  const { orders } = useOrders();
  const [timeRange, setTimeRange] = useState("month"); // week | month | quarter

  const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  const filteredOrders = useMemo(() => {
    const now = new Date();
    let from: Date;
    if (timeRange === 'week') from = daysAgo(7);
    else if (timeRange === 'month') from = daysAgo(30);
    else from = daysAgo(90);
    return orders.filter(o => {
      const created = new Date(o.createdAt);
      return created >= from && created <= now;
    });
  }, [orders, timeRange]);

  // Status distribution from filtered orders
  const statusData = useMemo(() => ([
    { name: 'Pending', value: filteredOrders.filter(o => o.merchStatus === 'Pending').length },
    { name: 'Approved', value: filteredOrders.filter(o => o.merchStatus === 'Approved').length },
    { name: 'Discussion', value: filteredOrders.filter(o => o.merchStatus === 'Discussion').length },
    { name: 'Rejected', value: filteredOrders.filter(o => o.merchStatus === 'Rejected').length },
  ]), [filteredOrders]);

  const COLORS = ['#FFBB28', '#00C49F', '#0088FE', '#FF8042'];

  // Trend data by month label from filtered orders
  const trendData = useMemo(() => {
    const map = new Map<string, { month: string; orders: number; approval: number }>();
    filteredOrders.forEach(o => {
      const d = new Date(o.createdAt);
      const key = d.toLocaleString('en-US', { month: 'short' });
      const curr = map.get(key) || { month: key, orders: 0, approval: 0 };
      curr.orders += 1;
      if (o.merchStatus === 'Approved') curr.approval += 1;
      map.set(key, curr);
    });
    return Array.from(map.values()).map(x => ({ ...x, approval: x.orders ? Math.round((x.approval / x.orders) * 100) : 0 }));
  }, [filteredOrders]);

  // Category value from filtered orders
  const categoryData = useMemo(() => filteredOrders.reduce((acc: Array<{name: string, value: number}>, order) => {
    const category = order.category || 'Uncategorized';
    const orderValue = order.orderValue || 0;
    const existing = acc.find(item => item.name === category);
    if (existing) existing.value += orderValue; else acc.push({ name: category, value: orderValue });
    return acc;
  }, []), [filteredOrders]);

  const valueFormatter = (value: number | string | undefined) => {
    if (typeof value === 'number') return `₹${value.toLocaleString()}`;
    if (typeof value === 'string') {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) return `₹${numValue.toLocaleString()}`;
    }
    return '₹0';
  };

  return (
    <Box sx={{ p: 3 }}>

      {/* HEADER */}
      <Box sx={{ 
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        mb: 4
      }}>
        <Box>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#1a237e" }}>
            Performance Analytics
          </Typography>
          <Typography color="text.secondary">
            Advanced analytics and trend analysis
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 2 }}>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              value={timeRange}
              label="Time Range"
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="week">Weekly</MenuItem>
              <MenuItem value="month">Monthly</MenuItem>
              <MenuItem value="quarter">Quarterly</MenuItem>
            </Select>
          </FormControl>

          <Button startIcon={<Download />} variant="outlined">
            Export Data
          </Button>
        </Box>
      </Box>

      {/* TOP SECTION - 2 CHARTS SIDE BY SIDE */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          mb: 4,
          gridTemplateColumns: {
            xs: "1fr",
            md: "1fr 1fr"
          }
        }}
      >
        {/* STATUS DISTRIBUTION */}
        <Paper sx={{ p: 3, borderRadius: 3, height: 400 }}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
            Order Status Distribution
          </Typography>

          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={statusData}
                cx="50%"
                cy="50%"
                label={(entry) => `${entry.name}: ${entry.value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {statusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>

              <Tooltip />
              <Legend />

            </PieChart>
          </ResponsiveContainer>
        </Paper>

        {/* PERFORMANCE TREND */}
        <Paper sx={{ p: 3, borderRadius: 3, height: 400 }}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
            Performance Trend
          </Typography>

          <ResponsiveContainer width="100%" height="85%">
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="orders" stroke="#8884d8" activeDot={{ r: 6 }} />
              <Line type="monotone" dataKey="approval" stroke="#82ca9d" />
            </LineChart>
          </ResponsiveContainer>
        </Paper>

      </Box>

      {/* CATEGORY FULL WIDTH CHART */}
      <Box sx={{ display: "grid" }}>
        <Paper sx={{ p: 3, borderRadius: 3, height: 400 }}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
            Category Value Analysis
          </Typography>

          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip 
                formatter={(value: any) => [valueFormatter(value), 'Value']} 
              />
              <Legend />
              <Bar dataKey="value" fill="#1a237e" />
            </BarChart>
          </ResponsiveContainer>

        </Paper>
      </Box>

    </Box>
  );
}