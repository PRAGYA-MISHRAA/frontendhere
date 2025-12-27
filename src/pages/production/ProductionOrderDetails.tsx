import React, { useState, useMemo, useEffect } from "react";

import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Chip,
  IconButton,
  Tabs,
  Tab,
  LinearProgress,
  Alert,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Divider,
  Stack,
  Card,
  CardContent,
  Container,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  SelectChangeEvent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { useOrders } from "../../context/OrderContext";
import { useAuth } from "../../context/AuthContext";
import { useNotificationActions } from "../../services/notificationService";
import { ProductionStage } from "../../types/OrderType";
import {
  ArrowBack,
  Edit,
  Save,
  Print,
  Download,
  Timeline,
  ChevronLeft,
  ChevronRight,
} from "@mui/icons-material";

/* ---------------- STAGES ---------------- */
const stageLabels: ProductionStage[] = [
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

export default function ProductionOrderDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { orders, updateOrder } = useOrders();
  const { user } = useAuth();
  const { notifyProductionComplete } = useNotificationActions();

  const order = useMemo(() => orders.find((o) => o.id === id) ?? null, [orders, id]);

  const [activeTab, setActiveTab] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);
  const [editedStage, setEditedStage] = useState<ProductionStage>("NotStarted");

  const [moveDialog, setMoveDialog] = useState<{ open: boolean; target: ProductionStage | null }>({ open: false, target: null });
  const [note, setNote] = useState("");

  useEffect(() => {
    if (order) setEditedStage(order.productionStage as ProductionStage);
  }, [order]);

  const handleToggleEdit = async () => {
    if (!order) return;
    if (!isEditing) { setIsEditing(true); return; }
    await updateOrder(order.id, { productionStage: editedStage, status: editedStage === "Completed" ? "Completed" : "Processing", updatedAt: new Date().toISOString() });
    setIsEditing(false);
  };

  const handleCompleteProduction = async () => {
    if (!order) return;
    setIsCompleting(true);
    try {
      await updateOrder(order.id, { ...order, status: "Completed", productionStage: "Completed", updatedAt: new Date().toISOString() });
      notifyProductionComplete({ orderId: order.id, metadata: { completedBy: user?.name || "Production Team", completedAt: new Date().toISOString(), orderNumber: order.orderNumber, itemName: order.itemName } });
      alert("Production marked as complete. Store team has been notified.");
      navigate("/production/orders");
    } catch (error) {
      console.error("Error completing production:", error);
      alert("Failed to complete production. Please try again.");
    } finally { setIsCompleting(false); }
  };

  if (!order) {
    return (
      <Container maxWidth="xl" sx={{ py: 4, textAlign: "center" }}>
        <Typography variant="h4" sx={{ mb: 3 }}>Order Not Found</Typography>
        <Button variant="contained" onClick={() => navigate("/production/orders")}>Back to Orders</Button>
      </Container>
    );
  }

  const stageIndex = stageLabels.indexOf(order.productionStage as ProductionStage);
  const progress = Math.floor(((stageIndex + 1) / stageLabels.length) * 100);

  const getStageColor = (stage: string) => {
    const map: Record<string, string> = {
      "Dyeing/Printing": "#8b5cf6",
      Embroidery: "#3b82f6",
      Cutting: "#10b981",
      Stitching: "#f59e0b",
      "Finishing & QC": "#ef4444",
      "Inventory Inward": "#6366f1",
      Dispatch: "#0ea5e9",
      Completed: "#16a34a",
      NotStarted: "#6b7280",
    };
    return map[stage] || "#6b7280";
  };

  const prevStage = stageIndex > 0 ? stageLabels[stageIndex - 1] : null;
  const nextStage = stageIndex < stageLabels.length - 1 ? stageLabels[stageIndex + 1] : null;

  const openMove = (target: ProductionStage | null) => setMoveDialog({ open: true, target });
  const confirmMove = async () => {
    if (!moveDialog.open || !moveDialog.target) return;
    await updateOrder(order.id, { productionStage: moveDialog.target, internalNotes: note });
    setMoveDialog({ open: false, target: null });
    setNote("");
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* HEADER */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <IconButton onClick={() => navigate("/production/orders")} sx={{ border: 1, borderColor: "divider" }}>
            <ArrowBack />
          </IconButton>
          <Box>
            <Typography variant="h4">Order Details</Typography>
            <Typography color="text.secondary">Order #{order.id} • Style: {order.itemCode}</Typography>
          </Box>
        </Box>
        <Box sx={{ display: "flex", gap: 1 }}>
          <Button startIcon={<Print />} variant="outlined">Print</Button>
          <Button startIcon={<Download />} variant="outlined">Export</Button>
          <Button startIcon={isEditing ? <Save /> : <Edit />} variant="contained" onClick={handleToggleEdit} sx={{ bgcolor: "#10b981", "&:hover": { bgcolor: "#059669" } }}>{isEditing ? "Save Changes" : "Edit Order"}</Button>
        </Box>
      </Box>

      {/* SUMMARY */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: 3 }}>
          <Box><Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Store</Typography><Typography variant="h6">{order.store}</Typography></Box>
          <Box><Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Client</Typography><Typography variant="h6">{order.clientName}</Typography></Box>
          <Box><Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Quantity</Typography><Typography variant="h6">{order.quantity} units</Typography></Box>
          <Box><Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Delivery Date</Typography><Typography variant="h6">{order.deliveryDate}</Typography></Box>
        </Box>
        <Divider sx={{ my: 3 }} />
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Current Stage</Typography>
            {isEditing ? (
              <FormControl size="small" sx={{ minWidth: 220 }}>
                <InputLabel>Stage</InputLabel>
                <Select value={editedStage} label="Stage" onChange={(e: SelectChangeEvent) => setEditedStage(e.target.value as ProductionStage)}>
                  {stageLabels.map((s) => (<MenuItem key={s} value={s}>{s}</MenuItem>))}
                </Select>
              </FormControl>
            ) : (
              <Chip label={order.productionStage} sx={{ bgcolor: getStageColor(order.productionStage), color: "white", fontWeight: 600 }} />
            )}
          </Box>
          <Box sx={{ width: 300 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 1 }}>Progress</Typography>
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
              <LinearProgress value={progress} variant="determinate" sx={{ height: 8, borderRadius: 4, flexGrow: 1, bgcolor: "grey.100" }} />
              <Typography variant="body2" fontWeight={600}>{progress}%</Typography>
            </Box>
          </Box>
          <Box>
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" startIcon={<ChevronLeft />} disabled={!prevStage} onClick={() => openMove(prevStage)}>
                Previous
              </Button>
              <Button variant="contained" startIcon={<ChevronRight />} disabled={!nextStage} onClick={() => openMove(nextStage)}>
                Next
              </Button>
            </Stack>
          </Box>
        </Box>
      </Paper>

      {/* TABS SECTION */}
      <Paper sx={{ mb: 4, borderRadius: 2, overflow: "hidden" }}>
        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs value={activeTab} onChange={(e, v) => setActiveTab(v)}>
            <Tab label="Production Stages" />
            <Tab label="Order Summary" />
            <Tab label="Materials & Inventory" />
            <Tab label="Quality & Remarks" />
            <Tab label="Dispatch" />
          </Tabs>
        </Box>
        <Box sx={{ p: 3 }}>
          {activeTab === 0 && (
            <Stack spacing={2}>
              {stageLabels.map((stage, i) => (
                <Card key={stage} variant="outlined" sx={{ borderLeft: 4, borderLeftColor: getStageColor(stage), "&:hover": { bgcolor: "action.hover" } }}>
                  <CardContent>
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Box>
                        <Typography variant="h6">{stage}</Typography>
                        <Typography variant="body2" color="text.secondary">{i < stageIndex ? "Completed" : i === stageIndex ? "In Progress" : "Not Started"}</Typography>
                      </Box>
                      <Chip label={i < stageIndex ? "COMPLETED" : i === stageIndex ? "IN PROGRESS" : "PENDING"} color={i < stageIndex ? "success" : i === stageIndex ? "primary" : "default"} size="small" sx={{ fontWeight: 600 }} />
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
          {activeTab === 1 && (<Box><Typography variant="h6" sx={{ mb: 3 }}>Order Summary</Typography><Paper variant="outlined" sx={{ p: 3, bgcolor: "grey.50" }}><Typography color="text.secondary">{order.clientNotes || "No special instructions provided."}</Typography></Paper></Box>)}
          {activeTab === 2 && (<Box><Typography variant="h6" sx={{ mb: 3 }}>Materials & Inventory</Typography><Alert severity="warning" sx={{ mb: 3 }}>Inventory check required before finishing stage.</Alert><TextField multiline rows={4} fullWidth label="Material Requirements" placeholder="List materials needed for this order..." /></Box>)}
          {activeTab === 3 && (<Box><Typography variant="h6" sx={{ mb: 3 }}>Quality & Remarks</Typography><TextField multiline rows={4} fullWidth label="QC Notes" placeholder="Add quality control notes..." /></Box>)}
          {activeTab === 4 && (<Box><Typography variant="h6" sx={{ mb: 3 }}>Dispatch Information</Typography><Button fullWidth size="large" variant="contained" onClick={handleCompleteProduction} disabled={isCompleting} sx={{ bgcolor: "#10b981", "&:hover": { bgcolor: "#059669" }, height: 56, '&.Mui-disabled': { bgcolor: 'grey.300', color: 'grey.600' } }}>{isCompleting ? 'Completing...' : 'Mark as Dispatched & Complete'}</Button></Box>)}
        </Box>
      </Paper>

      {/* STAGE HISTORY */}
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
          <Timeline color="primary" />
          <Typography variant="h6">Stage History</Typography>
        </Box>
        {order.stageHistory && order.stageHistory.length > 0 ? (
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ bgcolor: "grey.50" }}>
                  <TableCell>Stage</TableCell>
                  <TableCell>Started</TableCell>
                  <TableCell>Ended</TableCell>
                  <TableCell>Duration</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {order.stageHistory.map((h, i) => {
                  const startDate = new Date(h.startedAt);
                  const endDate = h.endedAt ? new Date(h.endedAt) : null;
                  const duration = endDate ? `${Math.round((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24))} days` : "In Progress";
                  return (
                    <TableRow key={i} hover>
                      <TableCell><Chip label={h.stage} size="small" sx={{ bgcolor: getStageColor(h.stage), color: "white" }} /></TableCell>
                      <TableCell>{startDate.toLocaleString()}</TableCell>
                      <TableCell>{endDate ? endDate.toLocaleString() : "—"}</TableCell>
                      <TableCell>{duration}</TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        ) : (
          <Alert severity="info">No stage history available for this order.</Alert>
        )}
      </Paper>

      {/* Move dialog */}
      <Dialog open={moveDialog.open} onClose={() => setMoveDialog({ open: false, target: null })}>
        <DialogTitle>Move stage</DialogTitle>
        <DialogContent>
          <TextField fullWidth multiline minRows={2} label="Note (optional)" value={note} onChange={(e) => setNote(e.target.value)} sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setMoveDialog({ open: false, target: null })}>Cancel</Button>
          <Button variant="contained" onClick={confirmMove} disabled={!moveDialog.target}>Move</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}
