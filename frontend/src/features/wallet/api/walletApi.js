import api, { unwrap } from "../../../app/axiosInstance";

export const getMyWallet = async () => {
  const response = await api.get("/wallet");
  return unwrap(response);
};

export const getMyWalletTransactions = async (page = 0, size = 20) => {
  const response = await api.get("/wallet/transactions", {
    params: { page, size },
  });
  return unwrap(response);
};
