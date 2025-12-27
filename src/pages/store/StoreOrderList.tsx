import { useState, useMemo, useEffect } from "react";
import {
  Box,
  Typography,
  TextField,
  MenuItem,
  Button,
  Paper,
  Chip,
  IconButton,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Tooltip,
  alpha,
  Stack,
  Avatar,
} from "@mui/material";

import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import AddIcon from "@mui/icons-material/Add";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ClearIcon from "@mui/icons-material/Clear";

import { useStore } from "../../context/StoreContext";

export default function StoreOrderList() {
  const navigate = useNavigate();
  const { storeOrders, getStoreStats } = useStore();

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [storeFilter, setStoreFilter] = useState("All");
  const [dateQuick, setDateQuick] = useState<"All" | "Today" | "Week" | "Month">("All");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const stats = getStoreStats();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const fromForQuick = (q: typeof dateQuick) => {
      if (q === "Today") { const d = new Date(); d.setHours(0,0,0,0); return d; }
      if (q === "Week") return new Date(Date.now() - 7*24*60*60*1000);
      if (q === "Month") return new Date(Date.now() - 30*24*60*60*1000);
      return null;
    };
    const from = fromForQuick(dateQuick);

    return storeOrders.filter(order => {
      // date filter
      if (from) {
        const created = new Date(order.createdAt);
        if (!(created >= from && created <= now)) return false;
      }
      // search filter
      const s = debouncedSearch.toLowerCase();
      const matchSearch =
        order.orderNumber?.toLowerCase().includes(s) ||
        order.clientName?.toLowerCase().includes(s) ||
        order.itemCode?.toLowerCase().includes(s) ||
        order.itemName?.toLowerCase().includes(s);
      if (debouncedSearch && !matchSearch) return false;

      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (storeFilter !== "All" && order.storeLocation !== storeFilter) return false;

      return true;
    });
  }, [storeOrders, debouncedSearch, statusFilter, storeFilter, dateQuick]);

  const getStatusColor = (status: string) => {
    const colors: Record<string, { bg: string; color: string }> = {
      'Pending': { bg: '#fff3e0', color: '#e65100' },
      'Approved': { bg: '#e8f5e9', color: '#2e7d32' },
      'Processing': { bg: '#e3f2fd', color: '#1565c0' },
      'Completed': { bg: '#f3e5f5', color: '#7b1fa2' },
      'Declined': { bg: '#ffebee', color: '#c62828' },
      'Draft': { bg: '#fafafa', color: '#616161' },
      'Discussion': { bg: '#e0f7fa', color: '#00838f' },
      'Cancelled': { bg: '#fbe9e7', color: '#bf360c' },
    };
    return colors[status] || { bg: '#f5f5f5', color: '#757575' };
  };

  const storeLocations = Array.from(new Set(storeOrders.map(o => o.storeLocation)));

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("All");
    setStoreFilter("All");
    setDateQuick("All");
  };

  const hasActiveFilters = search || statusFilter !== "All" || storeFilter !== "All" || dateQuick !== "All";

  const paginatedOrders = filteredOrders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* HEADER */}
      <Box sx={{
        display: "flex",
        flexDirection: { xs: 'column', sm: 'row' },
        justifyContent: "space-between",
        alignItems: { xs: 'flex-start', sm: 'center' },
        gap: 2,
        mb: 3,
      }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>All Orders</Typography>
          <Typography variant="body2" color="text.secondary">
            {stats.total} orders • {stats.pending} pending
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/store/new-order")}
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            '&:hover': {
              background: "linear-gradient(135deg, #5a6fd6 0%, #6a4190 100%)",
            }
          }}
        >
          New Order
        </Button>
      </Box>

      {/* FILTERS */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <FilterListIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          <Typography variant="subtitle2" fontWeight={600}>Filters</Typography>
          {hasActiveFilters && (
            <Button size="small" startIcon={<ClearIcon />} onClick={clearFilters} sx={{ ml: 'auto' }}>
              Clear
            </Button>
          )}
        </Box>

        <Box sx={{ 
          display: 'grid', 
          gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr 1fr' }, 
          gap: 2 
        }}>
          <TextField
            placeholder="Search by order no, client, item..."
            fullWidth
            size="small"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            select
            fullWidth
            size="small"
            label="Status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <MenuItem value="All">All Status</MenuItem>
            <MenuItem value="Pending">Pending</MenuItem>
            <MenuItem value="Approved">Approved</MenuItem>
            <MenuItem value="Processing">Processing</MenuItem>
            <MenuItem value="Completed">Completed</MenuItem>
            <MenuItem value="Declined">Declined</MenuItem>
            <MenuItem value="Discussion">Discussion</MenuItem>
            <MenuItem value="Cancelled">Cancelled</MenuItem>
          </TextField>

          <TextField
            select
            fullWidth
            size="small"
            label="Store"
            value={storeFilter}
            onChange={(e) => setStoreFilter(e.target.value)}
          >
            <MenuItem value="All">All Stores</MenuItem>
            {storeLocations.map(s => (
              <MenuItem key={s} value={s}>{s}</MenuItem>
            ))}
          </TextField>
        </Box>

        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          {(["All", "Today", "Week", "Month"] as const).map(chip => (
            <Chip
              key={chip}
              label={chip}
              clickable
              color={dateQuick === chip ? 'primary' : 'default'}
              onClick={() => setDateQuick(chip)}
              sx={{
                height: 28,
                fontSize: '0.75rem',
              }}
            />
          ))}
        </Stack>
      </Paper>

      {/* TABLE */}
      <Paper 
        elevation={0} 
        sx={{ 
          borderRadius: 2, 
          border: '1px solid', 
          borderColor: 'divider',
          overflow: 'hidden',
        }}
      >
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell sx={{ width: 72 }} />
                <TableCell sx={{ fontWeight: 600, py: 1.5 }}>Order No.</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 1.5 }}>Client</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 1.5, display: { xs: 'none', md: 'table-cell' } }}>Item</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 1.5 }} align="right">Value</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 1.5 }}>Status</TableCell>
                <TableCell sx={{ fontWeight: 600, py: 1.5 }} align="center">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {paginatedOrders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} sx={{ textAlign: 'center', py: 6 }}>
                    <Paper elevation={0} sx={{ p: 3, display: 'inline-block', borderRadius: 2, border: '1px dashed', borderColor: 'divider' }}>
                      <Typography variant="h6" mb={1}>No orders found</Typography>
                      <Typography color="text.secondary" variant="body2" mb={2}>Try changing filters or create a new order to get started.</Typography>
                      <Button variant="contained" startIcon={<AddIcon />} onClick={() => navigate('/store/new-order')}>New Order</Button>
                    </Paper>
                  </TableCell>
                </TableRow>
              ) : (
                paginatedOrders.map((order) => {
                  const statusStyle = getStatusColor(order.status);
                  return (
                    <TableRow 
                      key={order.id}
                      hover
                      sx={(theme) => ({
                        cursor: 'pointer',
                        transition: 'transform 220ms ease, box-shadow 220ms ease',
                        '&:hover': { transform: 'translateY(-6px)', boxShadow: '0 12px 30px rgba(15, 30, 50, 0.06)' },
                        borderLeft: `4px solid ${alpha(statusStyle.color, 0.12)}`,
                      })}
                      onClick={() => navigate(`/store/order/${order.id}`)}
                    >
                      <TableCell sx={{ py: 1.25, width: 72 }}>
                        {order.productImage ? (
                          <Box component="img" src={order.productImage} alt={order.orderNumber} sx={{ width: 56, height: 56, borderRadius: 1.5, objectFit: 'cover' }} />
                        ) : (
                          <Avatar sx={{ width: 48, height: 48, bgcolor: 'grey.100', color: 'text.secondary' }}>{order.clientName?.[0] || order.orderNumber?.[0]}</Avatar>
                        )}
                      </TableCell>
                      <TableCell sx={{ py: 1.5 }}>
                        <Typography variant="body2" fontWeight={600} color="#667eea">
                          {order.orderNumber}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.5 }}>
                        <Typography variant="body2" fontWeight={500}>
                          {order.clientName}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.5, display: { xs: 'none', md: 'table-cell' } }}>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>
                          {order.itemName || order.itemCode}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {order.colour} • Qty: {order.quantity}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.5 }} align="right">
                        <Typography variant="body2" fontWeight={700}>
                          ₹{order.orderValue?.toLocaleString()}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ py: 1.5 }}>
                        <Chip
                          size="small"
                          label={order.status}
                          sx={{
                            height: 24,
                            fontSize: '0.7rem',
                            fontWeight: 600,
                            bgcolor: statusStyle.bg,
                            color: statusStyle.color,
                          }}
                        />
                      </TableCell>
                      <TableCell sx={{ py: 1.5 }} align="center">
                        <Tooltip title="View Details">
                          <IconButton
                            size="small"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate(`/store/order/${order.id}`);
                            }}
                            sx={(theme) => ({ 
                              color: 'text.secondary',
                              width: 40,
                              height: 40,
                              borderRadius: '50%',
                              '&:hover': { color: theme.palette.primary.main, bgcolor: alpha(theme.palette.primary.main, 0.08) }
                            })}
                          >
                            <VisibilityIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        
        <TablePagination
          component="div"
          count={filteredOrders.length}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
          rowsPerPageOptions={[10, 25, 50]}
          sx={{ borderTop: '1px solid', borderColor: 'divider' }}
        />
      </Paper>
    </Box>
  );
}
