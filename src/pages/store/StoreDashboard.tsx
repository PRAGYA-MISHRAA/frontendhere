import React from "react";
import {
  Paper,
  Typography,
  Button,
  Avatar,
  Box,
  Card,
  Chip,
  Divider,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  alpha,
  LinearProgress,
  IconButton,
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import {
  AddCircle as AddCircleIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  ShoppingCart as ShoppingCartIcon,
  PendingActions as PendingActionsIcon,
  CheckCircle as CheckCircleIcon,
  LocalShipping as LocalShippingIcon,
  ArrowForward as ArrowForwardIcon,
  Refresh as RefreshIcon,
  Receipt as ReceiptIcon,
  AccessTime as AccessTimeIcon,
} from "@mui/icons-material";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { useStore } from "../../context/StoreContext";
import { useAuth } from "../../context/AuthContext";

export default function StoreDashboard() {
  const { getStoreStats, storeOrders } = useStore();
  const { user } = useAuth();
  const navigate = useNavigate();

  const stats = getStoreStats();

  const monthlyData = [
    { month: "Jan", value: 450000, target: 400000 },
    { month: "Feb", value: 520000, target: 450000 },
    { month: "Mar", value: 610000, target: 500000 },
    { month: "Apr", value: 480000, target: 550000 },
    { month: "May", value: 780000, target: 600000 },
    { month: "Jun", value: 890000, target: 650000 },
  ];

  const statusDistribution = [
    { name: "Pending", value: stats.pending, color: "#ffc107" },
    { name: "Approved", value: stats.approved, color: "#4caf50" },
    { name: "Processing", value: stats.processing, color: "#2196f3" },
    { name: "Completed", value: stats.completed, color: "#9c27b0" },
    { name: "Declined", value: stats.declined, color: "#f44336" },
  ].filter((i) => i.value > 0);

  const recentOrders = [...storeOrders]
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
    )
    .slice(0, 5);

  const formatCurrency = (v: number) =>
    v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : `₹${v.toLocaleString()}`;

  const getTimeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1400, mx: "auto" }}>
      {/* KPI CARDS */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "repeat(2,1fr)", sm: "repeat(4,1fr)" },
          gap: 2,
          mb: 3,
        }}
      >
        {[
          {
            label: "Total Orders",
            value: stats.total,
            icon: <ShoppingCartIcon />,
            color: "#667eea",
            bg: "#f0f4ff",
          },
          {
            label: "Pending",
            value: stats.pending,
            icon: <PendingActionsIcon />,
            color: "#ff9800",
            bg: "#fff8e1",
          },
          {
            label: "Processing",
            value: stats.processing,
            icon: <LocalShippingIcon />,
            color: "#2196f3",
            bg: "#e3f2fd",
          },
          {
            label: "Completed",
            value: stats.completed,
            icon: <CheckCircleIcon />,
            color: "#4caf50",
            bg: "#e8f5e9",
          },
        ].map((stat, i) => (
          <Card key={i} sx={{ p: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  borderRadius: 1.5,
                  bgcolor: stat.bg,
                  color: stat.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {stat.icon}
              </Box>
              <Chip
                size="small"
                label="+12%"
                sx={{
                  bgcolor: alpha("#4caf50", 0.1),
                  color: "#4caf50",
                  fontSize: "0.65rem",
                }}
              />
            </Box>
            <Typography variant="h5" fontWeight={700}>
              {stat.value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {stat.label}
            </Typography>
          </Card>
        ))}
      </Box>

      {/* CHARTS */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" },
          gap: 3,
          mb: 3,
        }}
      >
        {/* AREA CHART */}
        <Paper sx={{ p: 2.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
            <Typography fontWeight={700}>Order Trends</Typography>
            <IconButton size="small">
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Box>

          <Box sx={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis tickFormatter={(v) => `₹${v / 1000}K`} />
                <Tooltip
                  formatter={(value) => [
                    `₹${(value ?? 0).toLocaleString()}`,
                    "Revenue",
                  ]}
                />
                <Area
                  dataKey="value"
                  stroke="#667eea"
                  fill="rgba(102,126,234,0.3)"
                />
                <Area
                  dataKey="target"
                  stroke="#4caf50"
                  fill="rgba(76,175,80,0.2)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </Box>
        </Paper>

        {/* PIE */}
        <Paper sx={{ p: 2.5 }}>
          <Typography fontWeight={700} mb={1}>
            Order Status
          </Typography>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={statusDistribution}
                dataKey="value"
                innerRadius={50}
                outerRadius={70}
              >
                {statusDistribution.map((s, i) => (
                  <Cell key={i} fill={s.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Paper>
      </Box>

      {/* RECENT ORDERS */}
      <Paper sx={{ p: 2.5 }}>
        <Typography fontWeight={700} mb={2}>
          Recent Orders
        </Typography>
        <List>
          {recentOrders.map((o) => (
            <ListItem
              key={o.id}
              sx={{
                bgcolor: "grey.50",
                mb: 1,
                borderRadius: 1.5,
                cursor: "pointer",
              }}
              onClick={() => navigate(`/store/order/${o.id}`)}
            >
              <ListItemAvatar>
                <Avatar>
                  <ReceiptIcon fontSize="small" />
                </Avatar>
              </ListItemAvatar>
              <ListItemText
                primary={o.orderNumber}
                secondary={o.clientName}
              />
              <Box textAlign="right">
                <Typography fontWeight={600}>
                  {formatCurrency(o.orderValue)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  <AccessTimeIcon sx={{ fontSize: 12 }} />{" "}
                  {getTimeAgo(o.createdAt)}
                </Typography>
              </Box>
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
}
