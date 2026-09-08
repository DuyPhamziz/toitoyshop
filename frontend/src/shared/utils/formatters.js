export const formatCurrency = (value) => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(value);
};

export const calculateTimeLeft = (endTime) => {
  const difference = +new Date(endTime) - +new Date();
  if (difference <= 0) return "Đã kết thúc";
  
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / 1000 / 60) % 60);
  const seconds = Math.floor((difference / 1000) % 60);
  
  return `${hours}h : ${minutes}m : ${seconds}s`;
};