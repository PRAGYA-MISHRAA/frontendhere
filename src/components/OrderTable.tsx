import {
  Paper, Table, TableHead, TableRow, TableCell, TableBody,
  IconButton, Box
} from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import ArrowUpwardIcon from "@mui/icons-material/ArrowUpward";
import ArrowDownwardIcon from "@mui/icons-material/ArrowDownward";

// USE SHARED ORDER TYPE
import { OrderType } from "../types/OrderType";

interface OrderTableProps {
  orders: OrderType[];
  sortField: keyof OrderType | null;
  sortDirection: "asc" | "desc";
  onSort: (field: keyof OrderType) => void;
  onOpen: (id: string) => void;
  page: number;
  rowsPerPage: number;
  renderCustomColumns?: (order: OrderType) => Record<string, React.ReactNode>;
  mode?: "default" | "production";
}

export default function OrderTable({
  orders,
  sortField,
  sortDirection,
  onSort,
  onOpen,
  page,
  rowsPerPage,
  renderCustomColumns,
  mode = "default"
}: OrderTableProps) {

  const visibleOrders = orders.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  // If renderCustomColumns is provided, use custom rendering
  if (renderCustomColumns && mode === "production") {
    return (
      <Paper sx={{ mt: 1 }}>
        <Table size="small">
          <TableHead>
            <TableRow sx={{ background: "#f4f4f4" }}>
              <TableCell>Order No.</TableCell>
              <TableCell>Store Location</TableCell>
              <TableCell>Client Name</TableCell>
              <TableCell>Style / Item Code</TableCell>
              <TableCell>Quantity</TableCell>
              <TableCell>Delivery Date</TableCell>
              <TableCell>Current Stage</TableCell>
              <TableCell>Overall Status</TableCell>
              <TableCell>Last Updated</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {visibleOrders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 3 }}>
                  No orders found
                </TableCell>
              </TableRow>
            ) : (
              visibleOrders.map((row) => {
                const customColumns = renderCustomColumns(row);
                return (
                  <TableRow key={row.id}>
                    {Object.entries(customColumns).map(([key, value], index) => (
                      <TableCell key={index}>
                        {value}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </Paper>
    );
  }

  // Default rendering for store/merch
  return (
    <Paper sx={{ mt: 1 }}>
      <Table size="small">
        <TableHead>
          <TableRow sx={{ background: "#f4f4f4" }}>
            <TableCell sx={{ fontWeight: "bold", width: 180 }}>
              Client
            </TableCell>
            <TableCell
              sx={{
                cursor: "pointer",
                fontWeight: sortField === "itemCode" ? "bold" : "normal",
                color: sortField === "itemCode" ? "blue" : "inherit"
              }}
              onClick={() => onSort("itemCode")}
            >
              Item Code
              {sortField === "itemCode" && (
                sortDirection === "asc"
                  ? <ArrowUpwardIcon sx={{ fontSize: 16, ml: .5 }} />
                  : <ArrowDownwardIcon sx={{ fontSize: 16, ml: .5 }} />
              )}
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", width: 120 }}>
              Colour
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", width: 80 }}>
              Image
            </TableCell>
            <TableCell
              sx={{
                cursor: "pointer",
                fontWeight: sortField === "quantity" ? "bold" : "normal",
                color: sortField === "quantity" ? "blue" : "inherit",
                width: 80
              }}
              onClick={() => onSort("quantity")}
            >
              Qty
              {sortField === "quantity" && (
                sortDirection === "asc"
                  ? <ArrowUpwardIcon sx={{ fontSize: 16, ml: .5 }} />
                  : <ArrowDownwardIcon sx={{ fontSize: 16, ml: .5 }} />
              )}
            </TableCell>
            <TableCell sx={{ fontWeight: "bold", width: 120 }}>
              Status
            </TableCell>
            <TableCell align="center" sx={{ fontWeight: "bold", width: 80 }}>
              View
            </TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {visibleOrders.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 3 }}>
                No orders found
              </TableCell>
            </TableRow>
          )}
          {visibleOrders.map((row, index) => (
            <TableRow
              key={row.id}
              sx={{
                background: index % 2 === 0 ? "white" : "#fafafa",
              }}
            >
              <TableCell>{row.clientName}</TableCell>
              <TableCell>{row.itemCode}</TableCell>
              <TableCell>{row.colour}</TableCell>
              <TableCell>
                {row.productImage ? (
                  <img
                    src={row.productImage}
                    width={50}
                    style={{ borderRadius: 5 }}
                    alt={row.itemCode}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 50,
                      height: 50,
                      bgcolor: "#ddd",
                      borderRadius: 1
                    }}
                  />
                )}
              </TableCell>
              <TableCell>{row.quantity}</TableCell>
              <TableCell>
                <Box
                  sx={{
                    background:
                      row.status === "Approved"
                        ? "green"
                        : row.status === "Pending"
                          ? "orange"
                          : "gray",
                    color: "white",
                    px: 1,
                    py: .3,
                    borderRadius: 1,
                    fontSize: 13,
                    display: "inline-block"
                  }}
                >
                  {row.status}
                </Box>
              </TableCell>
              <TableCell align="center">
                <IconButton onClick={() => onOpen(row.id)}>
                  <VisibilityIcon />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Paper>
  );
}