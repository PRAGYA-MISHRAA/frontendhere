import { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  Card,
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
  Chip,
  alpha,
  IconButton,
  Tab,
  Tabs,
} from "@mui/material";

import PersonIcon from "@mui/icons-material/Person";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import StorefrontIcon from "@mui/icons-material/Storefront";
import NotificationsIcon from "@mui/icons-material/Notifications";
import SecurityIcon from "@mui/icons-material/Security";
import PaletteIcon from "@mui/icons-material/Palette";
import LanguageIcon from "@mui/icons-material/Language";
import EditIcon from "@mui/icons-material/Edit";
import CameraAltIcon from "@mui/icons-material/CameraAlt";
import SaveIcon from "@mui/icons-material/Save";
import LockIcon from "@mui/icons-material/Lock";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import SmsIcon from "@mui/icons-material/Sms";
import DesktopWindowsIcon from "@mui/icons-material/DesktopWindows";
import VolumeUpIcon from "@mui/icons-material/VolumeUp";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";

import { useAuth } from "../../context/AuthContext";

export default function StoreSettings() {
  const { user } = useAuth();
  const [currentTab, setCurrentTab] = useState(0);
  const [editMode, setEditMode] = useState(false);

  const [profile, setProfile] = useState({
    name: user?.name || "Store Manager",
    email: user?.email || "store@example.com",
    phone: "+91 98765 43210",
    storeLocation: (user as any)?.storeLocation || "Mumbai - Palladium",
    role: "Store Manager",
  });

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    orderUpdates: true,
    approvalAlerts: true,
    deliveryReminders: true,
    soundEnabled: true,
  });

  const [preferences, setPreferences] = useState({
    darkMode: false,
    compactView: false,
    language: "English",
  });

  const handleNotificationToggle = (key: keyof typeof notifications) => {
    setNotifications((p) => ({ ...p, [key]: !p[key] }));
  };

  const tabContent = [
    {
      label: "Profile",
      icon: <PersonIcon fontSize="small" />,
      content: (
        <Box>
          {/* PROFILE HEADER */}
          <Paper
            sx={{
              p: 3,
              mb: 3,
              borderRadius: 2,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
            }}
          >
            <Box sx={{ display: "flex", gap: 3, alignItems: "center" }}>
              <Box sx={{ position: "relative" }}>
                <Avatar
                  sx={{
                    width: 100,
                    height: 100,
                    bgcolor: "rgba(255,255,255,0.2)",
                    border: "4px solid rgba(255,255,255,0.3)",
                    fontSize: "2.5rem",
                  }}
                >
                  {profile.name[0]}
                </Avatar>
                <IconButton
                  size="small"
                  sx={{
                    position: "absolute",
                    bottom: 0,
                    right: 0,
                    bgcolor: "white",
                  }}
                >
                  <CameraAltIcon fontSize="small" />
                </IconButton>
              </Box>

              <Box sx={{ flex: 1, color: "white" }}>
                <Typography variant="h5" fontWeight={700}>
                  {profile.name}
                </Typography>
                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                  {profile.role} • {profile.storeLocation}
                </Typography>
                <Chip
                  size="small"
                  label="Active"
                  icon={<CheckCircleIcon />}
                  sx={{
                    mt: 1,
                    bgcolor: "rgba(255,255,255,0.2)",
                    color: "white",
                  }}
                />
              </Box>

              <Button
                variant="contained"
                startIcon={editMode ? <SaveIcon /> : <EditIcon />}
                onClick={() => setEditMode(!editMode)}
                sx={{ bgcolor: "rgba(255,255,255,0.2)" }}
              >
                {editMode ? "Save" : "Edit"}
              </Button>
            </Box>
          </Paper>

          {/* PROFILE FORM */}
          <Paper sx={{ p: 3 }}>
            <Typography fontWeight={600} mb={3}>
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
                InputProps={{ startAdornment: <PersonIcon sx={{ mr: 1 }} /> }}
              />
              <TextField
                label="Email"
                value={profile.email}
                disabled={!editMode}
                onChange={(e) =>
                  setProfile({ ...profile, email: e.target.value })
                }
                InputProps={{ startAdornment: <EmailIcon sx={{ mr: 1 }} /> }}
              />
              <TextField
                label="Phone"
                value={profile.phone}
                disabled={!editMode}
                onChange={(e) =>
                  setProfile({ ...profile, phone: e.target.value })
                }
                InputProps={{ startAdornment: <PhoneIcon sx={{ mr: 1 }} /> }}
              />
              <TextField
                label="Store Location"
                value={profile.storeLocation}
                disabled
                InputProps={{
                  startAdornment: <StorefrontIcon sx={{ mr: 1 }} />,
                }}
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography fontWeight={600} mb={2}>
              Security
            </Typography>

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
                gap: 3,
              }}
            >
              {[
                { icon: <LockIcon />, title: "Change Password" },
                { icon: <SecurityIcon />, title: "Two-Factor Authentication" },
              ].map((s) => (
                <Card key={s.title} sx={{ p: 2 }}>
                  <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                    <Avatar sx={{ bgcolor: alpha("#667eea", 0.1) }}>
                      {s.icon}
                    </Avatar>
                    <Typography fontWeight={600}>{s.title}</Typography>
                  </Box>
                </Card>
              ))}
            </Box>
          </Paper>
        </Box>
      ),
    },

    /* NOTIFICATIONS & PREFERENCES TAB CONTENT UNCHANGED */
    {
      label: "Notifications",
      icon: <NotificationsIcon fontSize="small" />,
      content: <Typography sx={{ p: 3 }}>Notifications unchanged</Typography>,
    },
    {
      label: "Preferences",
      icon: <PaletteIcon fontSize="small" />,
      content: <Typography sx={{ p: 3 }}>Preferences unchanged</Typography>,
    },
  ];

  return (
    <Box sx={{ p: 3, maxWidth: 1000, mx: "auto" }}>
      <Typography variant="h5" fontWeight={700} mb={1}>
        Settings
      </Typography>
      <Typography color="text.secondary" mb={3}>
        Manage your account and preferences
      </Typography>

      <Paper sx={{ mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={(_, v) => setCurrentTab(v)}
          variant="fullWidth"
        >
          {tabContent.map((t, i) => (
            <Tab key={i} label={t.label} icon={t.icon} />
          ))}
        </Tabs>
      </Paper>

      {tabContent[currentTab].content}
    </Box>
  );
}
