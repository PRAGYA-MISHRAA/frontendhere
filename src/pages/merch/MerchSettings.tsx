import { 
  Box, 
  Typography, 
  Paper, 
  Card, 
  CardContent,
  TextField,
  Button,
  Switch,
  FormControlLabel,
  Avatar,
  Divider,
  Select,
  MenuItem,
  InputLabel,
  FormControl
} from "@mui/material";
import { 
  Save,
  Person,
  Notifications,
  Palette
} from "@mui/icons-material";
import { useState } from "react";

export default function MerchSettings() {

  const [profile, setProfile] = useState({
    name: "Rajesh Kumar",
    email: "merch@rahulmishra.com",
    phone: "+91 9876543210",
    role: "Senior Merchandiser",
    department: "Merchandising",
    joinDate: "2023-01-15"
  });

  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    orderUpdates: true,
    approvalAlerts: true,
    dailyDigest: false,
    weeklyReports: true
  });

  const [preferences, setPreferences] = useState({
    theme: "light",
    language: "en",
    timezone: "IST",
    itemsPerPage: 25
  });

  const handleSaveProfile = () => {
    alert("Profile settings saved!");
  };

  const handleSavePreferences = () => {
    alert("Preferences saved!");
  };

  return (
    <Box sx={{ p: 3 }}>

      {/* HEADER */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" fontWeight={700} sx={{ color: "#1a237e" }}>
          Settings
        </Typography>
        <Typography color="text.secondary">
          Manage your account settings and preferences
        </Typography>
      </Box>

      {/* 2 COLUMN GRID */}
      <Box
        sx={{
          display: "grid",
          gap: 3,
          gridTemplateColumns: {
            xs: "1fr",
            md: "1fr 1fr"
          }
        }}
      >

        {/* PROFILE SETTINGS */}
        <Paper sx={{ p: 3, borderRadius: 3, height: "100%" }}>

          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "primary.light" }}>
              <Person sx={{ color: "primary.main" }} />
            </Box>

            <Box>
              <Typography variant="h6" fontWeight={600}>
                Profile Settings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Update your personal information
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
            <Avatar
              sx={{
                width: 100,
                height: 100,
                bgcolor: "primary.main",
                fontSize: 36
              }}
            >
              RK
            </Avatar>
          </Box>

          {/* PROFILE FORM GRID */}
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: "1fr"
            }}
          >
            <TextField
              fullWidth
              label="Full Name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
            />
            <TextField
              fullWidth
              label="Email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            />
            <TextField
              fullWidth
              label="Phone Number"
              value={profile.phone}
              onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            />
            <TextField
              fullWidth
              label="Role"
              value={profile.role}
              disabled
            />
          </Box>

          <Button
            variant="contained"
            startIcon={<Save />}
            sx={{ mt: 3 }}
            onClick={handleSaveProfile}
            fullWidth
          >
            Save Profile Changes
          </Button>

        </Paper>

        {/* NOTIFICATION + PREFERENCE SETTINGS */}
        <Paper sx={{ p: 3, borderRadius: 3, height: "100%" }}>

          {/* NOTIFICATION SETTINGS HEADER */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "info.light" }}>
              <Notifications sx={{ color: "info.main" }} />
            </Box>

            <Box>
              <Typography variant="h6" fontWeight={600}>
                Notification Settings
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Manage your notification preferences
              </Typography>
            </Box>

          </Box>

          {/* NOTIFICATION SWITCH LIST */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>

            <FormControlLabel
              control={
                <Switch
                  checked={notifications.emailNotifications}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      emailNotifications: e.target.checked
                    })
                  }
                />
              }
              label="Email Notifications"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={notifications.orderUpdates}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      orderUpdates: e.target.checked
                    })
                  }
                />
              }
              label="New Order Updates"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={notifications.approvalAlerts}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      approvalAlerts: e.target.checked
                    })
                  }
                />
              }
              label="Approval Required Alerts"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={notifications.dailyDigest}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      dailyDigest: e.target.checked
                    })
                  }
                />
              }
              label="Daily Digest"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={notifications.weeklyReports}
                  onChange={(e) =>
                    setNotifications({
                      ...notifications,
                      weeklyReports: e.target.checked
                    })
                  }
                />
              }
              label="Weekly Performance Reports"
            />

          </Box>

          <Divider sx={{ my: 3 }} />

          {/* APP PREFERENCES HEADER */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>

            <Box sx={{ p: 1.5, borderRadius: 2, bgcolor: "success.light" }}>
              <Palette sx={{ color: "success.main" }} />
            </Box>

            <Box>
              <Typography variant="h6" fontWeight={600}>
                App Preferences
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Customize your experience
              </Typography>
            </Box>

          </Box>

          {/* PREFERENCE GRID */}
          <Box
            sx={{
              display: "grid",
              gap: 2,
              gridTemplateColumns: {
                xs: "1fr",
                md: "1fr 1fr"
              }
            }}
          >

            <FormControl fullWidth>
              <InputLabel>Theme</InputLabel>
              <Select
                label="Theme"
                value={preferences.theme}
                onChange={(e) =>
                  setPreferences({ ...preferences, theme: e.target.value })
                }
              >
                <MenuItem value="light">Light</MenuItem>
                <MenuItem value="dark">Dark</MenuItem>
                <MenuItem value="system">System</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Language</InputLabel>
              <Select
                label="Language"
                value={preferences.language}
                onChange={(e) =>
                  setPreferences({ ...preferences, language: e.target.value })
                }
              >
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="hi">Hindi</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Timezone</InputLabel>
              <Select
                label="Timezone"
                value={preferences.timezone}
                onChange={(e) =>
                  setPreferences({ ...preferences, timezone: e.target.value })
                }
              >
                <MenuItem value="IST">IST (India)</MenuItem>
                <MenuItem value="GMT">GMT</MenuItem>
                <MenuItem value="EST">EST</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Items per page</InputLabel>
              <Select
                label="Items per page"
                value={preferences.itemsPerPage}
                onChange={(e) =>
                  setPreferences({ ...preferences, itemsPerPage: e.target.value })
                }
              >
                <MenuItem value={10}>10</MenuItem>
                <MenuItem value={25}>25</MenuItem>
                <MenuItem value={50}>50</MenuItem>
                <MenuItem value={100}>100</MenuItem>
              </Select>
            </FormControl>

          </Box>

          <Button
            variant="contained"
            startIcon={<Save />}
            sx={{ mt: 3 }}
            onClick={handleSavePreferences}
            fullWidth
          >
            Save Preferences
          </Button>

        </Paper>

      </Box>
    </Box>
  );
}
