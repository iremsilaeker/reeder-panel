import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Axios Instance Oluşturma
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "ngrok-skip-browser-warning": "true",
  },
});

// Request Interceptor: Her istekte token'ı otomatik ekler
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }
  }
  
  // Eğer veri x-www-form-urlencoded ise header'ı ona göre ayarla
  if (config.data instanceof URLSearchParams) {
    config.headers["Content-Type"] = "application/x-www-form-urlencoded";
  } else {
    config.headers["Content-Type"] = "application/json";
  }
  
  return config;
});

// UI İçin Durum Renkleri (Artık merkezde duruyor)
export const getStatusBadgeStyles = (status) => {
  const styles = {
    "Good": "bg-emerald-100 text-emerald-700 border-emerald-200",
    "NG": "bg-red-100 text-red-700 border-red-200",
    "RMA NG": "bg-red-100 text-red-700 border-red-200",
    "Satış Depo": "bg-blue-100 text-blue-700 border-blue-200",
    "Teşhir Depo": "bg-purple-100 text-purple-700 border-purple-200",
    "Açık Kutu Depo": "bg-amber-100 text-amber-700 border-amber-200",
    "YARIMAMUL": "bg-orange-100 text-orange-700 border-orange-200",
  };
  return styles[status] || "bg-gray-100 text-gray-700 border-gray-200";
};

// API Fonksiyonları
export const loginAPI = async (username, password) => {
  const response = await api.post("/auth/login", new URLSearchParams({ username, password }));
  return response.data;
};

export const fetchItemsAPI = async (page, statusFilter, searchQuery) => {
  const response = await api.get("/items", {
    params: {
      page,
      size: 20,
      ...(statusFilter && { status: statusFilter }),
      ...(searchQuery && { search: searchQuery }),
    },
  });
  return response.data;
};

export const fetchClassesAPI = async () => {
  const response = await api.get("/classes");
  return response.data.items || response.data;
};

export const fetchWarehousesAPI = async () => {
  const response = await api.get("/warehouses");
  return response.data.items || response.data;
};

export const createItemAPI = async (newItemData) => {
  const response = await api.post("/items", newItemData);
  return response.data;
};

export const updateItemQtyAPI = async (id, newQty) => {
  const response = await api.put(`/items/${id}`, {
    available_qty: parseInt(newQty),
  });
  return response.data;
};