// OrderType.ts - UPDATED VERSION
export type ProductionStage =
  | "NotStarted"
  | "Dyeing/Printing"
  | "Embroidery"
  | "Cutting"
  | "Stitching"
  | "Finishing & QC"
  | "Inventory Inward"
  | "Dispatch"
  | "Completed"
  | "Washing"
  | "Packing";

export type StageHistoryType = {
  stage: ProductionStage;
  startedAt: string;
  endedAt: string | null;
  notes?: string;
};

export type OrderType = {
  id: string;
  
  // === Store core fields ===
  orderNumber: string;
  clientName: string;
  clientPhone: string;
  clientEmail?: string;
  storeLocation: string;

  itemCode: string;
  itemName: string;
  colour: string;
  size: string[];
  quantity: number;
  orderValue: number;

  category: string;
  priority: "Normal" | "High" | "Urgent";

  productImage: string;
  additionalImages: string[];

  dateOfOrder: string;
  requestedDelivery: string;
  deliveryCity: string;

  internalNotes?: string;
  specialInstructions?: string;

  // === Global order status used by store ===
  status:
    | "Draft"
    | "Pending"
    | "Approved"
    | "Declined"
    | "Discussion"
    | "Processing"
    | "Completed"
    | "Cancelled";

  // === Metadata fields ===
  createdAt: string;
  updatedAt: string;
  stylistId: string;
  stylistName: string;

  // === Merch fields (keep exactly same) ===
  merchStatus: "Pending" | "Approved" | "Rejected" | "Discussion";
  merchRemarks: string;
  discussionMessages: any[];

  // === Production fields ===
  productionStage: ProductionStage;
  stageHistory: StageHistoryType[];
  stage?: number;
  remarks?: string;

  // === Production module specific fields ===
  store?: string; // Added for production module
  deliveryDate?: string; // Added for production module
  clientNotes?: string; // Added for production module
  clientAddress?: string; // Added for production module
  currentStage?: string; // Added for kanban board
  elapsedTime?: string; // Added for kanban board
};