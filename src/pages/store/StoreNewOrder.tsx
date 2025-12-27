// StoreNewOrder.tsx
import React, { useState } from "react";
import {
  TextField,
  Button,
  Box,
  Typography,
  Paper,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  SelectChangeEvent,
  FormHelperText,
  IconButton,
  Alert,
  Snackbar,
  Stack,
  InputAdornment,
} from "@mui/material";

import DeleteIcon from "@mui/icons-material/Delete";
import AddPhotoAlternateIcon from "@mui/icons-material/AddPhotoAlternate";
import SaveIcon from "@mui/icons-material/Save";
import SendIcon from "@mui/icons-material/Send";

import { useStore } from "../../context/StoreContext";
import { useAuth } from "../../context/AuthContext";
import { useNavigate } from "react-router-dom";

const categories = ["Couture", "Bridal", "Ready-to-Wear", "Prêt-à-Porter", "Accessories"];
const colours = ["Ivory", "Gold", "Silver", "Navy", "Burgundy", "Emerald", "Black", "White"];
const sizes = ["XS", "S", "M", "L", "XL", "XXL", "Custom"];
const MAX_IMAGE_MB = 5;

export default function StoreNewOrder() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addStoreOrder } = useStore();

  const [step, setStep] = useState(1);
  const [snackbar, setSnackbar] = useState({ 
    open: false, 
    message: "", 
    type: "success" as "success" | "error" 
  });
  const [productImage, setProductImage] = useState<File | null>(null);
  const [additionalImages, setAdditionalImages] = useState<File[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState({
    clientName: "",
    clientPhone: "",
    clientEmail: "",
    storeLocation: user?.storeLocation || "",
    itemCode: "",
    itemName: "",
    colour: "",
    quantity: "",
    orderValue: "",
    category: "",
    dateOfOrder: new Date().toISOString().split("T")[0],
    requestedDelivery: "",
    deliveryCity: "",
    priority: "Normal" as "Normal" | "High" | "Urgent",
    internalNotes: "",
    specialInstructions: "",
  });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const todayStr = new Date().toISOString().split("T")[0];

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }));
  }

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setFormData(prev => ({ ...prev, clientPhone: digitsOnly }));
    if (errors.clientPhone) setErrors(prev => ({ ...prev, clientPhone: "" }));
  }

  function handleSelectChange(e: SelectChangeEvent) {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value } as any));
  }

  function handleSizeChange(e: SelectChangeEvent<typeof selectedSizes>) {
    const value = e.target.value;
    setSelectedSizes(typeof value === "string" ? value.split(",") : value);
  }

  function validateImage(file: File) {
    if (!file.type.startsWith("image/")) return "Invalid file type";
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > MAX_IMAGE_MB) return `Image must be <= ${MAX_IMAGE_MB}MB`;
    return "";
  }

  function handlePrimaryImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const err = validateImage(file);
    if (err) {
      setErrors(prev => ({ ...prev, productImage: err }));
      return;
    }
    setProductImage(file);
    setErrors(prev => ({ ...prev, productImage: "" }));
  }

  function handleAdditionalImages(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    const validated: File[] = [];
    let errorMsg = "";
    for (const f of files) {
      const err = validateImage(f);
      if (err) { errorMsg = err; break; }
      validated.push(f);
    }
    if (errorMsg) {
      setSnackbar({ open: true, message: errorMsg, type: "error" });
      return;
    }
    setAdditionalImages(prev => [...prev, ...validated]);
  }

  function removeAdditionalImage(i: number) {
    setAdditionalImages(prev => prev.filter((_, x) => x !== i));
  }

  function validate(stepNum: number) {
    const err: any = {};

    if (stepNum === 1) {
      if (!formData.clientName.trim()) err.clientName = "Required";
      if (!formData.clientPhone.trim()) err.clientPhone = "Required";
      if (formData.clientEmail && !emailRegex.test(formData.clientEmail)) err.clientEmail = "Invalid email";
    }

    if (stepNum === 2) {
      if (!formData.itemCode.trim()) err.itemCode = "Required";
      if (!formData.itemName.trim()) err.itemName = "Required";
      if (!formData.colour.trim()) err.colour = "Required";
      if (selectedSizes.length === 0) err.sizes = "Select at least 1 size";
      if (!formData.quantity) err.quantity = "Required";
      else if (Number(formData.quantity) <= 0) err.quantity = "Must be > 0";
      if (!formData.orderValue) err.orderValue = "Required";
      else if (Number(formData.orderValue) <= 0) err.orderValue = "Must be > 0";
      if (!productImage) err.productImage = "Required";
      if (!formData.category) err.category = "Required";
    }

    if (stepNum === 3) {
      if (!formData.requestedDelivery.trim()) err.requestedDelivery = "Required";
      else if (formData.requestedDelivery < todayStr) err.requestedDelivery = "Cannot be in the past";
      if (!formData.deliveryCity.trim()) err.deliveryCity = "Required";
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  }

  function nextStep() {
    if (!validate(step)) return;
    setStep(prev => prev + 1);
  }

  function prevStep() {
    setStep(prev => prev - 1);
  }

  function buildPayload(status: "Draft" | "Pending") {
    return {
      ...formData,
      size: selectedSizes,
      quantity: Number(formData.quantity),
      orderValue: Number(formData.orderValue),
      productImage: productImage ? URL.createObjectURL(productImage) : "",
      additionalImages: additionalImages.map(x => URL.createObjectURL(x)),
      status,
      clientEmail: formData.clientEmail || undefined,
      internalNotes: formData.internalNotes || undefined,
      specialInstructions: formData.specialInstructions || undefined,
    } as const;
  }

  function saveDraft() {
    // Draft can be saved without step 3 validation, but basic checks
    if (!validate(1)) return;
    const order = buildPayload("Draft");
    addStoreOrder(order as any);
    setSnackbar({ open: true, message: "Draft Saved", type: "success" });
    setTimeout(() => navigate("/store/orders"), 900);
  }

  function submitToMerch() {
    if (!validate(3)) return;
    const order = buildPayload("Pending");
    addStoreOrder(order as any);
    setSnackbar({ open: true, message: "Order submitted to Merchandising", type: "success" });
    setTimeout(() => navigate("/store/orders"), 900);
  }

  const responsiveColumns = {
    display: "grid",
    gap: 3,
    gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
  } as const;

  return (
    <Box sx={{ p: 3, maxWidth: 1200, m: "0 auto" }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4" fontWeight={700}>
          Create New Order
        </Typography>
        <Button variant="text" onClick={() => navigate('/store/orders')}>View All Orders</Button>
      </Box>

      <Paper sx={{ p: 4, borderRadius: 3 }}>
        {step === 1 && (
          <Box>
            <Typography variant="h6" mb={3} fontWeight={600}>
              Client Details
            </Typography>
            <Box sx={responsiveColumns}>
              <TextField
                label="Client Name *"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                error={!!errors.clientName}
                helperText={errors.clientName}
                fullWidth
              />
              <TextField
                label="Client Phone *"
                name="clientPhone"
                value={formData.clientPhone}
                onChange={handlePhoneChange}
                placeholder="10 digit number"
                inputProps={{ inputMode: 'numeric', maxLength: 10 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start" sx={{ mr: 0.5 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <Typography sx={{ fontWeight: 500, color: 'text.primary' }}>+91</Typography>
                        <Divider orientation="vertical" flexItem sx={{ mx: 1, height: 28, alignSelf: 'center' }} />
                      </Box>
                    </InputAdornment>
                  ),
                }}
                error={!!errors.clientPhone}
                helperText={errors.clientPhone || "Enter 10 digit mobile number"}
                fullWidth
              />
              <TextField
                label="Client Email"
                name="clientEmail"
                value={formData.clientEmail}
                onChange={handleChange}
                error={!!errors.clientEmail}
                helperText={errors.clientEmail}
                fullWidth
              />
              <TextField
                label="Store Location"
                value={formData.storeLocation}
                disabled
                fullWidth
              />
            </Box>
          </Box>
        )}

        {step === 2 && (
          <Box>
            <Typography variant="h6" mb={3} fontWeight={600}>
              Order Details
            </Typography>
            <Box sx={responsiveColumns}>
              <TextField
                label="Item Code *"
                name="itemCode"
                value={formData.itemCode}
                onChange={handleChange}
                error={!!errors.itemCode}
                helperText={errors.itemCode}
                fullWidth
              />
              <TextField
                label="Item Name *"
                name="itemName"
                value={formData.itemName}
                onChange={handleChange}
                error={!!errors.itemName}
                helperText={errors.itemName}
                fullWidth
              />
              <FormControl fullWidth error={!!errors.colour}>
                <InputLabel>Colour *</InputLabel>
                <Select
                  name="colour"
                  value={formData.colour}
                  label="Colour *"
                  onChange={handleSelectChange}
                >
                  {colours.map(x => (
                    <MenuItem key={x} value={x}>{x}</MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.colour}</FormHelperText>
              </FormControl>

              <FormControl fullWidth error={!!errors.sizes}>
                <InputLabel>Sizes *</InputLabel>
                <Select
                  multiple
                  value={selectedSizes}
                  onChange={handleSizeChange}
                  input={<OutlinedInput label="Sizes *" />}
                  renderValue={(selected) => (
                    <Box sx={{ display: "flex", gap: 0.5, flexWrap: "wrap" }}>
                      {selected.map(s => <Chip key={s} label={s} />)}
                    </Box>
                  )}
                >
                  {sizes.map(x => (
                    <MenuItem key={x} value={x}>{x}</MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.sizes}</FormHelperText>
              </FormControl>

              <TextField
                fullWidth
                label="Quantity *"
                name="quantity"
                type="number"
                inputProps={{ min: 1 }}
                value={formData.quantity}
                onChange={handleChange}
                error={!!errors.quantity}
                helperText={errors.quantity}
              />

              <TextField
                fullWidth
                label="Order Value (₹) *"
                name="orderValue"
                type="number"
                inputProps={{ min: 1 }}
                value={formData.orderValue}
                onChange={handleChange}
                error={!!errors.orderValue}
                helperText={errors.orderValue}
              />

              <FormControl fullWidth error={!!errors.category}>
                <InputLabel>Category *</InputLabel>
                <Select
                  name="category"
                  value={formData.category}
                  onChange={handleSelectChange}
                  label="Category *"
                >
                  {categories.map(x => (
                    <MenuItem key={x} value={x}>{x}</MenuItem>
                  ))}
                </Select>
                <FormHelperText>{errors.category}</FormHelperText>
              </FormControl>

              <Box>
                <Button
                  variant="outlined"
                  component="label"
                  startIcon={<AddPhotoAlternateIcon />}
                  fullWidth
                  sx={{ height: 56 }}
                >
                  Upload Product Image *
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={handlePrimaryImage}
                  />
                </Button>
                {errors.productImage && (
                  <FormHelperText error>{errors.productImage}</FormHelperText>
                )}
                {productImage && (
                  <Box sx={{ mt: 2, textAlign: "center" }}>
                    <img
                      src={URL.createObjectURL(productImage)}
                      style={{ width: 150, borderRadius: 8 }}
                      alt="Product preview"
                    />
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        )}

        {step === 3 && (
          <Box>
            <Typography variant="h6" mb={3} fontWeight={600}>
              Delivery Details
            </Typography>
            <Box sx={responsiveColumns}>
              <TextField
                name="dateOfOrder"
                label="Date of Order"
                type="date"
                fullWidth
                value={formData.dateOfOrder}
                onChange={handleChange}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                name="requestedDelivery"
                label="Requested Delivery *"
                type="date"
                fullWidth
                value={formData.requestedDelivery}
                onChange={handleChange}
                error={!!errors.requestedDelivery}
                helperText={errors.requestedDelivery}
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: todayStr }}
              />
              <TextField
                fullWidth
                label="Delivery City *"
                name="deliveryCity"
                value={formData.deliveryCity}
                onChange={handleChange}
                error={!!errors.deliveryCity}
                helperText={errors.deliveryCity}
              />
              <FormControl fullWidth>
                <InputLabel>Priority</InputLabel>
                <Select
                  name="priority"
                  label="Priority"
                  value={formData.priority}
                  onChange={handleSelectChange}
                >
                  <MenuItem value="Normal">Normal</MenuItem>
                  <MenuItem value="High">High</MenuItem>
                  <MenuItem value="Urgent">Urgent</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Box>
        )}

        {step === 4 && (
          <Box>
            <Typography variant="h6" mb={3} fontWeight={600}>
              Attachments & Notes
            </Typography>
            <Button
              variant="outlined"
              component="label"
              startIcon={<AddPhotoAlternateIcon />}
              sx={{ mb: 2 }}
            >
              Add Additional Images
              <input type="file" multiple hidden accept="image/*" onChange={handleAdditionalImages} />
            </Button>

            <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2 }}>
              {additionalImages.map((img, i) => (
                <Box key={i} sx={{ position: "relative" }}>
                  <img
                    src={URL.createObjectURL(img)}
                    style={{ width: 90, height: 90, borderRadius: 8, objectFit: 'cover' }}
                    alt={`Additional ${i + 1}`}
                  />
                  <IconButton
                    size="small"
                    sx={{ position: "absolute", top: -8, right: -8, bgcolor: "white" }}
                    onClick={() => removeAdditionalImage(i)}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              ))}
            </Box>

            <TextField
              fullWidth
              multiline
              rows={3}
              sx={{ mt: 3 }}
              label="Internal Notes"
              name="internalNotes"
              value={formData.internalNotes}
              onChange={handleChange}
            />

            <TextField
              fullWidth
              multiline
              rows={3}
              sx={{ mt: 3 }}
              label="Special Instructions"
              name="specialInstructions"
              value={formData.specialInstructions}
              onChange={handleChange}
            />
          </Box>
        )}

        <Box sx={{ display: "flex", justifyContent: "space-between", mt: 5 }}>
          {step > 1 ? (
            <Button variant="outlined" onClick={prevStep}>
              Previous
            </Button>
          ) : (
            <span />
          )}

          <Stack direction="row" spacing={2}>
            {step < 4 && (
              <Button variant="contained" onClick={nextStep}>
                Next
              </Button>
            )}

            {step === 4 && (
              <>
                <Button
                  variant="outlined"
                  startIcon={<SaveIcon />}
                  onClick={saveDraft}
                >
                  Save Draft
                </Button>

                <Button
                  variant="contained"
                  startIcon={<SendIcon />}
                  sx={{ background: "linear-gradient(45deg, #1976d2 30%, #21CBF3 90%)" }}
                  onClick={submitToMerch}
                >
                  Send to Merchandising
                </Button>
              </>
            )}
          </Stack>
        </Box>
      </Paper>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={5000}
        onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
      >
        <Alert
          onClose={() => setSnackbar(prev => ({ ...prev, open: false }))}
          severity={snackbar.type}
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
