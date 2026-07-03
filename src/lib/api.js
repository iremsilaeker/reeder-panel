const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Helper fonksiyon: Ortak header'ları oluşturur
const getHeaders = (isForm = false) => {
  const token = localStorage.getItem("token");
  const headers = {
    "ngrok-skip-browser-warning": "true",
  };
  
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  if (!isForm) {
    headers["Content-Type"] = "application/json";
  } else {
    headers["Content-Type"] = "application/x-www-form-urlencoded";
  }

  return headers;
};

export const loginAPI = async (username, password) => {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: getHeaders(true),
    body: new URLSearchParams({ username, password }),
  });
  
  if (!response.ok) throw new Error("Giriş başarısız. Kullanıcı adı veya şifre hatalı.");
  return response.json();
};

export const fetchItemsAPI = async (page, statusFilter, searchQuery) => {
  const url = new URL(`${API_URL}/items`);
  url.searchParams.append("page", page);
  url.searchParams.append("size", 20);
  if (statusFilter) url.searchParams.append("status", statusFilter);
  if (searchQuery) url.searchParams.append("search", searchQuery);

  const response = await fetch(url, {
    method: "GET",
    headers: getHeaders(),
  });

  if (!response.ok) {
    if (response.status === 401) throw new Error("Yetkisiz erişim.");
    throw new Error("Veri çekilemedi.");
  }
  return response.json();
};

export const fetchClassesAPI = async () => {
  const response = await fetch(`${API_URL}/classes`, { headers: getHeaders() });
  if (!response.ok) throw new Error("Türler çekilemedi.");
  return response.json();
};

export const fetchWarehousesAPI = async () => {
  const response = await fetch(`${API_URL}/warehouses`, { headers: getHeaders() });
  if (!response.ok) throw new Error("Depolar çekilemedi.");
  return response.json();
};

export const createItemAPI = async (newItemData) => {
  const response = await fetch(`${API_URL}/items`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(newItemData),
  });
  
  if (!response.ok) {
     const errorData = { status: response.status };
     throw errorData; 
  }
  return response.json();
};

export const updateItemQtyAPI = async (id, newQty) => {
  const response = await fetch(`${API_URL}/items/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ available_qty: parseInt(newQty) }),
  });
  
  if (!response.ok) throw new Error("Güncellenemedi.");
  return response.json();
};