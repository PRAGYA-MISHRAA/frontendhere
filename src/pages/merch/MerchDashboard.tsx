import { useState, useMemo } from "react";
import { 
  Box, 
  Typography, 
  Paper, 
  Card, 
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  LinearProgress,
  alpha,
  useTheme,
} from "@mui/material";
import { 
  TrendingUp,
  TrendingDown,
  AccessTime,
  Warning,
  Visibility,
  Refresh,
  Store as StoreIcon,
  CalendarToday as CalendarIcon,
} from "@mui/icons-material";
import { useOrders } from "../../context/OrderContext";
import { useNavigate } from "react-router-dom";

import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend
} from "recharts";

export default function MerchDashboard() {

  const theme = useTheme();
  const navigate = useNavigate();
  const { orders, getMerchStats } = useOrders();

  const stats = getMerchStats();
  const [timeRange, setTimeRange] = useState<"today" | "week" | "month">("week");
  const [refreshTick, setRefreshTick] = useState<number>(0);

  // Helpers: compute time boundaries and filter orders by createdAt
  const startOfToday = () => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  };
  const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    let from: Date;
    if (timeRange === "today") {
      from = startOfToday();
    } else if (timeRange === "week") {
      from = daysAgo(7);
    } else {
      from = daysAgo(30);
    }
    return orders.filter(o => {
      const created = new Date(o.createdAt);
      return created >= from && created <= now;
    });
  }, [orders, timeRange, refreshTick]);

  // Metrics derived from filtered orders
  const pending = filteredOrders.filter(o => o.merchStatus === "Pending").length;
  const approved = filteredOrders.filter(o => o.merchStatus === "Approved").length;
  const rejected = filteredOrders.filter(o => o.merchStatus === "Rejected").length;
  const discussion = filteredOrders.filter(o => o.merchStatus === "Discussion").length;
  const total = filteredOrders.length;

  const totalValue = filteredOrders.reduce((a, o) => a + (o.orderValue ?? 0), 0);
  const approvedValue = filteredOrders
    .filter(o => o.merchStatus === "Approved")
    .reduce((a, o) => a + (o.orderValue ?? 0), 0);

  const pieData = [
    { name: "Pending", value: pending, color: theme.palette.warning.main },
    { name: "Approved", value: approved, color: theme.palette.success.main },
    { name: "Rejected", value: rejected, color: theme.palette.error.main },
    { name: "Discussion", value: discussion, color: theme.palette.info.main },
  ];

  const barData = [
    { status: "Pending", count: pending },
    { status: "Approved", count: approved },
    { status: "Rejected", count: rejected },
    { status: "Discussion", count: discussion },
  ];

  const avgProcessingTime = useMemo(() => {
    const approvedOrders = filteredOrders.filter(o => o.merchStatus === "Approved");
    if (approvedOrders.length === 0) return 0;
    const totalTime = approvedOrders.reduce((sum, order) => {
      const created = new Date(order.createdAt);
      const updated = new Date(order.updatedAt);
      return sum + (updated.getTime() - created.getTime());
    }, 0);
    return Math.floor(totalTime / approvedOrders.length / (1000 * 60 * 60 * 24));
  }, [filteredOrders]);

  const urgentOrders = useMemo(() => {
    return filteredOrders.filter(order => 
      (order.merchStatus === "Pending" || order.merchStatus === "Discussion") &&
      new Date(order.requestedDelivery) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    ).length;
  }, [filteredOrders]);

  const recentOrders = useMemo(() => {
    return [...filteredOrders]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 8);
  }, [filteredOrders]);

  const needsAttention = useMemo(() => {
    return filteredOrders
      .filter(order => 
        (order.merchStatus === "Pending" || order.merchStatus === "Discussion") &&
        new Date(order.requestedDelivery) < new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
      )
      .slice(0, 5);
  }, [filteredOrders]);

  const statusColors = {
    Pending: theme.palette.warning.main,
    Approved: theme.palette.success.main,
    Rejected: theme.palette.error.main,
    Discussion: theme.palette.info.main,
  } as const;

  const KpiCard = ({ title, value, change, icon: Icon, color }: any) => (
    <Card sx={{ height: "100%", borderRadius: 3, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
          <Box>
            <Typography color="text.secondary" variant="body2" fontWeight={500}>
              {title}
            </Typography>
            <Typography variant="h4" fontWeight={700} sx={{ mt: 1, color }}>
              {value}
            </Typography>
            {change !== undefined && (
              <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
                {change > 0 ? <TrendingUp fontSize="small" /> : <TrendingDown fontSize="small" />}
                <Typography variant="body2" color={change > 0 ? "success.main" : "error.main"}>
                  {Math.abs(change)}% from last period
                </Typography>
              </Box>
            )}
          </Box>
          <Box sx={{
              p: 1.5,
              borderRadius: 2,
              bgcolor: alpha(color, 0.1),
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}>
            <Icon sx={{ color }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ p: 3 }}>

      {/* Header */}
      <Box sx={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        mb: 4 
      }}>
        <Box>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#1a237e", mb: 0.5 }}>
            Merchandising Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Welcome back! Here's what's happening with your orders.
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          {(["today", "week", "month"] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? "contained" : "outlined"}
              size="small"
              onClick={() => setTimeRange(range)}
              sx={{ textTransform: "capitalize" }}
            >
              {range}
            </Button>
          ))}

          <IconButton onClick={() => setRefreshTick(Date.now())}>
            <Refresh />
          </IconButton>
        </Box>
      </Box>


      {/* KPI Cards section */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", md: "repeat(4, 1fr)" },
          gap: 3,
          mb: 4,
        }}
      >
        <KpiCard title="Pending Review" value={pending} change={12} icon={AccessTime} color={theme.palette.warning.main} />
        <KpiCard title="Approved Orders" value={approved} change={8} icon={TrendingUp} color={theme.palette.success.main} />
        <KpiCard title="Under Discussion" value={discussion} change={-3} icon={Warning} color={theme.palette.info.main} />
        <KpiCard title="Rejected" value={rejected} change={5} icon={TrendingDown} color={theme.palette.error.main} />
      </Box>


      {/* Stats and charts row */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" },
          gap: 3,
          mb: 4,
        }}
      >

        {/* Order value area */}
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
            Order Value Summary
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 4 }}>
            <Box>
              <Typography variant="h3" fontWeight={700} sx={{ color: theme.palette.success.main }}>
                ₹{totalValue.toLocaleString()}
              </Typography>
              <Typography color="text.secondary">Total Order Value</Typography>
            </Box>

            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
                <Typography variant="body2">Approved Value</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {totalValue > 0 ? ((approvedValue / totalValue) * 100).toFixed(1) : 0}%
                </Typography>
              </Box>

              <LinearProgress
                variant="determinate"
                value={totalValue > 0 ? (approvedValue / totalValue) * 100 : 0}
                sx={{
                  height: 10,
                  borderRadius: 5,
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  "& .MuiLinearProgress-bar": {
                    bgcolor: theme.palette.success.main,
                    borderRadius: 5,
                  },
                }}
              />

              <Typography variant="body2" sx={{ mt: 1 }}>
                ₹{approvedValue.toLocaleString()} approved
              </Typography>
            </Box>
          </Box>

        </Paper>


        {/* Status distribution textual */}
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
            Status Distribution
          </Typography>

          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            {pieData.map((item) => (
              <Box key={item.name} sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: "50%", bgcolor: item.color }} />
                <Typography variant="body2" sx={{ flex: 1 }}>{item.name}</Typography>
                <Typography variant="body2" fontWeight={600}>
                  {item.value}
                </Typography>
              </Box>
            ))}
          </Box>

        </Paper>

      </Box>


      {/* Original Charts Section */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 3,
          mb: 4,
        }}
      >
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h6" mb={2}>Status Distribution</Typography>
          <PieChart width={400} height={300}>
            <Pie data={pieData} dataKey="value" cx="50%" cy="50%" outerRadius={100} label>
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </Paper>

        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h6" mb={2}>Order Count by Status</Typography>
          <BarChart width={400} height={300} data={barData}>
            <XAxis dataKey="status" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="count" fill="#1976d2" />
          </BarChart>
        </Paper>
      </Box>


      {/* KPI Row Original */}
      <Box sx={{
        display: "flex",
        flexWrap: "wrap",
        gap: 2,
        mb: 4
      }}>
        <Paper sx={{ p: 2, width: 230 }}>
          <Typography variant="h6">Pending</Typography>
          <Typography sx={{ fontSize: 32, fontWeight: "bold" }}>{pending}</Typography>
        </Paper>

        <Paper sx={{ p: 2, width: 230 }}>
          <Typography variant="h6">Approved</Typography>
          <Typography sx={{ fontSize: 32, fontWeight: "bold" }}>{approved}</Typography>
        </Paper>

        <Paper sx={{ p: 2, width: 230 }}>
          <Typography variant="h6">Rejected</Typography>
          <Typography sx={{ fontSize: 32, fontWeight: "bold" }}>{rejected}</Typography>
        </Paper>

        <Paper sx={{ p: 2, width: 230 }}>
          <Typography variant="h6">Total Value</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: "bold" }}>₹{totalValue.toLocaleString()}</Typography>
        </Paper>

        <Paper sx={{ p: 2, width: 230 }}>
          <Typography variant="h6">Approved Value</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: "bold" }}>₹{approvedValue.toLocaleString()}</Typography>
        </Paper>
      </Box>


      {/* Recent + Needs attention */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" },
          gap: 3,
        }}
      >

        {/* recent orders block */}
        <Paper sx={{ borderRadius: 3, overflow: "hidden" }}>
          <Box sx={{ p: 3, borderBottom: 1, borderColor: "divider" }}>
            <Typography variant="h6" fontWeight={600}>Recently Received Orders</Typography>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "action.hover" }}>
                  <TableCell><Typography fontWeight={600}>Order No.</Typography></TableCell>
                  <TableCell><Typography fontWeight={600}>Store</Typography></TableCell>
                  <TableCell><Typography fontWeight={600}>Client</Typography></TableCell>
                  <TableCell><Typography fontWeight={600}>Item</Typography></TableCell>
                  <TableCell><Typography fontWeight={600}>Delivery</Typography></TableCell>
                  <TableCell><Typography fontWeight={600}>Status</Typography></TableCell>
                  <TableCell><Typography fontWeight={600}>Action</Typography></TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {recentOrders.map((order) => (
                  <TableRow key={order.id} hover>
                    <TableCell>
                      <Typography fontWeight={600} sx={{ color: theme.palette.primary.main }}>
                        {order.orderNumber}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <StoreIcon fontSize="small" />
                        {order.storeLocation}
                      </Box>
                    </TableCell>

                    <TableCell>{order.clientName}</TableCell>

                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight={600}>
                          {order.itemCode}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {order.itemName}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        <CalendarIcon fontSize="small" />
                        {order.requestedDelivery}
                      </Box>
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={order.merchStatus}
                        size="small"
                        sx={{
                          bgcolor: alpha((statusColors as any)[order.merchStatus], 0.1),
                          color: (statusColors as any)[order.merchStatus],
                          fontWeight: 600,
                        }}
                      />
                    </TableCell>

                    <TableCell>
                      <IconButton size="small" onClick={() => navigate(`/merch/order/${order.id}`)}>
                        <Visibility fontSize="small" />
                      </IconButton>
                    </TableCell>

                  </TableRow>
                ))}
              </TableBody>

            </Table>
          </TableContainer>

          <Box sx={{ p: 2, borderTop: 1, borderColor: "divider", textAlign: "center" }}>
            <Button onClick={() => navigate("/merch/orders")}>View All Orders</Button>
          </Box>
        </Paper>


        {/* Needs attention */}
        <Paper sx={{ borderRadius: 3, overflow: "hidden" }}>
          <Box sx={{ 
            p: 3,
            borderBottom: 1,
            borderColor: "divider",
            bgcolor: alpha(theme.palette.warning.main, 0.05)
          }}>
            <Typography variant="h6" fontWeight={600} sx={{ color: theme.palette.warning.dark }}>
              Needs Attention
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Orders with upcoming delivery dates
            </Typography>
          </Box>

          <Box sx={{ p: 2 }}>
            {needsAttention.length === 0 ? (
              <Box sx={{ p: 3, textAlign: "center" }}>
                <Typography color="text.secondary">No urgent orders</Typography>
              </Box>
            ) : (
              needsAttention.map((order) => (
                <Card key={order.id} sx={{ mb: 2, p: 2, borderRadius: 2 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <Box>
                      <Typography variant="subtitle2" fontWeight={600}>
                        {order.orderNumber}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {order.clientName}
                      </Typography>
                      <Typography variant="caption" color="warning.main" sx={{ display: "block", mt: 0.5 }}>
                        Due: {order.requestedDelivery}
                      </Typography>
                    </Box>

                    <Chip
                      label={order.merchStatus}
                      size="small"
                      sx={{
                        bgcolor: alpha((statusColors as any)[order.merchStatus], 0.1),
                        color: (statusColors as any)[order.merchStatus],
                      }}
                    />
                  </Box>

                  <Button
                    fullWidth
                    size="small"
                    variant="outlined"
                    sx={{ mt: 2 }}
                    onClick={() => navigate(`/merch/order/${order.id}`)}
                  >
                    Review Now
                  </Button>
                </Card>
              ))
            )}
          </Box>
        </Paper>

      </Box>
    </Box>
  );
}
