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
  Grid,
} from "@mui/material";

import { Download, TrendingUp, TrendingDown } from "@mui/icons-material";

import { useOrders } from "../../context/OrderContext";
import { useMemo, useState } from "react";
import { useAuth } from "../../context/AuthContext";

export default function StoreReport() {
  const { orders } = useOrders();
  const { user } = useAuth();
  const [timeRange, setTimeRange] = useState("month"); // week | month | quarter | year

  const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
  const filteredOrders = useMemo(() => {
    const now = new Date();
    let from: Date;
    if (timeRange === "week") from = daysAgo(7);
    else if (timeRange === "month") from = daysAgo(30);
    else if (timeRange === "quarter") from = daysAgo(90);
    else from = daysAgo(365);

    return orders.filter((o) => {
      const created = new Date(o.createdAt);
      const matchesTime = created >= from && created <= now;
      if (!user) return matchesTime;
      // If user exists, scope reports to their store location
      return matchesTime && (!o.storeLocation || o.storeLocation === (user as any).storeLocation);
    });
  }, [orders, timeRange, user]);

  const totalOrders = filteredOrders.length;
  const totalValue = filteredOrders.reduce((sum, order) => sum + (order.orderValue || 0), 0);
  const avgOrderValue = totalOrders > 0 ? totalValue / totalOrders : 0;

  const approvedOrders = filteredOrders.filter((o) => o.merchStatus === "Approved");
  const approvalRate = totalOrders > 0 ? (approvedOrders.length / totalOrders) * 100 : 0;

  return (
    <Box sx={{ p: 3 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#1a237e" }}>
            Store Reports
          </Typography>
          <Typography color="text.secondary">Performance and KPIs scoped to your store</Typography>
        </Box>

        <Box sx={{ display: "flex", gap: 2 }}>
          <FormControl sx={{ minWidth: 150 }}>
            <InputLabel>Time Range</InputLabel>
            <Select label="Time Range" value={timeRange} onChange={(e) => setTimeRange(e.target.value)}>
              <MenuItem value="week">Last Week</MenuItem>
              <MenuItem value="month">Last Month</MenuItem>
              <MenuItem value="quarter">Last Quarter</MenuItem>
              <MenuItem value="year">Last Year</MenuItem>
            </Select>
          </FormControl>

          <Button variant="outlined" startIcon={<Download />}>Export Report</Button>
        </Box>
      </Box>

      <Box sx={{ display: "grid", gap: 3, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "1fr 1fr 1fr 1fr" }, mb: 4 }}>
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

        <Card sx={{ borderRadius: 3 }}>
          <CardContent>
            <Typography color="text.secondary">Avg. Order Value</Typography>
            <Typography variant="h3" fontWeight={700} sx={{ mt: 1 }}>
              ₹{avgOrderValue.toLocaleString(undefined, { maximumFractionDigits: 0 })}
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

      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" mb={2}>Orders (Preview)</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Order</TableCell>
                <TableCell>Client</TableCell>
                <TableCell>Store</TableCell>
                <TableCell>Value</TableCell>
                <TableCell>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.slice(0, 10).map((o) => (
                <TableRow key={o.id} hover>
                  <TableCell>{o.orderNumber}</TableCell>
                  <TableCell>{o.clientName}</TableCell>
                  <TableCell>{o.storeLocation}</TableCell>
                  <TableCell>₹{(o.orderValue || 0).toLocaleString()}</TableCell>
                  <TableCell>{o.merchStatus}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}
