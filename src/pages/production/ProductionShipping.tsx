import { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Button, 
  Chip, 
  TextField,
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
  Card,
} from '@mui/material';

import { 
  LocalShipping, 
  CheckCircle, 
  Pending, 
  Error as ErrorIcon, 
  Download, 
  Search,
  Schedule,
} from '@mui/icons-material';

import ClearIcon from '@mui/icons-material/Clear';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FilterListIcon from '@mui/icons-material/FilterList';

const shippingData = [
  { id: '1', orderId: 'ORD-2023-001', customer: 'ABC Retail', status: 'Shipped', date: '2023-06-15', tracking: '1Z999AA1234567890', items: 45, value: 4500 },
  { id: '2', orderId: 'ORD-2023-002', customer: 'XYZ Wholesale', status: 'In Transit', date: '2023-06-14', tracking: '1Z999BB1234567890', items: 120, value: 12800 },
  { id: '3', orderId: 'ORD-2023-003', customer: '123 Distributors', status: 'Ready', date: '2023-06-16', tracking: 'PENDING', items: 85, value: 8200 },
  { id: '4', orderId: 'ORD-2023-004', customer: 'Global Imports', status: 'Delayed', date: '2023-06-10', tracking: '1Z999CC1234567890', items: 60, value: 6750 },
  { id: '5', orderId: 'ORD-2023-005', customer: 'Prime Stores', status: 'Shipped', date: '2023-06-18', tracking: '1Z999DD1234567890', items: 95, value: 9500 },
];

const getStatusStyle = (status: string) => {
  switch (status.toLowerCase()) {
    case 'shipped':
      return { bg: '#e8f5e9', color: '#2e7d32', icon: <CheckCircle sx={{ fontSize: 14 }} /> };
    case 'in transit':
      return { bg: '#e3f2fd', color: '#1565c0', icon: <Pending sx={{ fontSize: 14 }} /> };
    case 'ready':
      return { bg: '#fff8e1', color: '#f57c00', icon: <Schedule sx={{ fontSize: 14 }} /> };
    case 'delayed':
      return { bg: '#ffebee', color: '#c62828', icon: <ErrorIcon sx={{ fontSize: 14 }} /> };
    default:
      return { bg: '#f5f5f5', color: '#757575', icon: undefined }; // ✅ FIX
  }
};

export default function ProductionShipping() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const filteredShipments = shippingData.filter(s =>
    s.orderId.toLowerCase().includes(search.toLowerCase()) ||
    s.customer.toLowerCase().includes(search.toLowerCase()) ||
    s.tracking.toLowerCase().includes(search.toLowerCase())
  );

  const stats = {
    total: shippingData.length,
    shipped: shippingData.filter(s => s.status === 'Shipped').length,
    inTransit: shippingData.filter(s => s.status === 'In Transit').length,
    ready: shippingData.filter(s => s.status === 'Ready').length,
    delayed: shippingData.filter(s => s.status === 'Delayed').length,
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      {/* HEADER */}
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Shipping Management</Typography>
          <Typography variant="body2" color="text.secondary">
            Track and manage all shipments • {stats.total} total
          </Typography>
        </Box>
        <Button variant="outlined" startIcon={<Download />}>Export</Button>
      </Box>

      {/* FILTER */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          size="small"
          placeholder="Search shipments..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search />
              </InputAdornment>
            ),
            endAdornment: search && (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setSearch('')}>
                  <ClearIcon fontSize="small" />
                </IconButton>
              </InputAdornment>
            ),
          }}
        />
      </Paper>

      {/* TABLE */}
      <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Order ID</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Value</TableCell>
              <TableCell align="center">Action</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredShipments.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map(s => {
              const statusStyle = getStatusStyle(s.status);
              return (
                <TableRow key={s.id} hover>
                  <TableCell>{s.orderId}</TableCell>
                  <TableCell>{s.customer}</TableCell>
                  <TableCell>
                    <Chip
                      size="small"
                      icon={statusStyle.icon}
                      label={s.status}
                      sx={{
                        bgcolor: statusStyle.bg,
                        color: statusStyle.color,
                        '& .MuiChip-icon': { color: 'inherit' },
                      }}
                    />
                  </TableCell>
                  <TableCell align="right">₹{s.value.toLocaleString()}</TableCell>
                  <TableCell align="center">
                    <IconButton size="small">
                      <VisibilityIcon fontSize="small" />
                    </IconButton>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={filteredShipments.length}
          page={page}
          onPageChange={(_, p) => setPage(p)}
          rowsPerPage={rowsPerPage}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Paper>
    </Box>
  );
}
