import { 
  Box, 
  Typography, 
  Paper, 
  Card, 
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Chip,
  LinearProgress,
  Button
} from "@mui/material";
import { 
  TrendingUp,
  Star,
  CheckCircle,
  Schedule,
  Error,
  Person
} from "@mui/icons-material";
import { useOrders } from "../../context/OrderContext";

export default function MerchPerformance() {
  const { orders } = useOrders();

  // Mock team data
  const teamMembers = [
    { id: 1, name: 'Rajesh Kumar', role: 'Senior Merch', avatar: 'RK', 
      ordersHandled: 45, approvalRate: 92, avgTime: '2.1', performance: 95 },
    { id: 2, name: 'Priya Sharma', role: 'Merchandiser', avatar: 'PS', 
      ordersHandled: 38, approvalRate: 88, avgTime: '2.5', performance: 88 },
    { id: 3, name: 'Amit Patel', role: 'Merchandiser', avatar: 'AP', 
      ordersHandled: 32, approvalRate: 85, avgTime: '2.8', performance: 82 },
    { id: 4, name: 'Sneha Reddy', role: 'Junior Merch', avatar: 'SR', 
      ordersHandled: 28, approvalRate: 78, avgTime: '3.2', performance: 75 },
  ];

  // Calculate overall metrics
  const totalOrders = orders.length;
  const avgApprovalTime = 2.4; // Mock data
  const onTimeApproval = 92; // Mock data

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 4 }}>
        <Box>
          <Typography variant="h4" fontWeight={700} sx={{ color: "#1a237e" }}>
            Team Performance
          </Typography>
          <Typography color="text.secondary">
            Track individual and team merchandising performance
          </Typography>
        </Box>
        
        <Button variant="contained">
          Download Performance Report
        </Button>
      </Box>

      {/* Team Overview Cards - Using Box instead of Grid with item prop */}
      <Box sx={{ 
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "1fr 1fr",
          md: "1fr 1fr 1fr 1fr"
        },
        gap: 3,
        mb: 4
      }}>
        <Card sx={{ height: "100%", borderRadius: 3 }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Box sx={{ 
                p: 1, 
                borderRadius: 2, 
                bgcolor: 'primary.light',
                mr: 2 
              }}>
                <Person sx={{ color: 'primary.main' }} />
              </Box>
              <Box>
                <Typography color="text.secondary" variant="body2">
                  Team Members
                </Typography>
                <Typography variant="h4" fontWeight={700}>
                  4
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ height: "100%", borderRadius: 3 }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Box sx={{ 
                p: 1, 
                borderRadius: 2, 
                bgcolor: 'success.light',
                mr: 2 
              }}>
                <CheckCircle sx={{ color: 'success.main' }} />
              </Box>
              <Box>
                <Typography color="text.secondary" variant="body2">
                  Avg. Approval Time
                </Typography>
                <Typography variant="h4" fontWeight={700}>
                  {avgApprovalTime}d
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ height: "100%", borderRadius: 3 }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Box sx={{ 
                p: 1, 
                borderRadius: 2, 
                bgcolor: 'warning.light',
                mr: 2 
              }}>
                <Schedule sx={{ color: 'warning.main' }} />
              </Box>
              <Box>
                <Typography color="text-secondary" variant="body2">
                  On-Time Approval
                </Typography>
                <Typography variant="h4" fontWeight={700}>
                  {onTimeApproval}%
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>

        <Card sx={{ height: "100%", borderRadius: 3 }}>
          <CardContent>
            <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
              <Box sx={{ 
                p: 1, 
                borderRadius: 2, 
                bgcolor: 'info.light',
                mr: 2 
              }}>
                <Star sx={{ color: 'info.main' }} />
              </Box>
              <Box>
                <Typography color="text.secondary" variant="body2">
                  Avg. Performance
                </Typography>
                <Typography variant="h4" fontWeight={700}>
                  85%
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>

      {/* Team Performance Table */}
      <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
        <Typography variant="h6" fontWeight={600} sx={{ mb: 3 }}>
          Individual Performance
        </Typography>
        
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: "action.hover" }}>
                <TableCell>Team Member</TableCell>
                <TableCell align="right">Orders Handled</TableCell>
                <TableCell align="right">Approval Rate</TableCell>
                <TableCell align="right">Avg. Time (Days)</TableCell>
                <TableCell align="right">Performance Score</TableCell>
                <TableCell align="right">Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {teamMembers.map((member) => (
                <TableRow key={member.id} hover>
                  <TableCell>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                      <Avatar sx={{ bgcolor: 'primary.main' }}>
                        {member.avatar}
                      </Avatar>
                      <Box>
                        <Typography fontWeight={600}>{member.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {member.role}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight={600}>{member.ordersHandled}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 1 }}>
                      <Typography fontWeight={600}>{member.approvalRate}%</Typography>
                      <TrendingUp fontSize="small" color="success" />
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Typography fontWeight={600}>{member.avgTime}</Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <LinearProgress 
                        variant="determinate" 
                        value={member.performance} 
                        sx={{ 
                          flexGrow: 1,
                          height: 8,
                          borderRadius: 1,
                          bgcolor: 'grey.200',
                          '& .MuiLinearProgress-bar': {
                            bgcolor: member.performance >= 90 ? 'success.main' : 
                                     member.performance >= 80 ? 'warning.main' : 'error.main'
                          }
                        }}
                      />
                      <Typography fontWeight={600}>{member.performance}%</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="right">
                    <Chip 
                      label={member.performance >= 90 ? "Excellent" : 
                             member.performance >= 80 ? "Good" : "Needs Review"}
                      size="small"
                      color={member.performance >= 90 ? "success" : 
                             member.performance >= 80 ? "warning" : "error"}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Box>
  );
}