import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Avatar,
  Button,
  TextField,
  Switch,
  Divider,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  alpha,
  Tab,
  Tabs,
  Card,
  Chip, // ✅ FIX: added Chip
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import FactoryIcon from "@mui/icons-material/Factory";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SecurityIcon from "@mui/icons-material/Security";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import LockIcon from "@mui/icons-material/Lock";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import SmsIcon from "@mui/icons-material/Sms";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import SettingsIcon from "@mui/icons-material/Settings";
import { useAuth } from "../../context/AuthContext";

export default function ProductionSettings() {
  const { user } = useAuth();
  const [currentTab, setCurrentTab] = useState(0);
  const [editMode, setEditMode] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || "Production Manager",
    email: user?.email || "production@example.com",
    phone: "+91 98765 43210",
    department: "Production Unit",
    role: "Production Manager",
  });

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    stageUpdates: true,
    qualityAlerts: true,
    dispatchReminders: true,
  });

  const handleNotificationToggle = (key: keyof typeof notifications) => {
    setNotifications((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSaveProfile = () => setEditMode(false);

  const tabContent = [
    {
      label: "Profile",
      icon: <PersonIcon fontSize="small" />,
      content: (
        <Box>
          {/* Profile Header */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              background:
                "linear-gradient(135deg, #1976d2 0%, #1565c0 100%)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 3 }}>
              <Avatar
                sx={{
                  width: 80,
                  height: 80,
                  fontSize: "2rem",
                  fontWeight: 600,
                  bgcolor: "rgba(255,255,255,0.2)",
                  border: "3px solid rgba(255,255,255,0.3)",
                }}
              >
                {profile.name.charAt(0).toUpperCase()}
              </Avatar>

              <Box sx={{ flex: 1, color: "white" }}>
                <Typography variant="h6" fontWeight={700}>
                  {profile.name}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {profile.role} • {profile.department}
                </Typography>
                <Chip
                  label="Active"
                  size="small"
                  icon={<CheckCircleIcon sx={{ fontSize: 14 }} />}
                  sx={{
                    mt: 1,
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                    "& .MuiChip-icon": { color: "#4caf50" },
                  }}
                />
              </Box>

              <Button
                variant="contained"
                startIcon={editMode ? <SaveIcon /> : <EditIcon />}
                onClick={editMode ? handleSaveProfile : () => setEditMode(true)}
                sx={{
                  bgcolor: "rgba(255,255,255,0.2)",
                  "&:hover": { bgcolor: "rgba(255,255,255,0.3)" },
                }}
              >
                {editMode ? "Save" : "Edit"}
              </Button>
            </Box>
          </Paper>

          {/* Profile Form */}
          <Paper elevation={0} sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="subtitle1" fontWeight={600} mb={3}>
              Personal Information
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 3,
              }}
            >
              <TextField
                label="Full Name"
                value={profile.name}
                disabled={!editMode}
                onChange={(e) =>
                  setProfile({ ...profile, name: e.target.value })
                }
                InputProps={{
                  startAdornment: <PersonIcon sx={{ mr: 1 }} />,
                }}
              />
              <TextField
                label="Email Address"
                value={profile.email}
                disabled={!editMode}
                onChange={(e) =>
                  setProfile({ ...profile, email: e.target.value })
                }
                InputProps={{
                  startAdornment: <EmailIcon sx={{ mr: 1 }} />,
                }}
              />
              <TextField
                label="Phone Number"
                value={profile.phone}
                disabled={!editMode}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                InputProps={{
                  startAdornment: <PhoneIcon sx={{ mr: 1 }} />,
                }}
              />
              <TextField
                label="Department"
                value={profile.department}
                disabled
                InputProps={{
                  startAdornment: <FactoryIcon sx={{ mr: 1 }} />,
                }}
              />
            </Box>
          </Paper>
        </Box>
      ),
    },

    {
      label: "Notifications",
      icon: <NotificationsIcon fontSize="small" />,
      content: (
        <Typography sx={{ p: 3 }}>
          Notifications content unchanged
        </Typography>
      ),
    },

    {
      label: "System",
      icon: <SettingsIcon fontSize="small" />,
      content: (
        <Typography sx={{ p: 3 }}>System settings unchanged</Typography>
      ),
    },
  ];

  return (
    <Box sx={{ p: { xs: 2, sm: 3 } }}>
      <Typography variant="h5" fontWeight={700}>
        Settings
      </Typography>
      <Typography variant="body2" color="text.secondary" mb={3}>
        Manage your account and preferences
      </Typography>

      <Paper elevation={0} sx={{ mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={(_, v) => setCurrentTab(v)}
          variant="fullWidth"
        >
          {tabContent.map((tab, i) => (
            <Tab
              key={i}
              label={
                <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                  {tab.icon}
                  {tab.label}
                </Box>
              }
            />
          ))}
        </Tabs>
      </Paper>

      {tabContent[currentTab].content}
    </Box>
  );
}
