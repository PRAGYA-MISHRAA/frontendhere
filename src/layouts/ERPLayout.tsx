import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Typography,
  Toolbar,
  AppBar,
  IconButton,
  Badge
} from "@mui/material";

import MenuIcon from "@mui/icons-material/Menu";
import { useNavigate, Link } from "react-router-dom";
import { useState } from "react";
import { useNotifications } from "../context/NotificationContext";

const drawerWidth = 240;

export default function ERPLayout({ children }: { children: React.ReactNode }) {

  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { getUnread } = useNotifications();

  const storeUnread = getUnread("store");
  const productionUnread = getUnread("production");

  const storeMenu = [
    { title: "Dashboard", path: "/store" },
    { title: "Orders", path: "/store/orders" },
    { title: "New Order", path: "/store/new-order" },
    { title: "Notifications", path: "/store/notifications" }
  ];

  const merchMenu = [
    { title: "Dashboard", path: "/merch" },
    { title: "Orders", path: "/merch/orders" }
  ];

  const productionMenu = [
    { title: "Dashboard", path: "/production" },
    { title: "Orders", path: "/production/orders" }
  ];

  const drawer = (
    <Box sx={{ textAlign: "center" }}>

      <Typography variant="h6" sx={{ my: 2 }}>
        FASHION ERP
      </Typography>

      <Typography variant="subtitle2" sx={{ mt: 2, mb: 1 }}>
        STORE
      </Typography>

      <List>
        {storeMenu.map(m => (
          <ListItemButton
            key={m.title}
            component={Link}
            to={m.path}
            onClick={() => setMobileOpen(false)}
          >
            {m.title === "Orders" ? (
              <Badge badgeContent={storeUnread} color="error">
                <ListItemText primary={m.title} />
              </Badge>
            ) : (
              <ListItemText primary={m.title} />
            )}
          </ListItemButton>
        ))}
      </List>

      <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>
        MERCH
      </Typography>

      <List>
        {merchMenu.map(m => (
          <ListItemButton
            key={m.title}
            component={Link}
            to={m.path}
            onClick={() => setMobileOpen(false)}
          >
            <ListItemText primary={m.title} />
          </ListItemButton>
        ))}
      </List>

      <Typography variant="subtitle2" sx={{ mt: 3, mb: 1 }}>
        PRODUCTION
      </Typography>

      <List>
        {productionMenu.map(m => (
          <ListItemButton
            key={m.title}
            component={Link}
            to={m.path}
            onClick={() => setMobileOpen(false)}
          >
            {m.title === "Orders" ? (
              <Badge badgeContent={productionUnread} color="error">
                <ListItemText primary={m.title} />
              </Badge>
            ) : (
              <ListItemText primary={m.title} />
            )}
          </ListItemButton>
        ))}
      </List>

    </Box>
  );

  return (
    <Box sx={{ display: "flex" }}>

      <AppBar
        position="fixed"
        sx={{
          width: { sm: `calc(100% - ${drawerWidth}px)` },
          ml: { sm: `${drawerWidth}px` }
        }}
      >
        <Toolbar>
          <IconButton
            color="inherit"
            sx={{ display: { sm: "none" }, mr: 2 }}
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6">Fashion ERP</Typography>
        </Toolbar>
      </AppBar>

      <Box component="nav">
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: "block", sm: "none" },
            "& .MuiDrawer-paper": { width: drawerWidth }
          }}
        >
          {drawer}
        </Drawer>

        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: "none", sm: "block" },
            "& .MuiDrawer-paper": { width: drawerWidth }
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, p: 3, ml: { sm: `${drawerWidth}px` } }}>
        <Toolbar />
        {children}
      </Box>

    </Box>
  );
}
