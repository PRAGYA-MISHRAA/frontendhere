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
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Skeleton,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ClearIcon from "@mui/icons-material/Clear";
import PlayCircleIcon from "@mui/icons-material/PlayCircle";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";

import { useOrders } from "../../context/OrderContext";
import { ProductionStage } from "../../types/OrderType";

const STAGE_OPTIONS = [
  { value: "All", label: "All Stages" },
  { value: "NotStarted", label: "Not Started" },
  { value: "Dyeing/Printing", label: "Dyeing/Printing" },
  { value: "Embroidery", label: "Embroidery" },
  { value: "Cutting", label: "Cutting" },
  { value: "Stitching", label: "Stitching" },
  { value: "Finishing & QC", label: "Finishing & QC" },
  { value: "Inventory Inward", label: "Inventory Inward" },
  { value: "Dispatch", label: "Dispatch" },
  { value: "Completed", label: "Completed" },
];

const STAGES: ProductionStage[] = [
  "NotStarted",
  "Dyeing/Printing",
  "Embroidery",
  "Cutting",
  "Stitching",
  "Finishing & QC",
  "Inventory Inward",
  "Dispatch",
  "Completed",
];

export default function ProductionOrderList() {
  const navigate = useNavigate();
  const { orders, updateOrder } = useOrders();

  const productionOrders = useMemo(() => {
    return orders.filter((o) => o.merchStatus === "Approved");
  }, [orders]);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [stageFilter, setStageFilter] = useState("All");
  const [dateQuick, setDateQuick] = useState<"All" | "Today" | "Week" | "Month">("All");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(t);
  }, [search]);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const fromForQuick = (q: typeof dateQuick) => {
      if (q === "Today") {
        const d = new Date();
        d.setHours(0, 0, 0, 0);
        return d;
      }
      if (q === "Week") return new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      if (q === "Month") return new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      return null;
    };
    const from = fromForQuick(dateQuick);

    return productionOrders.filter((order) => {
      if (from) {
        const created = new Date(order.createdAt);
        if (!(created >= from && created <= now)) return false;
      }

      const term = debouncedSearch.toLowerCase();
      const matchSearch =
        order.orderNumber?.toLowerCase().includes(term) ||
        order.clientName?.toLowerCase().includes(term) ||
        order.itemCode?.toLowerCase().includes(term);

      if (debouncedSearch && !matchSearch) return false;
      if (stageFilter !== "All" && order.productionStage !== stageFilter) return false;
      return true;
    });
  }, [productionOrders, debouncedSearch, stageFilter, dateQuick]);

  const getStageColor = (stage: string) => {
    const colors: Record<string, { bg: string; color: string }> = {
      "Dyeing/Printing": { bg: "#f3e5f5", color: "#8b5cf6" },
      Embroidery: { bg: "#e3f2fd", color: "#3b82f6" },
      Cutting: { bg: "#e8f5e9", color: "#10b981" },
      Stitching: { bg: "#fff8e1", color: "#f59e0b" },
      "Finishing & QC": { bg: "#ffebee", color: "#ef4444" },
      "Inventory Inward": { bg: "#e8eaf6", color: "#6366f1" },
      Dispatch: { bg: "#e0f7fa", color: "#0ea5e9" },
      Completed: { bg: "#e8f5e9", color: "#16a34a" },
      NotStarted: { bg: "#fafafa", color: "#6b7280" },
    };
    return colors[stage] || { bg: "#f5f5f5", color: "#757575" };
  };

  const clearFilters = () => {
    setSearch("");
    setStageFilter("All");
    setDateQuick("All");
  };

  const hasActiveFilters = search || stageFilter !== "All" || dateQuick !== "All";
  const paginatedOrders = filteredOrders.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage);

  const stats = {
    total: productionOrders.length,
    inProgress: productionOrders.filter((o) => o.productionStage !== "Completed" && o.productionStage !== "NotStarted").length,
    completed: productionOrders.filter((o) => o.productionStage === "Completed").length,
    dispatch: productionOrders.filter((o) => o.productionStage === "Dispatch").length,
  };

  const nextStage = (stage: ProductionStage): ProductionStage | null => {
    const idx = STAGES.indexOf(stage);
    if (idx < 0 || idx >= STAGES.length - 1) return null;
    return STAGES[idx + 1];
  };

  const [moveDialog, setMoveDialog] = useState<{ open: boolean; orderId: string | null; target: ProductionStage | null }>({ open: false, orderId: null, target: null });
  const [note, setNote] = useState("");

  const openMoveDialog = (orderId: string, current: ProductionStage) => {
    const target = nextStage(current);
    setMoveDialog({ open: true, orderId, target });
  };

  const confirmMove = () => {
    if (!moveDialog.open || !moveDialog.orderId || !moveDialog.target) return;
    updateOrder(moveDialog.orderId, { productionStage: moveDialog.target, internalNotes: note });
    setMoveDialog({ open: false, orderId: null, target: null });
    setNote("");
  };

  useEffect(() => { setLoading(false); }, []);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* HEADER */}
      <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, justifyContent: "space-between", alignItems: { xs: "flex-start", sm: "center" }, gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Production Orders</Typography>
          <Typography variant="body2" color="text.secondary">{stats.total} orders • {stats.inProgress} in progress</Typography>
        </Box>
        <Button variant="contained" startIcon={<PlayCircleIcon />} onClick={() => navigate("/production/board")} sx={{ background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)" }}>Board View</Button>
      </Box>

      {/* FILTERS */}
      <Paper elevation={0} sx={{ p: 2, mb: 3, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
          <FilterListIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          <Typography variant="subtitle2" fontWeight={600}>Filters</Typography>
          {hasActiveFilters && (<Button size="small" startIcon={<ClearIcon />} onClick={clearFilters} sx={{ ml: 'auto' }}>Clear</Button>)}
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' }, gap: 2 }}>
          <TextField placeholder="Search by order no, client, item..." fullWidth size="small" value={search} onChange={(e) => setSearch(e.target.value)} InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ color: 'text.secondary', fontSize: 20 }} /></InputAdornment>, }} />
          <TextField select fullWidth size="small" label="Production Stage" value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
            {STAGE_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
          </TextField>
        </Box>
        <Stack direction="row" spacing={1} sx={{ mt: 2 }}>
          {(["All", "Today", "Week", "Month"] as const).map((chip) => (
            <Chip key={chip} label={chip} clickable color={dateQuick === chip ? "primary" : "default"} onClick={() => setDateQuick(chip)} sx={{ height: 28, fontSize: '0.75rem' }} />
          ))}
        </Stack>
      </Paper>

      {/* TABLE */}
      <Paper elevation={0} sx={{ borderRadius: 2, border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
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
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'grey.50' }}>
                    <TableCell sx={{ fontWeight: 600, py: 1.5 }}>Order No.</TableCell>
                    <TableCell sx={{ fontWeight: 600, py: 1.5 }}>Client</TableCell>
                    <TableCell sx={{ fontWeight: 600, py: 1.5, display: { xs: 'none', md: 'table-cell' } }}>Item</TableCell>
                    <TableCell sx={{ fontWeight: 600, py: 1.5 }} align="right">Value</TableCell>
                    <TableCell sx={{ fontWeight: 600, py: 1.5 }}>Stage</TableCell>
                    <TableCell sx={{ fontWeight: 600, py: 1.5 }} align="center">Action</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedOrders.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} sx={{ textAlign: 'center', py: 4 }}>
                        <Typography color="text.secondary">No orders found</Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedOrders.map((order) => {
                      const stageStyle = getStageColor(order.productionStage);
                      const idx = STAGES.indexOf(order.productionStage as ProductionStage);
                      const target = idx >= 0 && idx < STAGES.length - 1 ? STAGES[idx + 1] : null;
                      return (
                        <TableRow key={order.id} hover sx={{ cursor: 'pointer' }} onClick={() => navigate(`/production/order/${order.id}`)}>
                          <TableCell sx={{ py: 1.5 }}>
                            <Typography variant="body2" fontWeight={600} color="#1976d2">{order.orderNumber}</Typography>
                            <Typography variant="caption" color="text.secondary">{order.dateOfOrder}</Typography>
                          </TableCell>
                          <TableCell sx={{ py: 1.5 }}>
                            <Typography variant="body2" fontWeight={500}>{order.clientName}</Typography>
                          </TableCell>
                          <TableCell sx={{ py: 1.5, display: { xs: 'none', md: 'table-cell' } }}>
                            <Typography variant="body2" noWrap sx={{ maxWidth: 150 }}>{order.itemCode}</Typography>
                            <Typography variant="caption" color="text.secondary">Qty: {order.quantity}</Typography>
                          </TableCell>
                          <TableCell sx={{ py: 1.5 }} align="right">
                            <Typography variant="body2" fontWeight={700}>₹{order.orderValue?.toLocaleString()}</Typography>
                          </TableCell>
                          <TableCell sx={{ py: 1.5 }}>
                            <Chip size="small" label={order.productionStage || 'Not Started'} sx={{ height: 24, fontSize: '0.7rem', fontWeight: 600, bgcolor: stageStyle.bg, color: stageStyle.color }} />
                          </TableCell>
                          <TableCell sx={{ py: 1.5 }} align="center">
                            <Stack direction="row" spacing={1} justifyContent="center" onClick={(e) => e.stopPropagation()}>
                              <Tooltip title={target ? `Move to ${target}` : 'No next stage'}>
                                <span>
                                  <IconButton size="small" disabled={!target} onClick={() => openMoveDialog(order.id, order.productionStage as ProductionStage)} sx={{ color: 'text.secondary', '&:hover': { color: '#1976d2', bgcolor: alpha('#1976d2', 0.1) } }}>
                                    <ArrowForwardIcon fontSize="small" />
                                  </IconButton>
                                </span>
                              </Tooltip>
                              <Tooltip title="View Details">
                                <IconButton size="small" onClick={() => navigate(`/production/order/${order.id}`)} sx={{ color: 'text.secondary', '&:hover': { color: '#1976d2', bgcolor: alpha('#1976d2', 0.1) } }}>
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Stack>
                          </TableCell>
                        </TableRow>
                      );
                    })
                  )}
                </TableBody>
              </Table>
            </TableContainer>
        <TablePagination component="div" count={filteredOrders.length} page={page} onPageChange={(_, newPage) => setPage(newPage)} rowsPerPage={rowsPerPage} onRowsPerPageChange={(e) => { setRowsPerPage(parseInt(e.target.value, 10)); setPage(0); }} rowsPerPageOptions={[10, 25, 50]} sx={{ borderTop: '1px solid', borderColor: 'divider' }} />
          </>
        )}
      </Paper>

      {/* Move dialog */}
      <Dialog open={moveDialog.open} onClose={() => setMoveDialog({ open: false, orderId: null, target: null })}>
        <DialogTitle>Move to next stage</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline minRows={2} label="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMoveDialog({ open: false, orderId: null, target: null })}>Cancel</Button>
          <Button variant="contained" onClick={confirmMove} disabled={!moveDialog.target}>Move</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
