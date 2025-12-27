import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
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
  alpha,
  Tooltip,
  Stack,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import FilterListIcon from "@mui/icons-material/FilterList";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ListAltIcon from "@mui/icons-material/ListAlt";
import ClearIcon from "@mui/icons-material/Clear";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";

import { useOrders } from "../../context/OrderContext";
import { ProductionStage } from "../../types/OrderType";

const STAGES: { key: ProductionStage; label: string; color: string }[] = [
  { key: "NotStarted", label: "Not Started", color: "#6b7280" },
  { key: "Dyeing/Printing", label: "Dyeing", color: "#8b5cf6" },
  { key: "Embroidery", label: "Embroidery", color: "#3b82f6" },
  { key: "Cutting", label: "Cutting", color: "#10b981" },
  { key: "Stitching", label: "Stitching", color: "#f59e0b" },
  { key: "Finishing & QC", label: "QC", color: "#ef4444" },
  { key: "Inventory Inward", label: "Inventory", color: "#6366f1" },
  { key: "Dispatch", label: "Dispatch", color: "#0ea5e9" },
  { key: "Completed", label: "Completed", color: "#16a34a" },
];

export default function ProductionBoard() {
  const navigate = useNavigate();
  const { orders, updateOrder } = useOrders();

  const [search, setSearch] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("All");

  const productionOrders = useMemo(() => {
    return orders
      .filter((o) => o.merchStatus === "Approved")
      .map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber || o.id,
        clientName: o.clientName || "N/A",
        itemCode: o.itemCode || "N/A",
        quantity: o.quantity || 0,
        priority: o.priority?.toLowerCase() || "normal",
        productionStage: (o.productionStage as ProductionStage) || "NotStarted",
        orderValue: o.orderValue || 0,
      }));
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return productionOrders.filter((o) => {
      const q = search.toLowerCase();
      const matchesSearch =
        o.orderNumber.toLowerCase().includes(q) ||
        o.clientName.toLowerCase().includes(q) ||
        o.itemCode.toLowerCase().includes(q);
      const matchesPriority = priorityFilter === "All" || o.priority === priorityFilter.toLowerCase();
      return matchesSearch && matchesPriority;
    });
  }, [productionOrders, search, priorityFilter]);

  const ordersByStage = useMemo(() => {
    const map: Record<string, typeof filteredOrders> = {};
    STAGES.forEach((s) => (map[s.key] = []));
    filteredOrders.forEach((o) => {
      const key = o.productionStage as string;
      if (map[key]) map[key].push(o);
    });
    return map;
  }, [filteredOrders]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return { bg: "#ffebee", color: "#c62828" };
      case "high":
        return { bg: "#fff8e1", color: "#f57c00" };
      default:
        return { bg: "#f5f5f5", color: "#757575" };
    }
  };

  const getNextStage = (stage: ProductionStage): ProductionStage | null => {
    const idx = STAGES.findIndex((s) => s.key === stage);
    if (idx < 0 || idx >= STAGES.length - 1) return null;
    return STAGES[idx + 1].key;
  };

  const getPrevStage = (stage: ProductionStage): ProductionStage | null => {
    const idx = STAGES.findIndex((s) => s.key === stage);
    if (idx <= 0) return null;
    return STAGES[idx - 1].key;
  };

  const moveToStage = (orderId: string, target: ProductionStage | null) => {
    if (!target) return;
    updateOrder(orderId, { productionStage: target });
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* HEADER */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700}>
            Production Board
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Track orders across production stages
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<ListAltIcon />}
          onClick={() => navigate("/production/orders")}
          sx={{ background: "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)" }}
        >
          List View
        </Button>
      </Box>

      {/* FILTERS */}
      <Paper
        elevation={0}
        sx={{ p: 2, mb: 3, borderRadius: 2, border: "1px solid", borderColor: "divider" }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2 }}>
          <FilterListIcon sx={{ color: "text.secondary", fontSize: 20 }} />
          <Typography variant="subtitle2" fontWeight={600}>
            Filters
          </Typography>
          {(search || priorityFilter !== "All") && (
            <Button
              size="small"
              startIcon={<ClearIcon />}
              onClick={() => {
                setSearch("");
                setPriorityFilter("All");
              }}
              sx={{ ml: "auto" }}
            >
              Clear
            </Button>
          )}
        </Box>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "2fr 1fr" }, gap: 2 }}>
          <TextField
            size="small"
            placeholder="Search order / client / item..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 20 }} />
                </InputAdornment>
              ),
            }}
          />
          <TextField
            select
            size="small"
            label="Priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <MenuItem value="All">All Priorities</MenuItem>
            <MenuItem value="normal">Normal</MenuItem>
            <MenuItem value="high">High</MenuItem>
            <MenuItem value="urgent">Urgent</MenuItem>
          </TextField>
        </Box>
      </Paper>

      {/* BOARD */}
      <Box sx={{ overflowX: "auto", pb: 2 }}>
        <Box sx={{ display: "flex", gap: 2, minWidth: { xs: STAGES.length * 220, md: "auto" } }}>
          {STAGES.map((stage) => (
            <Paper
              key={stage.key}
              elevation={0}
              sx={{
                flex: { xs: "none", md: 1 },
                width: { xs: 220, md: "auto" },
                minWidth: 200,
                maxWidth: 300,
                borderRadius: 2,
                border: "1px solid",
                borderColor: "divider",
                display: "flex",
                flexDirection: "column",
                maxHeight: 520,
              }}
            >
              {/* STAGE HEADER */}
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  borderBottom: "1px solid",
                  borderColor: "divider",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  bgcolor: alpha(stage.color, 0.08),
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Box sx={{ width: 8, height: 8, borderRadius: "50%", bgcolor: stage.color }} />
                  <Typography variant="subtitle2" fontWeight={600} sx={{ fontSize: "0.8rem" }}>
                    {stage.label}
                  </Typography>
                </Box>
                <Chip
                  size="small"
                  label={ordersByStage[stage.key]?.length || 0}
                  sx={{ height: 20, fontSize: "0.7rem", fontWeight: 600, bgcolor: alpha(stage.color, 0.15), color: stage.color }}
                />
              </Box>

              {/* ORDERS LIST */}
              <Box sx={{ flex: 1, p: 1, overflowY: "auto" }}>
                {ordersByStage[stage.key]?.length === 0 ? (
                  <Typography variant="caption" color="text.secondary" sx={{ p: 2, display: "block", textAlign: "center" }}>
                    No orders
                  </Typography>
                ) : (
                  ordersByStage[stage.key]?.map((o) => {
                    const priorityStyle = getPriorityColor(o.priority);
                    const prev = getPrevStage(o.productionStage as ProductionStage);
                    const next = getNextStage(o.productionStage as ProductionStage);

                    return (
                      <Paper
                        key={o.id}
                        elevation={0}
                        sx={{
                          p: 1.25,
                          mb: 1,
                          borderRadius: 1.5,
                          border: "1px solid",
                          borderColor: "divider",
                          transition: "all 0.2s",
                          "&:hover": { borderColor: stage.color, bgcolor: alpha(stage.color, 0.04) },
                        }}
                      >
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.5 }}>
                          <Typography variant="caption" fontWeight={600} color="#1976d2">
                            {o.orderNumber}
                          </Typography>
                          <Chip size="small" label={o.priority} sx={{ height: 18, fontSize: "0.6rem", fontWeight: 600, bgcolor: priorityStyle.bg, color: priorityStyle.color }} />
                        </Box>
                        <Typography variant="body2" fontWeight={500} noWrap sx={{ mb: 0.5 }}>
                          {o.clientName}
                        </Typography>
                        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            {o.itemCode} • Qty: {o.quantity}
                          </Typography>
                          <Tooltip title="View Details">
                            <IconButton size="small" onClick={() => navigate(`/production/order/${o.id}`)} sx={{ p: 0.5, color: "text.secondary", "&:hover": { color: stage.color } }}>
                              <VisibilityIcon sx={{ fontSize: 16 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
                        <Stack direction="row" spacing={1} justifyContent="space-between">
                          <Tooltip title={prev ? `Move to ${prev}` : "No previous stage"}>
                            <span>
                              <IconButton size="small" disabled={!prev} onClick={() => moveToStage(o.id, prev)}>
                                <ChevronLeftIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </span>
                          </Tooltip>
                          <Tooltip title={next ? `Move to ${next}` : "No next stage"}>
                            <span>
                              <IconButton size="small" disabled={!next} onClick={() => moveToStage(o.id, next)}>
                                <ChevronRightIcon sx={{ fontSize: 18 }} />
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Stack>
                      </Paper>
                    );
                  })
                )}
              </Box>
            </Paper>
          ))}
        </Box>
      </Box>
    </Box>
  );
}
