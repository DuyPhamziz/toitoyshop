import api from "../../../api/api";

const unwrap = (response) => response?.data ?? response;

export const getReceiptOptions = async () => {
  const response = await api.get("/inventory/receipt-options");
  return unwrap(response);
};

export const getReceipts = async (params = {}) => {
  const response = await api.get("/inventory/receipts", { params });
  return unwrap(response);
};

export const getReceiptDetail = async (receiptId) => {
  const response = await api.get(`/inventory/receipts/${receiptId}`);
  return unwrap(response);
};

export const createReceipt = async (payload) => {
  const response = await api.post("/inventory/receipts", payload);
  return unwrap(response);
};

export const getSuppliers = async () => {
  const response = await api.get("/inventory/suppliers");
  return unwrap(response);
};

export const createSupplier = async (payload) => {
  const response = await api.post("/inventory/suppliers", payload);
  return unwrap(response);
};

export const updateSupplier = async (id, payload) => {
  const response = await api.put(`/inventory/suppliers/${id}`, payload);
  return unwrap(response);
};

export const deleteSupplier = async (id) => {
  const response = await api.delete(`/inventory/suppliers/${id}`);
  return unwrap(response);
};
