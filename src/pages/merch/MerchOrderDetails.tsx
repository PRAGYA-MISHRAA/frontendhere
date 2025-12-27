import { useState, useMemo } from "react";
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Chip,
  Divider,
  Card,
  CardContent,
  IconButton,
  Stack,
  Alert,
  Snackbar,
  alpha,
  useTheme,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemAvatar,
  Avatar,
  ListItemText,
} from "@mui/material";
import {
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Forum as ForumIcon,
  ArrowBack as ArrowBackIcon,
  Store as StoreIcon,
  CalendarToday as CalendarIcon,
  History as HistoryIcon,
  AttachFile as AttachFileIcon,
  Send as SendIcon,
} from "@mui/icons-material";
import { useParams, useNavigate } from "react-router-dom";
import { useOrders } from "../../context/OrderContext";
import { useAuth } from "../../context/AuthContext";
import { useNotificationActions } from "../../services/notificationService";
import { format } from "date-fns";

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return <div hidden={value !== index} {...other}>{value === index && <Box sx={{ pt: 3 }}>{children}</Box>}</div>;
}

export default function MerchOrderDetails() {
  const theme = useTheme();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { orders, updateMerchStatus, updateOrder } = useOrders();
  const { notifyOrderVerified, notifyOrderRejected, notifyProductionStarted, notifyMerchDiscussion } = useNotificationActions();

  const [tabValue, setTabValue] = useState(0);
  const [remarks, setRemarks] = useState("");
  const [discussionInput, setDiscussionInput] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, message: "", type: "success" as "success" | "error" | "info" });

  const order = useMemo(() => orders.find((o) => o.id === id), [orders, id]);
  if (!order) {
    return (
      <Box sx={{ p: 3, textAlign: "center" }}>
        <Typography variant="h5" color="error">Order not found</Typography>
        <Button sx={{ mt: 2 }} onClick={() => navigate("/merch/orders")}>Back to Orders</Button>
      </Box>
    );
  }

  const statusColors = {
    Pending: theme.palette.warning.main,
    Approved: theme.palette.success.main,
    Rejected: theme.palette.error.main,
    Discussion: theme.palette.info.main,
  } as const;

  const priorityColors = {
    Normal: "default",
    High: "warning",
    Urgent: "error",
  } as const;

  const formatDate = (dateString: string) => format(new Date(dateString), "dd MMM yyyy");

  const calculateDaysLeft = (deliveryDate: string) => {
    const today = new Date();
    const delivery = new Date(deliveryDate);
    return Math.ceil((delivery.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  };
  const daysLeft = calculateDaysLeft(order.requestedDelivery);

  const handleAction = async (status: "Approved" | "Rejected" | "Discussion") => {
    if ((status === "Rejected" || status === "Discussion") && !remarks.trim()) {
      setSnackbar({ open: true, message: "Remarks required for rejection/discussion", type: "error" });
      return;
    }
    // Update merchandising status and send notifications
    updateMerchStatus(order.id, status, remarks);

    if (status === "Approved") {
      // Ensure production is initialized to NotStarted
      if (order.productionStage !== 'NotStarted') {
        updateOrder(order.id, { productionStage: 'NotStarted' });
      }
      // Notify store and production via dedicated service
      notifyOrderVerified({ orderId: order.id, metadata: { approvedBy: user?.name || 'Merchandising', orderNumber: order.orderNumber } });
      notifyProductionStarted({ orderId: order.id, metadata: { orderNumber: order.orderNumber, priority: order.priority, requestedDelivery: order.requestedDelivery } });
    } else if (status === "Rejected") {
      notifyOrderRejected({ orderId: order.id, reason: remarks, metadata: { rejectedBy: user?.name || 'Merchandising', orderNumber: order.orderNumber } });
    }

    setRemarks("");
    setSnackbar({ open: true, message: `Order ${status.toLowerCase()} successfully`, type: status === 'Approved' ? 'success' : 'info' });
    setTimeout(() => navigate("/merch/orders"), 1200);
  };

  const addDiscussionMessage = () => {
    const msg = discussionInput.trim();
    if (!msg) return;
    const next = [
      ...(order.discussionMessages || []),
      { id: crypto.randomUUID(), message: msg, author: user?.name || 'Merch', createdAt: new Date().toISOString() }
    ];
    // Persist discussion message to order
    updateOrder(order.id, { discussionMessages: next });
    // Update merch status and notify store
    updateMerchStatus(order.id, 'Discussion', msg);
    // Send a central notification to store so they see the discussion
    notifyMerchDiscussion({ orderId: order.id, message: msg, metadata: { author: user?.name || 'Merch'  }, to: 'store' });
    setDiscussionInput("");
    setSnackbar({ open: true, message: 'Discussion message added', type: 'success' });
  };

  return (
    <Box sx={{ p: 3, maxWidth: 1400, mx: "auto" }}>
      {/* HEADER */}
      <Box sx={{ display: "flex", alignItems: "center", mb: 4 }}>
        <IconButton sx={{ mr: 2 }} onClick={() => navigate("/merch/orders")}> <ArrowBackIcon /> </IconButton>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#1a237e" }}>Order Review</Typography>
          <Typography color="text.secondary">Review and take action on order #{order.orderNumber}</Typography>
        </Box>
        <Chip label={order.merchStatus} sx={{ bgcolor: alpha(statusColors[order.merchStatus], 0.1), color: statusColors[order.merchStatus], fontWeight: 600 }} />
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" }, gap: 3 }}>
        {/* LEFT */}
        <Paper sx={{ p: 3, borderRadius: 3 }}>
          <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mb: 3 }}>
            <Tab label="Order Details" icon={<StoreIcon />} iconPosition="start" />
            <Tab label="History" icon={<HistoryIcon />} iconPosition="start" />
            <Tab label="Attachments" icon={<AttachFileIcon />} iconPosition="start" />
            <Tab label="Discussion" icon={<ForumIcon />} iconPosition="start" />
          </Tabs>

          {/* Details */}
          <TabPanel value={tabValue} index={0}>
            <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
              <Card variant="outlined"><CardContent>
                <Typography variant="subtitle2" color="text.secondary">Order Number</Typography>
                <Typography variant="h6" fontWeight={600}>{order.orderNumber}</Typography>
              </CardContent></Card>
              <Card variant="outlined"><CardContent>
                <Typography variant="subtitle2" color="text.secondary">Delivery Date</Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <CalendarIcon fontSize="small" />
                  <Typography variant="h6">{formatDate(order.requestedDelivery)}</Typography>
                  <Chip size="small" label={`${daysLeft} days left`} color={daysLeft <= 7 ? "error" : daysLeft <= 14 ? "warning" : "success"} />
                </Box>
              </CardContent></Card>
              <Card variant="outlined"><CardContent>
                <Typography variant="subtitle2" color="text.secondary">Order Date</Typography>
                <Typography variant="h6" fontWeight={600}>{formatDate(order.dateOfOrder)}</Typography>
              </CardContent></Card>
              <Card variant="outlined"><CardContent>
                <Typography variant="subtitle2" color="text.secondary">Priority</Typography>
                <Chip label={order.priority} color={priorityColors[order.priority]} />
              </CardContent></Card>
            </Box>

            <Box sx={{ mt: 4 }}>
              <Typography variant="h6" fontWeight={600} mb={2}>Product Details</Typography>
              <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
                <Card variant="outlined"><CardContent>
                  <Typography variant="subtitle2" color="text.secondary">Item Code</Typography>
                  <Typography variant="h6" fontWeight={600}>{order.itemCode}</Typography>
                  <Typography variant="body2">{order.itemName}</Typography>
                </CardContent></Card>
                <Card variant="outlined"><CardContent>
                  <Typography variant="subtitle2" color="text.secondary">Category & Color</Typography>
                  <Box sx={{ display: "flex", gap: 1, mt: 1 }}>
                    <Chip label={order.category} size="small" />
                    <Chip label={order.colour} size="small" sx={{ bgcolor: order.colour.toLowerCase(), color: "white" }} />
                  </Box>
                </CardContent></Card>
              </Box>
            </Box>
          </TabPanel>

          {/* History */}
          <TabPanel value={tabValue} index={1}>
            <Typography variant="h6" mb={2} fontWeight={600}>Order Timeline</Typography>
            <Typography color="text.secondary">Decision and stage timeline can be rendered here.</Typography>
          </TabPanel>

          {/* Attachments */}
          <TabPanel value={tabValue} index={2}>
            <Typography variant="h6" mb={2} fontWeight={600}>Attachments</Typography>
            <Typography color="text.secondary">Images & files previews (if available) can be displayed here.</Typography>
          </TabPanel>

          {/* Discussion */}
          <TabPanel value={tabValue} index={3}>
            <Typography variant="h6" fontWeight={600} mb={2}>Discussion Thread</Typography>
            {(order.discussionMessages && order.discussionMessages.length > 0) ? (
              <List sx={{ mb: 2 }}>
                {[...order.discussionMessages].reverse().map((m) => (
                  <ListItem key={m.id} alignItems="flex-start">
                    <ListItemAvatar>
                      <Avatar>{(m.author || 'U').charAt(0).toUpperCase()}</Avatar>
                    </ListItemAvatar>
                    <ListItemText
                      primary={m.author || 'User'}
                      secondary={
                        <>
                          <Typography variant="body2" color="text.primary">{m.message}</Typography>
                          <Typography variant="caption" color="text.secondary">{format(new Date(m.createdAt), 'dd MMM yyyy, HH:mm')}</Typography>
                        </>
                      }
                    />
                  </ListItem>
                ))}
              </List>
            ) : (
              <Typography color="text.secondary" sx={{ mb: 2 }}>No messages yet.</Typography>
            )}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
              <TextField
                fullWidth
                placeholder="Add a discussion note..."
                value={discussionInput}
                onChange={(e) => setDiscussionInput(e.target.value)}
                multiline minRows={2}
              />
              <Button variant="contained" startIcon={<SendIcon />} onClick={addDiscussionMessage}>
                Post
              </Button>
            </Stack>
          </TabPanel>
        </Paper>

        {/* RIGHT ACTIONS */}
        <Paper sx={{ p: 3, borderRadius: 3, height: "fit-content" }}>
          <Typography variant="h6" fontWeight={600} mb={2}>Current Status</Typography>
          <Box sx={{ p: 2, borderRadius: 2, bgcolor: alpha(statusColors[order.merchStatus], 0.1), mb: 4 }}>
            <Typography variant="h5" fontWeight={700} sx={{ color: statusColors[order.merchStatus] }}>{order.merchStatus}</Typography>
          </Box>

          <Typography variant="h6" fontWeight={600} mb={2}>Remarks</Typography>
          <TextField fullWidth multiline rows={5} sx={{ mb: 3 }} value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Internal notes..." />

          <Stack spacing={2}>
            <Button variant="contained" color="success" startIcon={<CheckCircleIcon />} onClick={() => handleAction("Approved")}>Approve</Button>
            <Button variant="contained" color="info" startIcon={<ForumIcon />} onClick={() => handleAction("Discussion")}>Discussion</Button>
            <Button variant="contained" color="error" startIcon={<CancelIcon />} onClick={() => handleAction("Rejected")} disabled={!remarks.trim()}>Reject</Button>
          </Stack>
        </Paper>
      </Box>

      <Snackbar open={snackbar.open} autoHideDuration={3000} onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert severity={snackbar.type}>{snackbar.message}</Alert>
      </Snackbar>
    </Box>
  );
}
