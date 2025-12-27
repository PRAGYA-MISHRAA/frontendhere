import { Box, Typography, Paper, TextField, Tabs, Tab, Button, Chip, IconButton, MenuItem, InputAdornment, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TablePagination, Select, FormControl, InputLabel, SelectChangeEvent, alpha, useTheme, Stack, Dialog, DialogTitle, DialogContent, DialogActions, Skeleton } from "@mui/material";
import { useNavigate, useLocation } from "react-router-dom";
import { useOrders } from "../../context/OrderContext";
import { useState, useMemo, useEffect } from "react";

import {
  Search as SearchIcon,
  FilterList as FilterIcon,
  Visibility as ViewIcon,
  Download as DownloadIcon,
  Refresh as RefreshIcon,
  CalendarToday as CalendarIcon,
  Store as StoreIcon,
} from "@mui/icons-material";

import { format } from "date-fns";

type DateQuick = 'All' | 'Today' | 'Week' | 'Month';

export default function MerchOrderList() {
  const theme = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const { orders } = useOrders();

  const [tab, setTab] = useState<"All" | "Pending" | "Approved" | "Rejected" | "Discussion">(() => {
    const params = new URLSearchParams(location.search);
    const raw = params.get("status");
    if (!raw) return "All";
    const normalized = raw.trim().toLowerCase();
    const toTitleCase = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
    const mapped = toTitleCase(normalized);
    if (mapped === "Pending" || mapped === "Approved" || mapped === "Rejected" || mapped === "Discussion") {
      return mapped;
    }
    return "All";
  });

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [storeFilter, setStoreFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [dateRange, setDateRange] = useState({ from: "", to: "" });
  const [dateQuick, setDateQuick] = useState<DateQuick>('All');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const storeLocations = useMemo(
    () => Array.from(new Set(orders.map(o => o.storeLocation))).sort(),
    [orders]
  );

  const categories = useMemo(
    () => Array.from(new Set(orders.map(o => o.category))).sort(),
    [orders]
  );

  const filtered = useMemo(() => {
    const now = new Date();
    const fromQuick = (() => {
      if (dateQuick === 'Today') { const d = new Date(); d.setHours(0,0,0,0); return d; }
      if (dateQuick === 'Week') return new Date(Date.now() - 7*24*60*60*1000);
      if (dateQuick === 'Month') return new Date(Date.now() - 30*24*60*60*1000);
      return null;
    })();

    return orders.filter(order => {
      // search
      if (debouncedSearch) {
        const x = debouncedSearch.toLowerCase();
        const matches =
          order.clientName.toLowerCase().includes(x) ||
          order.itemCode.toLowerCase().includes(x) ||
          order.orderNumber?.toLowerCase().includes(x) ||
          order.itemName?.toLowerCase().includes(x);
        if (!matches) return false;
      }
      // status
      if (tab !== "All" && order.merchStatus !== tab) return false;
      // store & category
      if (storeFilter !== "All" && order.storeLocation !== storeFilter) return false;
      if (categoryFilter !== "All" && order.category !== categoryFilter) return false;
      // date quick
      if (fromQuick) {
        const created = new Date(order.createdAt || order.dateOfOrder);
        if (!(created >= fromQuick && created <= now)) return false;
      }
      // from/to inputs
      if (dateRange.from && order.dateOfOrder < dateRange.from) return false;
      if (dateRange.to && order.dateOfOrder > dateRange.to) return false;
      return true;
    });
  }, [orders, tab, debouncedSearch, storeFilter, categoryFilter, dateRange, dateQuick]);

  function getColor(status?: string) {
    if (status === "Approved") return theme.palette.success.main;
    if (status === "Rejected") return theme.palette.error.main;
    if (status === "Pending") return theme.palette.warning.main;
    if (status === "Discussion") return theme.palette.info.main;
    return theme.palette.grey[500];
  }
  function getBgColor(status?: string) {
    if (status === "Approved") return alpha(theme.palette.success.main, 0.1);
    if (status === "Rejected") return alpha(theme.palette.error.main, 0.1);
    if (status === "Pending") return alpha(theme.palette.warning.main, 0.1);
    if (status === "Discussion") return alpha(theme.palette.info.main, 0.1);
    return alpha(theme.palette.grey[500], 0.1);
  }

  const priorityColors = { Normal: "default", High: "warning", Urgent: "error" } as const;

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (e: any) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); };

  const clearFilters = () => {
    setSearch(""); setTab("All"); setStoreFilter("All"); setCategoryFilter("All"); setDateRange({ from: "", to: "" }); setDateQuick('All');
  };

  const paginatedOrders = useMemo(
    () => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage]
  );

  const formatDate = (dateString: string) => format(new Date(dateString), "dd MMM yyyy");

  // CSV export of filtered rows
  const handleExportCSV = () => {
    const headers = [
      'Order Number','Client','Item Code','Item Name','Store','Quantity','Order Value','Requested Delivery','Status','Category','Priority'
    ];
    const rows = filtered.map(o => [
      o.orderNumber,
      o.clientName,
      o.itemCode,
      o.itemName || '',
      o.storeLocation,
      String(o.quantity ?? ''),
      String(o.orderValue ?? ''),
      o.requestedDelivery,
      o.merchStatus,
      o.category,
      o.priority,
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${String(v ?? '').replace(/"/g,'""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merch-orders-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Simulated loading hook-up (set to true when wiring with API)
  useEffect(() => { setLoading(false); }, []);

  return (
    <Box sx={{ p: 3 }}>

      {/* HEADER */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 4, alignItems: "center" }}>
        <Box>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#1a237e" }}>Order Management</Typography>
          <Typography color="text.secondary">Review and manage all incoming orders</Typography>
        </Box>
        <Box sx={{ display: "flex", gap: 2 }}>
          <Button startIcon={<DownloadIcon />} variant="outlined" onClick={handleExportCSV}>Export</Button>
          <Button startIcon={<RefreshIcon />} variant="contained" onClick={clearFilters}>Refresh</Button>
        </Box>
      </Box>

      {/* FILTERS */}
      <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
          <FilterIcon sx={{ mr: 1, color: "text.secondary" }} />
          <Typography variant="h6" fontWeight={600}>Filters</Typography>
        </Box>

        {/* GRID ROW 1 */}
        <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", md: "2fr 1fr 1fr 1fr 1fr" } }}>
          <TextField placeholder="Search by Order No, Client, or Item Code" fullWidth value={search} onChange={e => setSearch(e.target.value)} InputProps={{ startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>) }} />
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select value={tab} label="Status" onChange={(e: SelectChangeEvent) => setTab(e.target.value as any)}>
              <MenuItem value="All">All Status</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Approved">Approved</MenuItem>
              <MenuItem value="Rejected">Rejected</MenuItem>
              <MenuItem value="Discussion">Discussion</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Store</InputLabel>
            <Select value={storeFilter} label="Store" onChange={e => setStoreFilter(e.target.value)}>
              <MenuItem value="All">All Stores</MenuItem>
              {storeLocations.map(store => (<MenuItem key={store} value={store}>{store}</MenuItem>))}
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select value={categoryFilter} label="Category" onChange={e => setCategoryFilter(e.target.value)}>
              <MenuItem value="All">All</MenuItem>
              {categories.map(category => (<MenuItem key={category} value={category}>{category}</MenuItem>))}
            </Select>
          </FormControl>
          <TextField type="date" label="From Date" fullWidth value={dateRange.from} onChange={e => setDateRange(p => ({ ...p, from: e.target.value }))} InputLabelProps={{ shrink: true }} />
        </Box>

        {/* GRID ROW 2 */}
        <Box sx={{ display: "grid", gap: 2, mt: 2, gridTemplateColumns: { xs: "1fr 1fr", md: "1fr 1fr auto" } }}>
          <TextField type="date" label="To Date" fullWidth value={dateRange.to} onChange={e => setDateRange(p => ({ ...p, to: e.target.value }))} InputLabelProps={{ shrink: true }} />
          <Box />
          <Button fullWidth sx={{ height: 56 }} variant="outlined" onClick={clearFilters}>Clear Filters</Button>
        </Box>

        {/* QUICK DATE CHIPS */}
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          {(['All','Today','Week','Month'] as DateQuick[]).map(c => (
            <Chip key={c} label={c} clickable color={dateQuick === c ? 'primary' : 'default'} onClick={() => setDateQuick(c)} sx={{ height: 28, fontSize: '0.75rem' }} />
          ))}
        </Stack>
      </Paper>

      {/* STATS */}
      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2, mb: 3 }}>
        <Chip label={`Total: ${filtered.length}`} />
        <Chip label={`Pending: ${filtered.filter(o => o.merchStatus === "Pending").length}`} />
        <Chip label={`Approved: ${filtered.filter(o => o.merchStatus === "Approved").length}`} />
        <Chip label={`Discussion: ${filtered.filter(o => o.merchStatus === "Discussion").length}`} />
        <Chip label={`Rejected: ${filtered.filter(o => o.merchStatus === "Rejected").length}`} />
      </Box>

      {/* TABLE */}
      <Paper sx={{ borderRadius: 3, overflow: "hidden" }}>
        {loading ? (
          <Box sx={{ p: 2 }}>
            {[...Array(6)].map((_, i) => (
              <Box key={i} sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr', gap: 2, mb: 2 }}>
                <Skeleton variant="rectangular" height={28} />
                <Skeleton variant="rectangular" height={28} />
                <Skeleton variant="rectangular" height={28} />
                <Skeleton variant="rectangular" height={28} />
                <Skeleton variant="rectangular" height={28} />
                <Skeleton variant="rectangular" height={28} />
              </Box>
            ))}
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow sx={{ bgcolor: "action.hover" }}>
                    <TableCell>Order</TableCell>
                    <TableCell>Store</TableCell>
                    <TableCell>Client</TableCell>
                    <TableCell>Item</TableCell>
                    <TableCell>Qty</TableCell>
                    <TableCell>Value</TableCell>
                    <TableCell>Delivery</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell>Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                        No orders found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedOrders.map(order => (
                      <TableRow key={order.id} hover onClick={() => navigate(`/merch/order/${order.id}`)} sx={{ cursor: "pointer" }}>
                        <TableCell>
                          <Typography fontWeight={600}>{order.orderNumber}</Typography>
                          <Typography variant="caption">{formatDate(order.dateOfOrder)}</Typography>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                            <StoreIcon fontSize="small" />
                            {order.storeLocation}
                          </Box>
                        </TableCell>
                        <TableCell>{order.clientName}</TableCell>
                        <TableCell>{order.itemCode}</TableCell>
                        <TableCell>{order.quantity}</TableCell>
                        <TableCell>₹{order.orderValue.toLocaleString()}</TableCell>
                        <TableCell>{formatDate(order.requestedDelivery)}</TableCell>
                        <TableCell>
                          <Chip size="small" label={order.merchStatus} sx={{ bgcolor: getBgColor(order.merchStatus), color: getColor(order.merchStatus) }} />
                        </TableCell>
                        <TableCell>
                          <Chip size="small" label={order.priority} color={priorityColors[order.priority] as any} />
                        </TableCell>
                        <TableCell>
                          <IconButton size="small" onClick={(e) => { e.stopPropagation(); navigate(`/merch/order/${order.id}`); }}>
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination count={filtered.length} rowsPerPage={rowsPerPage} page={page} rowsPerPageOptions={[5, 10, 25, 50]} onRowsPerPageChange={handleChangeRowsPerPage} onPageChange={handleChangePage} />
          </>
        )}
      </Paper>
    </Box>
  );
}
