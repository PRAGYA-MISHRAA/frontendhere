import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  IconButton,
  Grid
} from "@mui/material";

import {
  Download,
  TrendingUp,
  TrendingDown,
  BarChart as BarChartIcon
} from "@mui/icons-material";

import { useOrders } from "../../context/OrderContext";
import { useMemo, useState } from "react";

export default function MerchReports() {
  const { orders } = useOrders();
  const [timeRange, setTimeRange] = useState("month"); // week | month | quarter | year

  const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  const filteredOrders = useMemo(() => {
    const now = new Date();
    let from: Date;
    if (timeRange === 'week') from = daysAgo(7);
    else if (timeRange === 'month') from = daysAgo(30);
    else if (timeRange === 'quarter') from = daysAgo(90);
    else from = daysAgo(365);
    return orders.filter(o => {
      const created = new Date(o.createdAt);
      return created >= from && created <= now;
    });
  }, [orders, timeRange]);

  // Calculations based on filtered orders
  const totalOrders = filteredOrders.length;
  const totalValue = filteredOrders.reduce((sum, order) => sum + (order.orderValue || 0), 0);
  const avgOrderValue = totalOrders > 0 ? totalValue / totalOrders : 0;

  const approvedOrders = filteredOrders.filter(o => o.merchStatus === "Approved");
  const approvalRate = totalOrders > 0 ? (approvedOrders.length / totalOrders) * 100 : 0;

  const pendingOrders = filteredOrders.filter(o => o.merchStatus === "Pending");
  const discussionOrders = filteredOrders.filter(o => o.merchStatus === "Discussion");
  const rejectedOrders = filteredOrders.filter(o => o.merchStatus === "Rejected");

  const categories = Array.from(new Set(filteredOrders.map(o => o.category || "").filter(Boolean)));
  const categoryStats = categories.map(category => ({
    name: category,
    count: filteredOrders.filter(o => o.category === category).length,
    value: filteredOrders
      .filter(o => o.category === category)
      .reduce((sum, o) => sum + (o.orderValue || 0), 0),
    approvalRate:
      filteredOrders.filter(o => o.category === category).length > 0 
        ? (filteredOrders.filter(o => o.category === category && o.merchStatus === "Approved").length /
            filteredOrders.filter(o => o.category === category).length) * 100
        : 0
  }));

  const stores = Array.from(new Set(filteredOrders.map(o => o.storeLocation || "").filter(Boolean)));
  const storeStats = stores.map(store => ({
    name: store,
    orders: filteredOrders.filter(o => o.storeLocation === store).length,
    value: filteredOrders
      .filter(o => o.storeLocation === store)
      .reduce((sum, o) => sum + (o.orderValue || 0), 0),
    approvalRate:
      filteredOrders.filter(o => o.storeLocation === store).length > 0
        ? (filteredOrders.filter(o => o.storeLocation === store && o.merchStatus === "Approved").length /
            filteredOrders.filter(o => o.storeLocation === store).length) * 100
        : 0
  }));

  return (
    <Box sx={{ p: 3 }}>

      {/* HEADER */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 4
        }}
      >
        <Box>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#1a237e" }}>
            Reports & Analytics
          </Typography>

          <Typography color="text.secondary">
            Comprehensive insights and performance metrics
          </Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 2 }}>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Time Range</InputLabel>
            <Select
              label="Time Range"
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
            >
              <MenuItem value="week">Last Week</MenuItem>
              <MenuItem value="month">Last Month</MenuItem>
              <MenuItem value="quarter">Last Quarter</MenuItem>
              <MenuItem value="year">Last Year</MenuItem>
            </Select>
          </FormControl>

          <Button variant="outlined" startIcon={<Download />}>
            Export Report
          </Button>
        </Box>
      </Box>

      {/* KPI CARDS GRID */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: {
            xs: "1fr",
            sm: "1fr 1fr",
            md: "1fr 1fr 1fr 1fr"
          },
          mb: 4
        }}
      >
        {/* Total Orders */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography color="text.secondary">Total Orders</Typography>
            <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
              {totalOrders}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
              <TrendingUp color="success" />

              <Typography variant="body2" color="success.main" sx={{ ml: 1 }}>
                +12% from last period
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Total Value */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography color="text.secondary">Total Value</Typography>

            <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
              ₹{totalValue.toLocaleString()}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
              <TrendingUp color="success" />

              <Typography variant="body2" color="success.main" sx={{ ml: 1 }}>
                +18% from last period
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Approval Rate */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography color="text.secondary">Approval Rate</Typography>

            <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
              {approvalRate.toFixed(1)}%
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
              <TrendingDown color="error" />

              <Typography variant="body2" color="error.main" sx={{ ml: 1 }}>
                -3% from last period
              </Typography>
            </Box>
          </CardContent>
        </Card>

        {/* Avg Value */}
        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography color="text.secondary">Avg. Order Value</Typography>

            <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
              ₹{avgOrderValue.toLocaleString(undefined, {
                maximumFractionDigits: 0
              })}
            </Typography>

            <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
              <TrendingUp color="success" />

              <Typography variant="body2" color="success.main" sx={{ ml: 1 }}>
                +8% from last period
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* TOP SECTION: STATUS TABLE + TOP CATEGORIES */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: {
            xs: "1fr",
            md: "2fr 1fr"
          },
          mb: 4
        }}
      >

        {/* Status Table */}
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              mb: 3
            }}
          >
            <Typography variant="h6" fontWeight={600}>
              Order Status Distribution
            </Typography>

            <IconButton>
              <BarChartIcon />
            </IconButton>
          </Box>

          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Status</TableCell>
                  <TableCell align="right">Count</TableCell>
                  <TableCell align="right">Value</TableCell>
                  <TableCell align="right">Percentage</TableCell>
                </TableRow>
              </TableHead>

              <TableBody>
                {/* Pending */}
                <TableRow>
                  <TableCell>Pending</TableCell>
                  <TableCell align="right">{pendingOrders.length}</TableCell>
                  <TableCell align="right">
                    ₹
                    {pendingOrders
                      .reduce((s, o) => s + (o.orderValue || 0), 0)
                      .toLocaleString()}
                  </TableCell>

                  <TableCell align="right">
                    {totalOrders > 0 ? ((pendingOrders.length / totalOrders) * 100).toFixed(1) : "0.0"}%
                  </TableCell>
                </TableRow>

                {/* Approved */}
                <TableRow>
                  <TableCell>Approved</TableCell>
                  <TableCell align="right">{approvedOrders.length}</TableCell>
                  <TableCell align="right">
                    ₹
                    {approvedOrders
                      .reduce((s, o) => s + (o.orderValue || 0), 0)
                      .toLocaleString()}
                  </TableCell>

                  <TableCell align="right">
                    {totalOrders > 0 ? ((approvedOrders.length / totalOrders) * 100).toFixed(1) : "0.0"}%
                  </TableCell>
                </TableRow>

                {/* Discussion */}
                <TableRow>
                  <TableCell>Discussion</TableCell>
                  <TableCell align="right">{discussionOrders.length}</TableCell>
                  <TableCell align="right">
                    ₹
                    {discussionOrders
                      .reduce((s, o) => s + (o.orderValue || 0), 0)
                      .toLocaleString()}
                  </TableCell>

                  <TableCell align="right">
                    {totalOrders > 0 ? ((discussionOrders.length / totalOrders) * 100).toFixed(1) : "0.0"}%
                  </TableCell>
                </TableRow>

                {/* Rejected */}
                <TableRow>
                  <TableCell>Rejected</TableCell>
                  <TableCell align="right">{rejectedOrders.length}</TableCell>
                  <TableCell align="right">
                    ₹
                    {rejectedOrders
                      .reduce((s, o) => s + (o.orderValue || 0), 0)
                      .toLocaleString()}
                  </TableCell>

                  <TableCell align="right">
                    {totalOrders > 0 ? ((rejectedOrders.length / totalOrders) * 100).toFixed(1) : "0.0"}%
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Top Categories */}
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
            Top Categories
          </Typography>

          {categoryStats.length === 0 ? (
            <Typography color="text.secondary" align="center" sx={{ py: 3 }}>
              No category data available
            </Typography>
          ) : (
            categoryStats
              .sort((a, b) => b.value - a.value)
              .slice(0, 5)
              .map((category) => (
                <Box key={category.name} sx={{ mb: 2 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 0.5
                    }}
                  >
                    <Typography>{category.name}</Typography>

                    <Typography fontWeight={700}>
                      {category.count} Orders
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center"
                    }}
                  >
                    <Box
                      sx={{
                        width: `${Math.min(
                          (category.value / (totalValue || 1)) * 300,
                          100
                        )}%`,
                        bgcolor: "#1a237e",
                        height: 8,
                        borderRadius: 1
                      }}
                    />

                    <Typography
                      variant="caption"
                      sx={{ ml: 1 }}
                    >
                      ₹{category.value.toLocaleString()}
                    </Typography>
                  </Box>
                </Box>
              ))
          )}
        </Paper>
      </Box>

      {/* STORE TABLE */}
      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
          Store Performance
        </Typography>

        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell>Store</TableCell>
                <TableCell align="right">Orders</TableCell>
                <TableCell align="right">Total Value</TableCell>
                <TableCell align="right">Avg Value</TableCell>
                <TableCell align="right">Approval Rate</TableCell>
                <TableCell align="right">Performance</TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {storeStats.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3 }}>
                    <Typography color="text.secondary">
                      No store data available
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                storeStats
                  .sort((a, b) => b.value - a.value)
                  .map((store) => (
                    <TableRow key={store.name} hover>
                      <TableCell>{store.name}</TableCell>

                      <TableCell align="right">
                        {store.orders}
                      </TableCell>

                      <TableCell align="right">
                        ₹{store.value.toLocaleString()}
                      </TableCell>

                      <TableCell align="right">
                        ₹
                        {store.orders > 0
                          ? (store.value / store.orders).toLocaleString(undefined, {
                              maximumFractionDigits: 0
                            })
                          : "0"}
                      </TableCell>

                      <TableCell align="right">
                        {store.approvalRate.toFixed(1)}%
                      </TableCell>

                      <TableCell align="right">
                        <Box
                          sx={{
                            display: "inline-block",
                            px: 1,
                            py: 0.5,
                            borderRadius: 1,
                            bgcolor:
                              store.approvalRate >= 80
                                ? "success.light"
                                : store.approvalRate >= 60
                                ? "warning.light"
                                : "error.light",
                            color:
                              store.approvalRate >= 80
                                ? "success.dark"
                                : store.approvalRate >= 60
                                ? "warning.dark"
                                : "error.dark",
                            fontSize: "0.75rem"
                          }}
                        >
                          {store.approvalRate >= 80
                            ? "Excellent"
                            : store.approvalRate >= 60
                            ? "Good"
                            : "Needs Improvement"}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}