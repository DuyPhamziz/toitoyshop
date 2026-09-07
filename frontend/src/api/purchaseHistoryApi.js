import api from "./api";

const buildParams = ({ page = 0, size = 5, status, keyword, fromDate, toDate } = {}) => {
  const params = { page, size };

  if (status && status !== "all") {
    params.status = status;
  }

  if (keyword?.trim()) {
    params.keyword = keyword.trim();
  }

  if (fromDate) {
    params.fromDate = fromDate;
  }

  if (toDate) {
    params.toDate = toDate;
  }

  return params;
};

export const getPurchaseHistory = (userId, filters) => {
  return api.get("/orders/my-orders", { params: buildParams(filters) });
};

export default {
  getPurchaseHistory,
};
