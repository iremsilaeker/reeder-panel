"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchItemsAPI, fetchClassesAPI, fetchWarehousesAPI, createItemAPI, updateItemQtyAPI } from "../../lib/api";
import StatusBadge from "../../components/StatusBadge";
import CustomDropdown from "../../components/CustomDropdown";
import { toast } from "sonner";

export default function PanelPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  // LOCAL STATE'LER
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");

  // MODAL VE UPDATE STATE'LERİ
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    item_code: "",
    display_name: "",
    status: "Good",
    available_qty: "",
    class_id: "",
    warehouse_id: ""
  });
  const [updateQtyId, setUpdateQtyId] = useState(null);
  const [newQty, setNewQty] = useState("");

  const statusOptions = [
    { id: "Good", name: "Good" },
    { id: "NG", name: "NG" },
    { id: "RMA NG", name: "RMA NG" },
    { id: "Satış Depo", name: "Satış Depo" },
    { id: "Teşhir Depo", name: "Teşhir Depo" },
    { id: "Açık Kutu Depo", name: "Açık Kutu Depo" },
    { id: "YARIMAMUL", name: "YARIMAMUL" }
  ];

  // ARAMA DEBOUNCE
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1); 
    }, 500);
    return () => clearTimeout(delayDebounceFn);
  }, [searchInput]);

  // Auth Kontrolü
  useEffect(() => {
    if (typeof window !== "undefined" && !localStorage.getItem("token")) {
      router.push("/");
    }
  }, [router]);

  // REACT QUERY: STOK VERİLERİ
  const { data, isLoading } = useQuery({
    queryKey: ["items", page, statusFilter, searchQuery],
    queryFn: () => fetchItemsAPI(page, statusFilter, searchQuery),
    retry: false,
    onError: (err) => {
      if (err.response?.status === 401) {
        localStorage.removeItem("token");
        router.push("/");
      }
    }
  });

  // REACT QUERY: TÜR VE DEPO LİSTELERİ
  const { data: classesList = [] } = useQuery({ queryKey: ["classes"], queryFn: fetchClassesAPI });
  const { data: warehousesList = [] } = useQuery({ queryKey: ["warehouses"], queryFn: fetchWarehousesAPI });

  const items = data?.items || [];
  const totalPages = data?.pages || 1;

  // YENİ ÜRÜN EKLEME
  const handleAddItem = async (e) => {
    e.preventDefault();

    if (
      !newItem.item_code || !newItem.display_name || !newItem.class_id || 
      !newItem.warehouse_id || newItem.available_qty === "" || 
      Number.isNaN(newItem.available_qty) || newItem.available_qty < 0
    ) {
      toast.error("Lütfen tüm alanları doldurun ve geçerli bir adet girin.");
      return;
    }
    
    try {
      await createItemAPI({ 
        ...newItem,
        on_hand_qty: newItem.available_qty,
        class_id: parseInt(newItem.class_id),
        warehouse_id: parseInt(newItem.warehouse_id)
      });
      setIsAddModalOpen(false);
      
      setNewItem({
        item_code: "",
        display_name: "",
        status: "Good",
        available_qty: "",
        class_id: "",
        warehouse_id: ""
      });

      toast.success("Ürün başarıyla eklendi!");
      queryClient.invalidateQueries({ queryKey: ["items"] });
    } catch (err) {
      if (err.response && (err.response.status === 400 || err.response.status === 409 || err.response.status === 422)) {
        toast.error("Bu koda sahip başka bir ürün zaten var!");
      } else {
        toast.error("Ürün eklenirken bir hata oluştu.");
      }
    }
  };

  // ADET GÜNCELLEME
  const handleUpdateQty = async (id) => {
    try {
      await updateItemQtyAPI(id, newQty);
      setUpdateQtyId(null);
      toast.success("Adet başarıyla güncellendi.");
      queryClient.invalidateQueries({ queryKey: ["items"] });
    } catch (err) {
      toast.error("Güncelleme başarısız oldu.");
      setUpdateQtyId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-6 md:p-10 relative font-sans text-gray-800">
      
      {/* YENİ ÜRÜN MODALI */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex justify-center items-center z-50 transition-opacity" onClick={() => setIsAddModalOpen(false)}>
          <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 overflow-visible relative min-h-[620px] flex flex-col" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Yeni Ürün Ekle</h2>
            
            <form onSubmit={handleAddItem} 
            noValidate
            className="space-y-4 flex-1 flex flex-col">
              <input
                type="text" placeholder="Ürün Kodu (Örn: RND-TEST-01)" required value={newItem.item_code}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-gray-50 focus:bg-white text-sm outline-none"
                onChange={(e) => setNewItem({ ...newItem, item_code: e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '') })}
              />
              <input
                type="text" placeholder="Ürün Adı" required value={newItem.display_name}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-gray-50 focus:bg-white text-sm outline-none"
                onChange={(e) => setNewItem({ ...newItem, display_name: e.target.value })}
              />
              
              <CustomDropdown label="Durum Seçiniz" options={statusOptions} value={newItem.status} onChange={(val) => setNewItem({ ...newItem, status: val })} />
              <CustomDropdown label="Tür Seçiniz..." options={classesList} value={newItem.class_id} searchable={true} onChange={(val) => setNewItem({ ...newItem, class_id: val })} />
              <CustomDropdown label="Depo Seçiniz..." options={warehousesList} value={newItem.warehouse_id} searchable={true} onChange={(val) => setNewItem({ ...newItem, warehouse_id: val })} />

              {/* GÜNCELLENEN INPUT ALANI */}
              <input
                type="number" 
                placeholder="Adet" 
                required 
                min="0"
                value={newItem.available_qty}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-gray-50 focus:bg-white text-sm outline-none"
                onChange={(e) => setNewItem({...newItem, available_qty: e.target.value === "" ? "" : parseInt(e.target.value, 10)})}
              />
              
              <div className="flex justify-end gap-3 mt-auto pt-4 border-t border-gray-100">
                <button type="button" onClick={() => setIsAddModalOpen(false)} className="px-4 py-2 bg-gray-100 text-gray-700 rounded-xl font-bold text-sm hover:bg-gray-200 transition-colors">İptal</button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-md hover:bg-emerald-700 transition-all active:scale-95">Kaydet</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ÜST BİLGİ */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 bg-white p-6 rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Stok Yönetim Paneli</h1>
          <p className="text-sm text-gray-500 mt-1 font-medium">Reeder depo sistemine hoş geldiniz.</p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <button onClick={() => setIsAddModalOpen(true)} className="flex-1 md:flex-none px-5 py-2.5 bg-emerald-600 text-white font-bold rounded-xl shadow-sm hover:bg-emerald-700 hover:shadow-md transition-all active:scale-95 flex items-center justify-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
            Yeni Ürün
          </button>
          <button onClick={handleLogout} className="px-5 py-2.5 bg-red-50 text-red-600 font-bold rounded-xl border border-red-100 hover:bg-red-100 transition-colors active:scale-95">Çıkış Yap</button>
        </div>
      </div>

      {/* FİLTRE VE ARAMA BÖLÜMÜ */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <input type="text" placeholder="Ürün kodu veya adı ara..." className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none shadow-sm font-medium text-sm" value={searchInput} onChange={(e) => setSearchInput(e.target.value)} />
        </div>
        <div className="w-full md:w-48">
           <CustomDropdown label="Tüm Durumlar" options={[{id: "", name: "Tüm Durumlar"}, ...statusOptions]} value={statusFilter} onChange={(val) => { setStatusFilter(val); setPage(1); }} />
        </div>
      </div>

      {/* TABLO BÖLÜMÜ */}
      <div className="bg-white rounded-2xl shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-50/50 border-b border-gray-200 text-xs uppercase tracking-wider text-emerald-800 font-extrabold">
                <th className="p-5 whitespace-nowrap">Kod</th>
                <th className="p-5 min-w-[200px]">Ad</th>
                <th className="p-5 whitespace-nowrap">Tür</th>
                <th className="p-5 min-w-[150px]">Depo</th>
                <th className="p-5 whitespace-nowrap">Durum</th>
                <th className="p-5 whitespace-nowrap">Adet İşlemleri</th>
              </tr>
            </thead>
            <tbody className="text-gray-600 divide-y divide-gray-100">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index} className="animate-pulse border-b border-gray-100">
                    <td className="p-5"><div className="h-4 bg-gray-200 rounded w-20"></div></td>
                    <td className="p-5"><div className="h-4 bg-gray-200 rounded w-48 md:w-64"></div></td>
                    <td className="p-5"><div className="h-4 bg-gray-200 rounded w-24"></div></td>
                    <td className="p-5"><div className="h-4 bg-gray-200 rounded w-32"></div></td>
                    <td className="p-5"><div className="h-4 bg-gray-200 rounded-full w-20"></div></td>
                    <td className="p-5"><div className="h-4 bg-gray-200 rounded w-16"></div></td>
                  </tr>
                ))
                 ) : items.length === 0 ? (
                <tr>
                  <td colSpan="6" className="p-12 text-center">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-3 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" /></svg>
                      <span className="font-medium text-lg text-gray-500">Görüntülenecek ürün bulunamadı.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr key={item.id} className="hover:bg-emerald-50/30 transition-colors group">
                    <td className="p-5 text-sm font-bold text-gray-900">{item.item_code}</td>
                    <td className="p-5 text-sm font-medium text-gray-700">{item.display_name}</td>
                    <td className="p-5 text-sm">{item.item_class?.name || "-"}</td>
                    <td className="p-5 text-sm text-gray-500">{item.warehouse?.name || "-"}</td>
                    <td className="p-5 text-sm"><StatusBadge status={item.status} /></td>
                    <td className="p-5 text-sm flex items-center gap-3">
                      {updateQtyId === item.id ? (
                        <div className="flex items-center gap-2">
                          <input type="number" className="w-20 px-3 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 font-bold" defaultValue={item.available_qty} onChange={(e) => setNewQty(e.target.value)} />
                          <button onClick={() => handleUpdateQty(item.id)} className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors" title="Kaydet"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg></button>
                          <button onClick={() => setUpdateQtyId(null)} className="p-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors" title="İptal"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg></button>
                        </div>
                      ) : (
                        <><span className="font-extrabold text-gray-900 w-10 text-lg">{item.available_qty}</span><button onClick={() => setUpdateQtyId(item.id)} className="text-emerald-600 font-bold text-sm hover:text-emerald-800 transition-colors opacity-0 group-hover:opacity-100 underline decoration-emerald-300 underline-offset-4">Güncelle</button></>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* SAYFALAMA */}
      <div className="flex justify-between items-center mt-8 gap-2">
        <button disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="px-3 md:px-5 py-2 md:py-2.5 bg-white border border-gray-200 rounded-xl text-xs md:text-sm font-bold text-gray-700 hover:bg-emerald-50 hover:border-emerald-300 disabled:opacity-40 disabled:hover:bg-white shadow-sm transition-all active:scale-95">← Önceki</button>
        <span className="text-xs md:text-sm font-bold text-gray-500 bg-white px-3 md:px-4 py-2 rounded-xl border border-gray-100 shadow-sm whitespace-nowrap">Sayfa <span className="text-gray-900">{page}</span> / {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 md:px-5 py-2 md:py-2.5 bg-white border border-gray-200 rounded-xl text-xs md:text-sm font-bold text-gray-700 hover:bg-emerald-50 hover:border-emerald-300 disabled:opacity-40 disabled:hover:bg-white shadow-sm transition-all active:scale-95">Sonraki →</button>
      </div>
    </div>
  );
}