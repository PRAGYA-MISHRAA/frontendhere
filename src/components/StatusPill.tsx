import { Chip, ChipProps } from '@mui/material';

interface StatusPillProps extends Omit<ChipProps, 'color' | 'label'> {
  status: 
    // Store/Merch statuses
    'Draft' | 'Pending' | 'Approved' | 'Declined' | 'Discussion' | 
    'Urgent' | 'High' | 'Normal' | 'New' |
    // Production statuses
    'Not Started' | 'In Progress' | 'On Hold' | 'Completed' | 'Dispatched' |
    // Stage statuses
    'not-started' | 'in-progress' | 'on-hold' | 'completed' |
    // Any other string
    string;
  label?: string;
  showIcon?: boolean;
}

const StatusPill: React.FC<StatusPillProps> = ({ 
  status, 
  label, 
  showIcon = false,
  ...props 
}) => {
  const getStatusConfig = (status: string) => {
    switch (status.toLowerCase()) {
      // Store/Merch statuses
      case 'draft': 
        return { color: 'default' as const, variant: 'outlined' as const, label: 'Draft' };
      case 'pending': 
        return { color: 'warning' as const, variant: 'filled' as const, label: 'Pending' };
      case 'approved': 
        return { color: 'success' as const, variant: 'filled' as const, label: 'Approved' };
      case 'declined': 
        return { color: 'error' as const, variant: 'filled' as const, label: 'Declined' };
      case 'discussion': 
        return { color: 'info' as const, variant: 'filled' as const, label: 'Discussion' };
      case 'new': 
        return { color: 'primary' as const, variant: 'filled' as const, label: 'New' };
      
      // Priority statuses
      case 'urgent': 
        return { color: 'error' as const, variant: 'filled' as const, label: 'Urgent' };
      case 'high': 
        return { color: 'warning' as const, variant: 'filled' as const, label: 'High' };
      case 'normal': 
        return { color: 'success' as const, variant: 'outlined' as const, label: 'Normal' };
      
      // Production statuses
      case 'not started':
      case 'not-started': 
        return { color: 'default' as const, variant: 'outlined' as const, label: 'Not Started' };
      
      case 'in progress':
      case 'in-progress': 
        return { color: 'primary' as const, variant: 'filled' as const, label: 'In Progress' };
      
      case 'on hold':
      case 'on-hold': 
        return { color: 'warning' as const, variant: 'filled' as const, label: 'On Hold' };
      
      case 'completed': 
        return { color: 'success' as const, variant: 'filled' as const, label: 'Completed' };
      
      case 'dispatched': 
        return { color: 'info' as const, variant: 'filled' as const, label: 'Dispatched' };
      
      // Stage-specific
      case 'dyeing/printing': 
        return { color: 'secondary' as const, variant: 'outlined' as const, label: 'Dyeing/Printing' };
      case 'embroidery': 
        return { color: 'primary' as const, variant: 'outlined' as const, label: 'Embroidery' };
      case 'cutting': 
        return { color: 'success' as const, variant: 'outlined' as const, label: 'Cutting' };
      case 'stitching': 
        return { color: 'warning' as const, variant: 'outlined' as const, label: 'Stitching' };
      case 'finishing & qc': 
        return { color: 'error' as const, variant: 'outlined' as const, label: 'Finishing & QC' };
      case 'inventory inward': 
        return { color: 'secondary' as const, variant: 'outlined' as const, label: 'Inventory Inward' };
      case 'dispatch': 
        return { color: 'info' as const, variant: 'outlined' as const, label: 'Dispatch' };
      
      default: 
        return { color: 'default' as const, variant: 'outlined' as const, label: status };
    }
  };

  const config = getStatusConfig(status);

  return (
    <Chip
      label={label || config.label}
      color={config.color}
      variant={config.variant}
      size="small"
      sx={{
        fontWeight: 600,
        fontSize: '0.7rem',
        letterSpacing: '0.5px',
        textTransform: 'uppercase',
        minWidth: '80px',
        justifyContent: 'center',
        ...(props.sx || {}),
      }}
      {...props}
    />
  );
};

export default StatusPill;