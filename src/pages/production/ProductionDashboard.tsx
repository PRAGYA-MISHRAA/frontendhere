import React from "react";
import {
  Paper,
  Typography,
  Button,
  Box,
  Card,
  Chip,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  LinearProgress,
  alpha,
  Divider,
  Tooltip as MuiTooltip,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { DateTime } from 'luxon';

import {
  LocalShipping,
  CheckCircle,
  AccessTime,
  TrendingUp,
  TrendingDown,
  PlayCircle,
  Factory,
  ArrowForward,
  Receipt,
  InfoOutlined,
} from "@mui/icons-material";

import { useProduction } from "../../context/ProductionContext";
import { ProductionStage } from "../../types/OrderType";
import { useAuth } from "../../context/AuthContext";

export default function ProductionDashboard() {
  const { productionOrders = [], getProductionStats } = useProduction();
  const stats = getProductionStats();
  const { user } = useAuth();
  const navigate = useNavigate();

  const orders = productionOrders;

  const stageLabels: ProductionStage[] = [
    "Dyeing/Printing",
    "Embroidery",
    "Cutting",
    "Stitching",
    "Finishing & QC",
    "Inventory Inward",
    "Dispatch",
    "Completed"
  ];

  const getStageColor = (stage: string) => {
    const map: Record<string, string> = {
      "Dyeing/Printing": "#8b5cf6",
      Embroidery: "#3b82f6",
      Cutting: "#10b981",
      Stitching: "#f59e0b",
      "Finishing & QC": "#ef4444",
      "Inventory Inward": "#6366f1",
      Dispatch: "#0ea5e9",
      Completed: "#16a34a"
    };
    return map[stage] || "#6b7280";
  };

  const stageCounts = stageLabels.map(stage => ({
    stage: stage.length > 10 ? stage.substring(0, 10) + '...' : stage,
    fullName: stage,
    count: orders.filter(o => o.productionStage === stage).length,
    color: getStageColor(stage)
  }));

  const activeOrders = orders.filter(o => o.productionStage !== "Completed").length;
  const completedOrdersList = orders.filter(o => o.productionStage === "Completed");
  const completedOrders = completedOrdersList.length;
  const dispatchReadyOrders = orders.filter(o => o.productionStage === "Inventory Inward").length;

  // Timezone-aware parsing helper using date-fns-tz
  const STORE_TIMEZONE = 'UTC'; // change this to your store timezone, e.g. 'Asia/Kolkata'
  const parseToUtc = (dateStr?: string | null) => {
    if (!dateStr) return null;
    // Use Luxon to parse robustly and convert to JS Date in UTC
    try {
      // If string contains timezone offset or 'Z', Luxon will parse it correctly
      const dt = DateTime.fromISO(dateStr, { setZone: true });
      if (dt.isValid) return dt.toUTC().toJSDate();
      // Otherwise parse as in the store timezone
      const dtLocal = DateTime.fromFormat(dateStr, "yyyy-MM-dd'T'HH:mm:ss", { zone: STORE_TIMEZONE });
      if (dtLocal.isValid) return dtLocal.toUTC().toJSDate();
      // Last resort: native Date
      const fallback = new Date(dateStr);
      return isNaN(fallback.getTime()) ? null : fallback;
    } catch (e) {
      const fallback = new Date(dateStr);
      return isNaN(fallback.getTime()) ? null : fallback;
    }
  };

  // SLA-based on-time calculation (includes simple prediction for active orders):
  // - Use `deliveryDate` if present, otherwise `requestedDelivery` as the deadline.
  // - For completed orders, prefer the timestamp when the 'Completed' stage started (stageHistory entry);
  //   fallback to `updatedAt` or `createdAt`.
  // - Include active orders (not Completed) as predicted on-time if current time <= deadline.
  const completedConsidered = completedOrdersList.filter(o => !!(o.deliveryDate || o.requestedDelivery));
  const activeConsidered = orders.filter(o => o.productionStage !== 'Completed' && !!(o.deliveryDate || o.requestedDelivery));

  const completedOnTime = completedConsidered.filter(o => {
    const deadlineStr = o.deliveryDate || o.requestedDelivery;
    const completedHistory = Array.isArray(o.stageHistory) ? o.stageHistory.slice().reverse().find(h => h.stage === 'Completed') : undefined;
    const completedAtStr = completedHistory?.startedAt || o.updatedAt || o.createdAt;
    const deadlineDate = parseToUtc(deadlineStr);
    const completedAt = parseToUtc(completedAtStr);
    if (!deadlineDate || !completedAt) return false;
    return completedAt.getTime() <= deadlineDate.getTime();
  }).length;

  const activePredictedOnTime = activeConsidered.filter(o => {
    const deadlineStr = o.deliveryDate || o.requestedDelivery;
    const deadlineDate = parseToUtc(deadlineStr);
    if (!deadlineDate) return false;
    // predicted on-time if now (UTC) is before or on the deadline
    const nowUtc = new Date();
    return nowUtc.getTime() <= deadlineDate.getTime();
  }).length;

  const totalConsidered = completedConsidered.length + activeConsidered.length;
  const onTimeRate = totalConsidered === 0 ? 0 : Math.round(((completedOnTime + activePredictedOnTime) / totalConsidered) * 100);

  const recentOrders = orders.slice(0, 5);

  const quickActions = [
    { label: 'Production Board', icon: <PlayCircle />, path: '/production/board', color: '#1976d2', description: 'View Kanban board' },
    { label: 'All Orders', icon: <Receipt />, path: '/production/orders', color: '#4caf50', description: 'See all orders' },
    { label: 'Inventory', icon: <Factory />, path: '/production/inventory', color: '#ff9800', description: 'Manage stock' },
    { label: 'Shipping', icon: <LocalShipping />, path: '/production/shipping', color: '#9c27b0', description: `${dispatchReadyOrders} ready` },
  ];

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* Production welcome banner removed per user request */}

      {/* QUICK STATS */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 2, mb: 3 }}>
        {[
          { label: "In Production", value: activeOrders, icon: <AccessTime />, color: '#1976d2', bgColor: '#e3f2fd', trend: '+12%', trendUp: true },
          { label: "On-Time Rate", value: `${onTimeRate}%`, icon: <CheckCircle />, color: '#4caf50', bgColor: '#e8f5e9', trend: '+5%', trendUp: true },
          { label: "Completed", value: completedOrders, icon: <CheckCircle />, color: '#9c27b0', bgColor: '#f3e5f5', trend: '+3', trendUp: true },
          { label: "Ready to Ship", value: dispatchReadyOrders, icon: <LocalShipping />, color: '#ff9800', bgColor: '#fff8e1', trend: '-2', trendUp: false },
        ].map((stat, index) => (
          <Card key={index} elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', cursor: 'pointer', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 4px 12px rgba(0,0,0,0.08)' } }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1.5 }}>
              <Box sx={{ width: 40, height: 40, borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: stat.bgColor, color: stat.color }}>
                {stat.icon}
              </Box>
              <Chip
                size="small"
                icon={stat.trendUp ? <TrendingUp sx={{ fontSize: 12 }} /> : <TrendingDown sx={{ fontSize: 12 }} />}
                label={stat.trend}
                sx={{ height: 22, fontSize: '0.65rem', fontWeight: 600, bgcolor: stat.trendUp ? alpha('#4caf50', 0.1) : alpha('#f44336', 0.1), color: stat.trendUp ? '#4caf50' : '#f44336', '& .MuiChip-icon': { color: 'inherit' } }}
              />
            </Box>
            <Typography variant="h4" fontWeight={700} sx={{ mb: 0.5, fontSize: { xs: '1.5rem', sm: '2rem' } }}>{stat.value}</Typography>
            {stat.label === 'On-Time Rate' ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
                <MuiTooltip title="On-Time Rate counts completed orders finished by their delivery deadline, plus active orders predicted on-time if their deadline is in the future.">
                  <InfoOutlined sx={{ fontSize: 14, color: 'text.secondary' }} />
                </MuiTooltip>
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">{stat.label}</Typography>
            )}
          </Card>
        ))}
      </Box>

      {/* QUICK ACTIONS */}
      <Paper elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>Quick Actions</Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', sm: 'repeat(4, 1fr)' }, gap: 2 }}>
          {quickActions.map((action, index) => (
            <Card key={index} elevation={0} sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider', cursor: 'pointer', transition: 'all 0.2s', '&:hover': { borderColor: action.color, bgcolor: alpha(action.color, 0.04) } }} onClick={() => navigate(action.path)}>
              <Box sx={{ width: 36, height: 36, borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: alpha(action.color, 0.1), color: action.color, mb: 1 }}>
                {action.icon}
              </Box>
              <Typography variant="body2" fontWeight={600} sx={{ mb: 0.5 }}>{action.label}</Typography>
              <Typography variant="caption" color="text.secondary">{action.description}</Typography>
            </Card>
          ))}
        </Box>
      </Paper>

      {/* PIPELINE & CHARTS */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 3, mb: 3 }}>
        {/* Stage Load Chart */}
        <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle1" fontWeight={700} mb={0.5}>Production Pipeline</Typography>
          <Typography variant="caption" color="text.secondary">Orders by stage</Typography>
          <Box sx={{ height: 250, mt: 2 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageCounts} layout="vertical">
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis type="category" dataKey="stage" tick={{ fontSize: 10 }} width={80} />
                <Tooltip formatter={(value) => [value, 'Orders']} />
                <Bar dataKey="count" fill="#1976d2" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Box>
        </Paper>

        {/* Stage Distribution */}
        <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
          <Typography variant="subtitle1" fontWeight={700} mb={0.5}>Stage Distribution</Typography>
          <Typography variant="caption" color="text.secondary">Current breakdown</Typography>
          {stageCounts.filter(s => s.count > 0).length > 0 ? (
            <>
              <Box sx={{ height: 160, display: 'flex', justifyContent: 'center', mt: 2 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={stageCounts.filter(s => s.count > 0)} cx="50%" cy="50%" innerRadius={45} outerRadius={65} paddingAngle={3} dataKey="count">
                      {stageCounts.map((s, i) => (<Cell key={`cell-${i}`} fill={s.color} />))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Divider sx={{ my: 2 }} />
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {stageCounts.filter(s => s.count > 0).slice(0, 5).map((item, index) => (
                  <Box key={index} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: item.color }} />
                      <Typography variant="caption">{item.fullName}</Typography>
                    </Box>
                    <Typography variant="caption" fontWeight={600}>{item.count}</Typography>
                  </Box>
                ))}
              </Box>
            </>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography color="text.secondary">No orders in pipeline</Typography>
            </Box>
          )}
        </Paper>
      </Box>

      {/* RECENT ORDERS & PERFORMANCE */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: 3 }}>
        {/* Recent Orders */}
        <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="subtitle1" fontWeight={700}>Recent Orders</Typography>
              <Typography variant="caption" color="text.secondary">Latest production activity</Typography>
            </Box>
            <Button endIcon={<ArrowForward />} onClick={() => navigate('/production/orders')} size="small">View All</Button>
          </Box>
          {recentOrders.length > 0 ? (
            <List disablePadding>
              {recentOrders.map((order, index) => (
                <ListItem key={order.id} sx={{ px: 1.5, py: 1, borderRadius: 1.5, mb: 0.5, bgcolor: 'grey.50', cursor: 'pointer', '&:hover': { bgcolor: 'grey.100' } }} onClick={() => navigate(`/production/order/${order.id}`)}>
                  <ListItemAvatar sx={{ minWidth: 40 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: alpha(getStageColor(order.productionStage), 0.1), color: getStageColor(order.productionStage) }}>
                      <Factory sx={{ fontSize: 16 }} />
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={<Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}><Typography variant="body2" fontWeight={600}>{order.orderNumber}</Typography><Chip size="small" label={order.productionStage} sx={{ height: 18, fontSize: '0.6rem', fontWeight: 600, bgcolor: alpha(getStageColor(order.productionStage), 0.1), color: getStageColor(order.productionStage) }} /></Box>}
                    secondary={<Typography variant="caption" color="text.secondary">{order.clientName}</Typography>}
                  />
                  <Typography variant="body2" fontWeight={600}>₹{order.orderValue?.toLocaleString()}</Typography>
                </ListItem>
              ))}
            </List>
          ) : (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Factory sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
              <Typography color="text.secondary" variant="body2">No orders in production</Typography>
            </Box>
          )}
        </Paper>

        {/* Performance */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)', color: 'white' }}>
            <Typography variant="body2" sx={{ opacity: 0.9, mb: 1 }}>Total Orders</Typography>
            <Typography variant="h4" fontWeight={700} mb={0.5}>{orders.length}</Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              <TrendingUp sx={{ fontSize: 14 }} />
              <Typography variant="caption" sx={{ opacity: 0.9 }}>+18% this month</Typography>
            </Box>
          </Paper>

          <Paper elevation={0} sx={{ p: 2.5, borderRadius: 2, border: '1px solid', borderColor: 'divider', flex: 1 }}>
            <Typography variant="body2" fontWeight={700} mb={2}>Production Efficiency</Typography>
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="caption" color="text.secondary">On-Time Delivery</Typography>
                <Typography variant="caption" fontWeight={600}>{onTimeRate}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={onTimeRate} sx={{ height: 6, borderRadius: 3, bgcolor: 'grey.200', '& .MuiLinearProgress-bar': { bgcolor: '#4caf50' } }} />
            </Box>
            <Box sx={{ mb: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="caption" color="text.secondary">Completion Rate</Typography>
                <Typography variant="caption" fontWeight={600}>{orders.length > 0 ? Math.round((completedOrders / orders.length) * 100) : 0}%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={orders.length > 0 ? (completedOrders / orders.length) * 100 : 0} sx={{ height: 6, borderRadius: 3, bgcolor: 'grey.200', '& .MuiLinearProgress-bar': { bgcolor: '#1976d2' } }} />
            </Box>
            <Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="caption" color="text.secondary">Quality Pass Rate</Typography>
                <Typography variant="caption" fontWeight={600}>94%</Typography>
              </Box>
              <LinearProgress variant="determinate" value={94} sx={{ height: 6, borderRadius: 3, bgcolor: 'grey.200', '& .MuiLinearProgress-bar': { bgcolor: '#9c27b0' } }} />
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}
