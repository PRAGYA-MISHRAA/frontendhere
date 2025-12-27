import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Card,
  CardContent,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  LinearProgress,
  Container
} from '@mui/material';
import {
  Download,
  CalendarToday,
  FilterList,
  Refresh,
  TrendingUp,
  TrendingDown,
  BarChart,
  Timeline,
  PieChart,
  Assessment,
  InsertChart,
  ShowChart
} from '@mui/icons-material';

const ProductionReports = () => {
  const [reportType, setReportType] = useState('performance');
  const [dateRange, setDateRange] = useState('thisMonth');

  const performanceData = [
    { metric: 'On-Time Delivery Rate', value: 89, target: 90, trend: 'up', color: '#10b981' },
    { metric: 'Production Efficiency', value: 78, target: 85, trend: 'down', color: '#3b82f6' },
    { metric: 'Quality Pass Rate', value: 95, target: 92, trend: 'up', color: '#8b5cf6' },
    { metric: 'Stage Completion Rate', value: 82, target: 85, trend: 'up', color: '#f59e0b' },
  ];

  const stageAnalytics = [
    { stage: 'Dyeing/Printing', avgTime: '2.5', efficiency: 85, backlog: 8, color: '#8b5cf6' },
    { stage: 'Embroidery', avgTime: '3.2', efficiency: 78, backlog: 12, color: '#3b82f6' },
    { stage: 'Cutting', avgTime: '1.8', efficiency: 92, backlog: 5, color: '#10b981' },
    { stage: 'Stitching', avgTime: '4.5', efficiency: 75, backlog: 18, color: '#f59e0b' },
    { stage: 'Finishing & QC', avgTime: '2.0', efficiency: 88, backlog: 10, color: '#ef4444' },
  ];

  const delayAnalysis = [
    { order: 'ORD-8234', stage: 'Stitching', delay: '2 days', reason: 'Machine breakdown', severity: 'high' },
    { order: 'ORD-8192', stage: 'Embroidery', delay: '1 day', reason: 'Thread shortage', severity: 'medium' },
    { order: 'ORD-8176', stage: 'Dyeing/Printing', delay: '3 days', reason: 'Fabric quality issue', severity: 'high' },
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      default: return '#10b981';
    }
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* HEADER */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Box>
          <Typography variant="h4">Production Reports</Typography>
          <Typography color="text.secondary">
            Analytics and insights for production performance
          </Typography>
        </Box>
        <Box display="flex" gap={2}>
          <Button variant="outlined" startIcon={<Download />}>Export All</Button>
          <Button
            variant="contained"
            startIcon={<FilterList />}
            sx={{ bgcolor: '#10b981', '&:hover': { bgcolor: '#059669' } }}
          >
            Generate Report
          </Button>
        </Box>
      </Box>

      {/* REPORT CONTROLS */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 2 }}>
        <Typography variant="h6" mb={3}>Report Parameters</Typography>
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 1fr 2fr 1fr" },
            gap: 3
          }}
        >
          <FormControl fullWidth>
            <InputLabel>Report Type</InputLabel>
            <Select value={reportType} label="Report Type" onChange={e => setReportType(e.target.value)}>
              <MenuItem value="performance">Performance Analytics</MenuItem>
              <MenuItem value="stage">Stage Analysis</MenuItem>
              <MenuItem value="efficiency">Efficiency Report</MenuItem>
              <MenuItem value="quality">Quality Report</MenuItem>
              <MenuItem value="delay">Delay Analysis</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Date Range</InputLabel>
            <Select value={dateRange} label="Date Range" onChange={e => setDateRange(e.target.value)}>
              <MenuItem value="today">Today</MenuItem>
              <MenuItem value="yesterday">Yesterday</MenuItem>
              <MenuItem value="thisWeek">This Week</MenuItem>
              <MenuItem value="lastWeek">Last Week</MenuItem>
              <MenuItem value="thisMonth">This Month</MenuItem>
              <MenuItem value="lastMonth">Last Month</MenuItem>
              <MenuItem value="custom">Custom Range</MenuItem>
            </Select>
          </FormControl>

          {dateRange === 'custom' ? (
            <TextField fullWidth label="Custom Date Range" />
          ) : (
            <Button fullWidth variant="outlined" startIcon={<CalendarToday />} sx={{ height: 56 }}>
              Apply Date Range
            </Button>
          )}

          <Button fullWidth variant="outlined" startIcon={<Refresh />} sx={{ height: 56 }}>
            Refresh
          </Button>
        </Box>
      </Paper>

      {/* KPI GRID */}
      <Typography variant="h6" mb={3}>Key Performance Indicators</Typography>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr", md: "repeat(4,1fr)" },
          gap: 3,
          mb: 4
        }}
      >
        {performanceData.map((metric, i) => (
          <Card key={i}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" mb={2}>
                <Typography variant="subtitle2" color="text.secondary">
                  {metric.metric}
                </Typography>
                {metric.trend === 'up' ? <TrendingUp /> : <TrendingDown />}
              </Box>
              <Typography variant="h4">{metric.value}%</Typography>
              <LinearProgress
                value={(metric.value / metric.target) * 100}
                variant="determinate"
                sx={{
                  height: 6,
                  borderRadius: 3,
                  my: 1,
                  '& .MuiLinearProgress-bar': { bgcolor: metric.color }
                }}
              />
              <Typography variant="caption">Target: {metric.target}%</Typography>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* STAGE + DELAY */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "2fr 1fr" },
          gap: 3,
          mb: 4
        }}
      >
        {/* Stage Analytics */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" mb={2}>Stage Performance Analytics</Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Stage</TableCell>
                  <TableCell align="right">Avg Time</TableCell>
                  <TableCell align="right">Efficiency</TableCell>
                  <TableCell align="right">Backlog</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stageAnalytics.map((s, i) => (
                  <TableRow key={i}>
                    <TableCell>{s.stage}</TableCell>
                    <TableCell align="right">{s.avgTime}</TableCell>
                    <TableCell align="right">{s.efficiency}%</TableCell>
                    <TableCell align="right">
                      <Chip label={s.backlog} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>

        {/* Delay Analysis */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" mb={2}>Delay Analysis</Typography>
          <Box display="flex" flexDirection="column" gap={2}>
            {delayAnalysis.map((d, i) => (
              <Paper key={i} variant="outlined" sx={{ p: 2, borderLeft: 4, borderColor: getSeverityColor(d.severity) }}>
                <Typography fontWeight={600}>{d.order}</Typography>
                <Typography variant="body2">Stage: {d.stage}</Typography>
                <Typography variant="body2">{d.reason}</Typography>
              </Paper>
            ))}
          </Box>
        </Paper>
      </Box>

      {/* CHART PLACEHOLDERS */}
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
          gap: 3
        }}
      >
        {[PieChart, ShowChart].map((Icon, i) => (
          <Paper key={i} sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" gap={2} mb={2}>
              <Icon color="primary" />
              <Typography variant="h6">Chart Placeholder</Typography>
            </Box>
            <Box height={300} display="flex" alignItems="center" justifyContent="center" bgcolor="grey.50">
              <Assessment sx={{ fontSize: 60, color: 'grey.400' }} />
            </Box>
          </Paper>
        ))}
      </Box>

      {/* ACTIONS */}
      <Paper sx={{ p: 3, mt: 4 }}>
        <Box display="flex" justifyContent="center" gap={2}>
          <Button variant="outlined" startIcon={<Download />}>Download PDF</Button>
          <Button variant="outlined" startIcon={<Download />}>Export Excel</Button>
          <Button variant="contained" sx={{ bgcolor: '#10b981' }}>
            Schedule Auto-Report
          </Button>
        </Box>
      </Paper>
    </Container>
  );
};

export default ProductionReports;
