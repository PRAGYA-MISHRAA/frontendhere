import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  IconButton,
  Tabs,
  Tab,
  AppBar,
  Container,
  LinearProgress,
  InputAdornment,
  Paper
} from '@mui/material';
import {
  Inventory as InventoryIcon,
  Build as WorkInProgressIcon,
  CheckCircle as FinishedGoodsIcon,
  Close as CloseIcon,
  Add as AddIcon,
  Search as SearchIcon,
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Download,
  FilterList,
  TrendingUp,
  TrendingDown
} from '@mui/icons-material';

/* ---------------- SAMPLE DATA ---------------- */

const sampleMaterials = [
  { id: 1, name: 'Cotton Fabric', sku: 'FAB-001', quantity: 500, unit: 'yards', status: 'In Stock', category: 'raw', reorder: 100 },
  { id: 2, name: 'Polyester Thread', sku: 'THR-002', quantity: 45, unit: 'spools', status: 'Low Stock', category: 'raw', reorder: 50 },
  { id: 3, name: 'Zippers', sku: 'ZIP-003', quantity: 15, unit: 'pieces', status: 'Low Stock', category: 'raw', reorder: 30 },
  { id: 4, name: 'Summer Dress', sku: 'SD-101', quantity: 120, unit: 'pieces', status: 'In Production', category: 'wip', progress: 45, stage: 'Stitching' },
  { id: 5, name: 'Denim Jacket', sku: 'DJ-202', quantity: 85, unit: 'pieces', status: 'In Production', category: 'wip', progress: 75, stage: 'Finishing' },
  { id: 6, name: 'Cotton T-Shirt', sku: 'CT-303', quantity: 250, unit: 'pieces', status: 'Completed', category: 'finished', completedDate: '2023-06-20' },
  { id: 7, name: 'Wool Sweater', sku: 'WS-404', quantity: 180, unit: 'pieces', status: 'In Stock', category: 'finished', completedDate: '2023-06-18' },
];

const inventoryStats = {
  rawMaterials: 3,
  workInProgress: 2,
  finishedGoods: 2,
  lowStockItems: 2,
  totalValue: '$42,500'
};

/* ---------------- CARD ---------------- */

const InventoryCard = ({ title, description, icon, count, trend, onClick }: any) => (
  <Card
    variant="outlined"
    sx={{
      height: '100%',
      cursor: 'pointer',
      transition: 'all 0.2s',
      '&:hover': {
        boxShadow: 3,
        transform: 'translateY(-4px)',
        borderColor: 'primary.main'
      }
    }}
    onClick={onClick}
  >
    <CardContent>
      <Box display="flex" gap={2} mb={2}>
        <Box
          sx={{
            bgcolor: 'primary.light',
            color: 'primary.contrastText',
            p: 1.5,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center'
          }}
        >
          {icon}
        </Box>
        <Box>
          <Typography variant="h6">{title}</Typography>
          <Typography variant="body2" color="text.secondary">{description}</Typography>
        </Box>
      </Box>

      <Box display="flex" justifyContent="space-between" alignItems="center">
        <Typography variant="h4">{count}</Typography>
        {trend && (
          <Chip
            size="small"
            label={trend}
            color={trend.includes('+') ? 'success' : 'error'}
            icon={trend.includes('+') ? <TrendingUp /> : <TrendingDown />}
          />
        )}
      </Box>
    </CardContent>
  </Card>
);

/* ---------------- MAIN ---------------- */

const ProductionInventory = () => {
  const [dialogOpen, setDialogOpen] = useState<'raw' | 'wip' | 'finished' | null>(null);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>

      {/* HEADER */}
      <Box display="flex" justifyContent="space-between" mb={4}>
        <Box>
          <Typography variant="h4">Inventory Management</Typography>
          <Typography color="text.secondary">
            Track and manage all inventory items across production stages
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          <Button variant="outlined" startIcon={<Download />}>Export</Button>
          <Button variant="outlined" startIcon={<FilterList />}>Filters</Button>
          <Button variant="contained" startIcon={<AddIcon />}>Add Item</Button>
        </Box>
      </Box>

      {/* INVENTORY OVERVIEW */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: '1fr 1fr',
            md: 'repeat(4, 1fr)'
          },
          gap: 3,
          mb: 4
        }}
      >
        <InventoryCard
          title="Raw Materials"
          description="Fabric, threads, buttons, etc."
          icon={<InventoryIcon />}
          count={inventoryStats.rawMaterials}
          trend="+2"
          onClick={() => setDialogOpen('raw')}
        />
        <InventoryCard
          title="Work in Progress"
          description="Items in production"
          icon={<WorkInProgressIcon />}
          count={inventoryStats.workInProgress}
          trend="+5"
          onClick={() => setDialogOpen('wip')}
        />
        <InventoryCard
          title="Finished Goods"
          description="Completed products"
          icon={<FinishedGoodsIcon />}
          count={inventoryStats.finishedGoods}
          trend="-1"
          onClick={() => setDialogOpen('finished')}
        />
        <Card>
          <CardContent>
            <Typography variant="subtitle2" color="text.secondary" mb={2}>
              Total Inventory Value
            </Typography>
            <Typography variant="h4">{inventoryStats.totalValue}</Typography>
            <Chip label="2 items low stock" color="warning" size="small" sx={{ mt: 1 }} />
          </CardContent>
        </Card>
      </Box>

      {/* QUICK ACTIONS */}
      <Paper sx={{ p: 3, mb: 4 }}>
        <Typography variant="h6" mb={3}>Quick Actions</Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: '1fr 1fr',
              md: 'repeat(4, 1fr)'
            },
            gap: 2
          }}
        >
          <Button variant="outlined" fullWidth startIcon={<InventoryIcon />} onClick={() => setDialogOpen('raw')}>
            View Materials
          </Button>
          <Button variant="outlined" fullWidth startIcon={<WorkInProgressIcon />} onClick={() => setDialogOpen('wip')}>
            View WIP
          </Button>
          <Button variant="outlined" fullWidth startIcon={<FinishedGoodsIcon />} onClick={() => setDialogOpen('finished')}>
            View Finished
          </Button>
          <Button variant="contained" fullWidth startIcon={<AddIcon />}>
            Stock Adjustment
          </Button>
        </Box>
      </Paper>

      {/* RECENT ACTIVITY */}
      <Paper sx={{ p: 3 }}>
        <Typography variant="h6" mb={3}>Recent Inventory Activity</Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Item</TableCell>
                <TableCell>SKU</TableCell>
                <TableCell>Category</TableCell>
                <TableCell align="right">Change</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              <TableRow hover>
                <TableCell>Cotton Fabric</TableCell>
                <TableCell>FAB-001</TableCell>
                <TableCell><Chip label="Raw" size="small" /></TableCell>
                <TableCell align="right" sx={{ color: 'error.main' }}>-50 yards</TableCell>
                <TableCell>2023-06-20</TableCell>
                <TableCell><Chip label="Production Use" size="small" /></TableCell>
              </TableRow>
              <TableRow hover>
                <TableCell>Summer Dress</TableCell>
                <TableCell>SD-101</TableCell>
                <TableCell><Chip label="WIP" size="small" /></TableCell>
                <TableCell align="right" sx={{ color: 'success.main' }}>+25 units</TableCell>
                <TableCell>2023-06-19</TableCell>
                <TableCell><Chip label="Production Added" size="small" /></TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* DIALOGS */}
      {dialogOpen && (
        <Dialog open fullWidth maxWidth="lg" onClose={() => setDialogOpen(null)}>
          <DialogTitle>
            <Box display="flex" justifyContent="space-between">
              <Typography variant="h6">Inventory</Typography>
              <IconButton onClick={() => setDialogOpen(null)}><CloseIcon /></IconButton>
            </Box>
          </DialogTitle>
          <DialogContent>
            <Typography>Inventory details here…</Typography>
          </DialogContent>
        </Dialog>
      )}

    </Container>
  );
};

export default ProductionInventory;
