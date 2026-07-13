/**
 * Format currency in Vietnamese Đồng (VNĐ)
 * @param {number|string} amount
 * @returns {string} e.g. "150.000 đ"
 */
export function formatPrice(amount) {
  const num = Number(amount);
  if (isNaN(num)) return "0 đ";
  return new Intl.NumberFormat("vi-VN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num) + " đ";
}

/**
 * Format date in Vietnamese locale
 */
export function formatDate(date, options = { day: "2-digit", month: "2-digit", year: "numeric" }) {
  if (!date) return "";
  return new Date(date).toLocaleDateString("vi-VN", options);
}
