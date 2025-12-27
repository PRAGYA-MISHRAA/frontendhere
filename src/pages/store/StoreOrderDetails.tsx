import { 
  Box, Typography, Paper, 
  Stepper, Step, StepLabel, 
  Dialog, DialogTitle, DialogContent, DialogActions, Button, Chip,
  Divider, Stack, List, ListItem, ListItemText, ListItemAvatar, Avatar, Snackbar, Alert, alpha, LinearProgress
} from "@mui/material";
import { useParams, useNavigate } from "react-router-dom";
import { useMemo, useState, useEffect } from "react";
import { useStore } from "../../context/StoreContext";
import { ProductionStage } from "../../types/OrderType";
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ForumIcon from '@mui/icons-material/Forum';
import { useNotifications } from '../../context/NotificationContext';

export default function StoreOrderDetails() {

  const { id } = useParams();
  const navigate = useNavigate();
  const { storeOrders } = useStore();
  const { notifications } = useNotifications();

  // derive order from storeOrders so the component re-renders when store data changes
  const order = id ? storeOrders.find(o => o.id === id) : undefined;

  // Snackbar to indicate real-time production updates
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string; severity?: 'success' | 'info' | 'warning' | 'error' }>({ open: false, message: '', severity: 'info' });

  // Pulse animation index when a stage update arrives
  const [pulseStage, setPulseStage] = useState<number | null>(null);


  const [open, setOpen] = useState(false);
  const [selectedStage, setSelectedStage] = useState<number | null>(null);

  const steps = [
    "Not Started",
    "Dyeing / Printing",
    "Embroidery",
    "Cutting",
    "Stitching",
    "Finishing + QC",
    "Inventory Inward",
    "Dispatch",
    "Completed"
  ];

  const stageKeys = useMemo<ProductionStage[]>(() => [
    "NotStarted",
    "Dyeing/Printing",
    "Embroidery",
    "Cutting",
    "Stitching",
    "Finishing & QC",
    "Inventory Inward",
    "Dispatch",
    "Completed"
  ], []);



  const currentStage = useMemo(() => {
    if (!order) return 0;
    const idx = stageKeys.indexOf(order.productionStage);
    return idx >= 0 ? idx : 0;
  }, [order, stageKeys]);

  useEffect(() => {
    if (!id) return;
    const relevant = notifications.find(n => (n.to === 'store' || n.to === 'all') && n.orderId === id && ['PRODUCTION_STARTED', 'PRODUCTION_COMPLETE', 'STAGE_UPDATED'].includes(n.type));
    if (relevant) {
      const text = relevant.type === 'PRODUCTION_COMPLETE' ? 'Production completed' : (relevant.type === 'PRODUCTION_STARTED' ? 'Production started' : 'Production stage updated');
      setSnackbar({ open: true, message: `${text} for ${relevant.orderId || ''}`, severity: 'info' });

      let stageIndex: number | null = null;
      const payloadStage = (relevant as any)?.payload?.stage;
      if (payloadStage) {
        stageIndex = stageKeys.indexOf(payloadStage);
      } else if (relevant.type === 'PRODUCTION_COMPLETE') {
        stageIndex = stageKeys.length - 1;
      } else {
        stageIndex = currentStage;
      }

      if (stageIndex !== null && stageIndex >= 0) {
        setPulseStage(stageIndex);
        setTimeout(() => setPulseStage(null), 2400);
      }
    }
  }, [notifications, id, stageKeys, currentStage]);

  const statusColors: Record<string, {bg: string; color: string}> = {
    'Pending': { bg: '#fff3e0', color: '#e65100' },
    'Approved': { bg: '#e8f5e9', color: '#2e7d32' },
    'Processing': { bg: '#e3f2fd', color: '#1565c0' },
    'Completed': { bg: '#f3e5f5', color: '#7b1fa2' },
    'Declined': { bg: '#ffebee', color: '#c62828' },
    'Draft': { bg: '#fafafa', color: '#616161' },
    'Discussion': { bg: '#e0f7fa', color: '#00838f' },
    'Cancelled': { bg: '#fbe9e7', color: '#bf360c' },
  };

  const stageTimestamps = useMemo<(string | null)[]>(() => {
    const base = new Array(stageKeys.length).fill(null) as (string | null)[];
    if (!order) return base;
    const history = Array.isArray(order.stageHistory) ? order.stageHistory : [];
    history.forEach(h => {
      const idx = stageKeys.indexOf(h.stage);
      if (idx >= 0) base[idx] = new Date(h.startedAt).toLocaleString();
    });
    return base;
  }, [order, stageKeys]);

  function handleStageClick(index: number) {
    setSelectedStage(index);
    setOpen(true);
  }

  function getDayDifference(index: number) {

    if (index === 0) return "";

    const prev = stageTimestamps[index - 1];
    const current = stageTimestamps[index];

    if (!prev || !current) return "";

    const prevDate = new Date(prev);
    const currDate = new Date(current);

    const diff = Math.round(
      (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    return diff === 0 
      ? "(Same day)"
      : diff === 1 
        ? "(After 1 day)"
        : `(After ${diff} days)`;
  }

  if (!order) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h5" color="error" mb={2}>
          Order not found
        </Typography>
        <Button variant="outlined" onClick={() => navigate("/store/orders")}>
          Back to Orders
        </Button>
      </Box>
    );
  }

  const statusStyle = statusColors[order.status] || { bg: '#f5f5f5', color: '#757575' };

  return (
    <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto', '@keyframes pulse': {
      '0%': { transform: 'scale(1)', opacity: 1 },
      '50%': { transform: 'scale(1.06)', opacity: 0.95 },
      '100%': { transform: 'scale(1)', opacity: 1 }
    } }}>

      {/* Header + Actions */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Button variant="text" onClick={() => navigate('/store/orders')} startIcon={<ArrowBackIcon />}>Back</Button>
          <Box>
            <Typography variant="h4" fontWeight={800} sx={{ letterSpacing: '-0.02em' }}>Order #{order.orderNumber}</Typography>
            <Typography variant="body2" color="text.secondary">Last updated {new Date(order.updatedAt).toLocaleString()}</Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Chip label={order.status} sx={{ bgcolor: statusStyle.bg, color: statusStyle.color, fontWeight: 700, px: 2, py: 0.5 }} />
          <Button variant="outlined" startIcon={<FileDownloadIcon />} onClick={() => { /* TODO: generate PDF */ }}>Download</Button>
          <Button variant="contained" startIcon={<ForumIcon />} onClick={() => navigate(`/store/order/${order.id}#discussion`)}>Message Merch</Button>
          <Button variant="text" startIcon={<VisibilityIcon />} onClick={() => navigate(`/production/order/${order.id}`)}>Open in Production</Button>
        </Box>
      </Box>

      {/* Header accent + progress */}
      <Paper sx={{ p: 2, mb: 3, borderRadius: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderLeft: `6px solid ${statusStyle.color}`, bgcolor: 'background.paper' }}>
        <Box>
          <Typography variant="subtitle2" color="text.secondary">Progress</Typography>
          <Typography variant="h6" fontWeight={700}>{Math.round((currentStage / (steps.length - 1)) * 100)}% Complete</Typography>
          <Box sx={{ width: { xs: 1, md: 540 }, mt: 1 }}>
            <LinearProgress variant="determinate" value={Math.round((currentStage / (steps.length - 1)) * 100)} sx={{ height: 8, borderRadius: 2 }} />
          </Box>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Chip label={`Qty: ${order.quantity}`} size="small" sx={{ fontWeight: 700 }} />
          <Chip label={`Value: ₹${order.orderValue?.toLocaleString()}`} size="small" sx={{ fontWeight: 700 }} />
          <Chip label={`Delivery: ${order.requestedDelivery}`} size="small" sx={{ fontWeight: 700 }} />
        </Box>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr' }, gap: { xs: 2, md: 4 } }}>
        <Box>
          {/* Timeline Card */}
          <Paper sx={{ p: 3, mb: 3, borderRadius: 3 }}>
            <Typography variant="h6" fontWeight={700} mb={2}>Production Timeline</Typography>
            <Stepper activeStep={currentStage} alternativeLabel>
              {steps.map((label, index) => (
                <Step key={label} onClick={() => handleStageClick(index)} sx={{ cursor: 'pointer' }}>
                  <StepLabel 
                    StepIconProps={{ sx: { color: index < currentStage ? 'success.main' : index === currentStage ? 'primary.main' : 'grey.500' } }}
                    sx={{ '& .MuiStepLabel-label': { fontWeight: index === currentStage ? 700 : 600, color: index === currentStage ? 'text.primary' : 'text.secondary' } }}
                  >
                    {label}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>

            <Box sx={{ mt: 3 }}>
              <List dense disablePadding>
                {stageTimestamps.map((time, index) => {
                  const completed = index < currentStage;
                  const active = index === currentStage;
                  return (
                    <ListItem key={index} sx={{ px: 0, py: 0.75, alignItems: 'center' }}>
                      <ListItemAvatar sx={{ minWidth: 44 }}>
                        <Avatar sx={(theme) => ({
                          bgcolor: completed ? 'success.main' : active ? 'primary.main' : 'grey.300',
                          color: 'white',
                          width: 36,
                          height: 36,
                          fontSize: '0.875rem',
                          transition: 'transform 300ms ease, box-shadow 300ms ease',
                          animation: pulseStage === index ? 'pulse 1.6s ease-in-out' : undefined,
                          boxShadow: pulseStage === index ? `0 6px 20px ${alpha(theme.palette.primary.main, 0.12)}` : undefined
                        })}>
                          {index + 1}
                        </Avatar>
                      </ListItemAvatar>

                      <ListItemText 
                        primary={<Typography sx={{ fontWeight: active ? 700 : 600, color: 'text.primary' }}>{steps[index]}</Typography>} 
                        secondary={<Typography sx={{ color: time ? 'text.primary' : 'text.secondary', fontSize: '0.875rem' }}>{time ? `${time} ${getDayDifference(index)}` : 'Not Started'}</Typography>} 
                      />

                      <Chip 
                        label={completed ? 'Done' : active ? 'In progress' : 'Pending'} 
                        size="small" 
                        color={completed ? 'success' : active ? 'primary' : undefined as any} 
                        variant={completed ? 'filled' : 'outlined'} 
                      />
                    </ListItem>
                  );
                })}
              </List>
            </Box> 
          </Paper>

          {/* Order Info */}
          <Paper sx={{ p: 3, borderRadius: 3, boxShadow: 1, border: '1px solid', borderColor: 'divider' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
              <Typography variant="h6" fontWeight={700}>Order Summary</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Chip label={order.status} sx={{ bgcolor: statusStyle.bg, color: statusStyle.color, fontWeight: 700 }} />
                <Button variant="outlined" startIcon={<FileDownloadIcon />} size="small">Export</Button>
              </Box>
            </Box>

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
              <Box>
                <Typography variant="caption" color="text.secondary">Client</Typography>
                <Typography fontWeight={600}>{order.clientName}</Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.secondary">Item Code</Typography>
                <Typography fontWeight={600}>{order.itemCode}</Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">Colour</Typography>
                <Typography>{order.colour}</Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">Quantity</Typography>
                <Typography>{order.quantity}</Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">Order Value</Typography>
                <Typography fontWeight={700}>₹{order.orderValue.toLocaleString()}</Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">Delivery Date</Typography>
                <Typography>{order.requestedDelivery}</Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">Store Location</Typography>
                <Typography>{order.storeLocation}</Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary">Ordered On</Typography>
                <Typography>{order.dateOfOrder}</Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" fontWeight={700} mb={1}>Attachments</Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              {order.productImage && (
                <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', boxShadow: 2 }}>
                  <img src={order.productImage} width={220} alt={order.orderNumber} style={{ display: 'block', objectFit: 'cover' }} />
                  <Box sx={{ position: 'absolute', right: 8, top: 8 }}>
                    <Button size="small" variant="contained" color="primary" startIcon={<VisibilityIcon />} sx={{ bgcolor: 'rgba(0,0,0,0.6)', '&:hover': { bgcolor: 'rgba(0,0,0,0.7)' }, minWidth: 36, height: 32, p: 0 }} />
                  </Box>
                </Box>
              )}
              {(order.additionalImages || []).map((img, i) => (
                <Box key={i} sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', boxShadow: 1 }}>
                  <img src={img} width={160} alt={`${order.orderNumber}-${i+1}`} style={{ display: 'block', objectFit: 'cover' }} />
                </Box>
              ))}
            </Box>

            <Divider sx={{ my: 3 }} />

            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: 2 }}>
              <Box>
                <Typography variant="h6" gutterBottom>Special Instructions</Typography>
                <Typography color="text.secondary">{order.specialInstructions || '-'}</Typography>
              </Box>
              <Box>
                <Typography variant="h6" gutterBottom>Internal Notes</Typography>
                <Typography color="text.secondary">{order.internalNotes || '-'}</Typography>
              </Box>
            </Box>

          </Paper>
        </Box>

        <Box>
          <Paper sx={{ p: 2, borderRadius: 3, mb: 3, borderLeft: `6px solid ${statusStyle.color}`, bgcolor: 'background.paper' }}>
            <Typography variant="subtitle2" color="text.secondary">Current Status</Typography>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1 }}>
              <Box>
                <Typography variant="h6" fontWeight={800} sx={{ color: statusStyle.color }}>{order.status}</Typography>
                <Typography variant="caption" color="text.secondary">Merch status: {order.merchStatus}</Typography>
              </Box>
              <Chip label={`Stage: ${steps[currentStage]}`} size="small" sx={{ fontWeight: 700 }} />
            </Box>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" color="text.secondary">Actions</Typography>
            <Stack spacing={1} sx={{ mt: 1 }}>
              <Button variant="contained" onClick={() => navigate(`/store/order/${order.id}#message`)} startIcon={<ForumIcon />}>Message Merch</Button>
              <Button variant="outlined" onClick={() => navigate(`/production/order/${order.id}`)} startIcon={<VisibilityIcon />}>Open in Production</Button>
              <Button variant="text" onClick={() => { navigator.clipboard.writeText(order.orderNumber); }}>Copy Order No.</Button>
            </Stack>

          </Paper>

          <Paper sx={{ p: 2, borderRadius: 3 }}>
            <Typography variant="subtitle2" sx={{ color: 'text.secondary' }}>Timeline History</Typography>
            <List dense sx={{ mt: 1 }}>
              {order.stageHistory && order.stageHistory.length > 0 ? (
                order.stageHistory.map((h, idx) => (
                  <ListItem key={idx} sx={{ py: 0.5 }}>
                    <ListItemAvatar>
                      <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.light', color: 'primary.dark', fontWeight: 700 }}>{idx + 1}</Avatar>
                    </ListItemAvatar>
                    <ListItemText 
                      primary={<Typography fontWeight={700}>{h.stage}</Typography>} 
                      secondary={h.startedAt ? new Date(h.startedAt).toLocaleString() : '---'} 
                    />
                  </ListItem>
                ))
              ) : (
                <Typography sx={{ color: 'text.secondary' }}>No production history yet</Typography>
              )}
            </List>
          </Paper>
        </Box>
      </Box>

      {/* STAGE CHANGE POPUP */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>Stage Details</DialogTitle>

        <DialogContent>
          <Typography>
            {selectedStage !== null ? steps[selectedStage] : ""}
          </Typography>
          <Typography sx={{ mt: 1 }} color="text.secondary">
            Started: {selectedStage !== null ? (stageTimestamps[selectedStage] || 'Not Started') : ''}
          </Typography>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => setOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={snackbar.open} autoHideDuration={3500} onClose={() => setSnackbar({ ...snackbar, open: false })} anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}>
        <Alert onClose={() => setSnackbar({ ...snackbar, open: false })} severity={snackbar.severity || 'info'} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>

    </Box>
  );
}
