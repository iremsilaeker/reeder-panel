"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { fetchItemsAPI, fetchClassesAPI, fetchWarehousesAPI, createItemAPI, updateItemQtyAPI } from "../../lib/api";

export default function PanelPage() {
  const router = useRouter();

  // STATE'LER
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [loading, setLoading] = useState(true);

  // DROPDOWN STATE'LERİ
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isClassOpen, setIsClassOpen] = useState(false);
  const [isWarehouseOpen, setIsWarehouseOpen] = useState(false);
  const [classSearch, setClassSearch] = useState("");
  const [warehouseSearch, setWarehouseSearch] = useState("");

  // DROPDOWN REFERANSLARI (Dışarı tıklamayı yakalamak için)
  const filterRef = useRef(null);
  const statusRef = useRef(null);
  const classRef = useRef(null);
  const warehouseRef = useRef(null);

  // DİNAMİK LİSTELER İÇİN STATE'LER
  const [classesList, setClassesList] = useState([]);
  const [warehousesList, setWarehousesList] = useState([]);

  // EKSTRALAR İÇİN STATE'LER
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    item_code: "",
    display_name: "",
    status: "Good",
    available_qty: 0,
    class_id: "",
    warehouse_id: ""
  });
  const [updateQtyId, setUpdateQtyId] = useState(null);
  const [newQty, setNewQty] = useState("");

  // DIŞARI TIKLAMAYI DİNLEYEN YENİ EFFECT
  useEffect(() => {
    function handleClickOutside(event) {
      if (filterRef.current && !filterRef.current.contains(event.target)) setIsDropdownOpen(false);
      if (statusRef.current && !statusRef.current.contains(event.target)) setIsStatusOpen(false);
      if (classRef.current && !classRef.current.contains(event.target)) setIsClassOpen(false);
      if (warehouseRef.current && !warehouseRef.current.contains(event.target)) setIsWarehouseOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const loadItems = async () => {
    setLoading(true);
    try {
      if (!localStorage.getItem("token")) {
        router.push("/");
        return;
      }
      const data = await fetchItemsAPI(page, statusFilter, searchQuery);
      setItems(data.items);
      setTotalPages(data.pages);
    } catch (err) {
      console.log("Hata:", err.message);
      if (err.message === "Yetkisiz erişim.") {
          localStorage.removeItem("token");
          router.push("/");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadOptions = async () => {
    try {
      const classesData = await fetchClassesAPI();
      setClassesList(classesData.items || classesData); 

      const warehousesData = await fetchWarehousesAPI();
      setWarehousesList(warehousesData.items || warehousesData);
    } catch (error) {
      console.log("Seçenekler çekilemedi:", error);
    }
  };

  // DEBOUNCE
  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      setSearchQuery(searchInput);
      setPage(1); 
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [searchInput]);

  // DATA FETCHING
  useEffect(() => {
    loadItems();
    loadOptions(); 
  }, [page, statusFilter, searchQuery]);

  // YENİ ÜRÜN EKLEME
  const handleAddItem = async (e) => {
    e.preventDefault();
    try {
      await createItemAPI({ 
        item_code: newItem.item_code,
        display_name: newItem.display_name,
        status: newItem.status,
        available_qty: newItem.available_qty,
        on_hand_qty: newItem.available_qty,
        class_id: parseInt(newItem.class_id),
        warehouse_id: parseInt(newItem.warehouse_id)
      });
      
      setIsAddModalOpen(false);
      loadItems();
      
    } catch (err) {
        if (err.status === 400 || err.status === 409 || err.status === 422) {
            alert("Bu koda sahip başka bir ürün zaten var! Lütfen farklı ve benzersiz bir Ürün Kodu giriniz.");
        } else {
            alert("Ürün eklenirken bir hata oluştu.");
        }
    }
  };

  // ADET GÜNCELLEME
  const handleUpdateQty = async (id) => {
    try {
      await updateItemQtyAPI(id, newQty);
      setUpdateQtyId(null);
      loadItems();
    } catch (err) {
      alert("Güncellenemedi.");
      setUpdateQtyId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    router.push("/");
  };

  // UI İÇİN DİNAMİK DURUM RENKLERİ (REEDER KONSEPTİ)
  const getStatusBadge = (status) => {
    switch (status) {
      case "Good": return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case "NG": case "RMA NG": return "bg-red-100 text-red-700 border-red-200";
      case "Satış Depo": return "bg-blue-100 text-blue-700 border-blue-200";
      case "Teşhir Depo": return "bg-purple-100 text-purple-700 border-purple-200";
      case "Açık Kutu Depo": return "bg-amber-100 text-amber-700 border-amber-200";
      case "YARIMAMUL": return "bg-orange-100 text-orange-700 border-orange-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50/50 p-6 md:p-10 relative font-sans text-gray-800">
      {/* MODAL (YENİ ÜRÜN EKLE) */}
      {isAddModalOpen && (
        <div 
          className="fixed inset-0 bg-gray-900/40 backdrop-blur-sm flex justify-center items-center z-50 transition-opacity"
          onClick={() => setIsAddModalOpen(false)}
        >
          <div 
            className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-lg border border-gray-100 overflow-visible relative min-h-[620px] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-extrabold text-gray-900 mb-6">Yeni Ürün Ekle</h2>
            
            <form onSubmit={handleAddItem} className="space-y-4 flex-1 flex flex-col">
              <input
                type="text" placeholder="Ürün Kodu (Örn: RND-TEST-01)" required value={newItem.item_code}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-shadow bg-gray-50 focus:bg-white text-sm outline-none"
                onChange={(e) => {
                  const formattedValue = e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '');
                  setNewItem({ ...newItem, item_code: formattedValue });
                }}
              />
              <input
                type="text" placeholder="Ürün Adı" required
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-shadow bg-gray-50 focus:bg-white text-sm outline-none"
                onChange={(e) => setNewItem({ ...newItem, display_name: e.target.value })}
              />
              
              {/* STATUS (DURUM) DROPDOWN */}
              <div className="relative" ref={statusRef}>
                <button
                  type="button"
                  onClick={() => { setIsStatusOpen(!isStatusOpen); setIsClassOpen(false); setIsWarehouseOpen(false); }}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-shadow bg-gray-50 focus:bg-white text-sm flex justify-between items-center text-gray-700 outline-none"
                >
                  <span className="truncate">{newItem.status || "Durum Seçiniz"}</span>
                  <svg className={`h-4 w-4 text-emerald-600 transition-transform ${isStatusOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                {isStatusOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden text-sm max-h-40 overflow-y-auto custom-scrollbar">
                    {["Good", "NG", "RMA NG", "Satış Depo", "Teşhir Depo", "Açık Kutu Depo", "YARIMAMUL"].map(s => (
                      <button key={s} type="button" className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-gray-700" onClick={() => { setNewItem({ ...newItem, status: s }); setIsStatusOpen(false); }}>{s}</button>
                    ))}
                  </div>
                )}
              </div>

              {/* CLASS (TÜR) DROPDOWN - ARAMALI */}
              <div className="relative" ref={classRef}>
                <button
                  type="button"
                  onClick={() => { setIsClassOpen(!isClassOpen); setIsStatusOpen(false); setIsWarehouseOpen(false); setClassSearch(""); }}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-shadow bg-gray-50 focus:bg-white text-sm flex justify-between items-center text-gray-700 outline-none"
                >
                  <span className="truncate">{classesList.find(c => c.id == newItem.class_id)?.name || "Tür Seçiniz..."}</span>
                  <svg className={`h-4 w-4 text-emerald-600 transition-transform ${isClassOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                {isClassOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden text-sm flex flex-col">
                    <div className="p-2 border-b border-gray-100 bg-gray-50">
                      <input
                        type="text"
                        placeholder="Tür ara..."
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-sm"
                        value={classSearch}
                        onChange={(e) => setClassSearch(e.target.value)}
                        autoFocus
                      />
                    </div>
                    <div className="max-h-40 overflow-y-auto custom-scrollbar">
                      {classesList
                        .filter(cls => cls.name.toLowerCase().includes(classSearch.toLowerCase()))
                        .map(cls => (
                          <button key={cls.id} type="button" className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-gray-700" onClick={() => { setNewItem({ ...newItem, class_id: cls.id }); setIsClassOpen(false); setClassSearch(""); }}>{cls.name}</button>
                      ))}
                      {classesList.filter(cls => cls.name.toLowerCase().includes(classSearch.toLowerCase())).length === 0 && (
                        <div className="px-4 py-3 text-gray-400 text-center italic">Sonuç bulunamadı</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* WAREHOUSE (DEPO) DROPDOWN - ARAMALI */}
              <div className="relative" ref={warehouseRef}>
                <button
                  type="button"
                  onClick={() => { setIsWarehouseOpen(!isWarehouseOpen); setIsStatusOpen(false); setIsClassOpen(false); setWarehouseSearch(""); }}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-shadow bg-gray-50 focus:bg-white text-sm flex justify-between items-center text-gray-700 outline-none"
                >
                  <span className="truncate">{warehousesList.find(w => w.id == newItem.warehouse_id)?.name || "Depo Seçiniz..."}</span>
                  <svg className={`h-4 w-4 text-emerald-600 transition-transform ${isWarehouseOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </button>
                {isWarehouseOpen && (
                  <div className="absolute z-50 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden text-sm flex flex-col">
                    <div className="p-2 border-b border-gray-100 bg-gray-50">
                      <input
                        type="text"
                        placeholder="Depo ara..."
                        className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-sm"
                        value={warehouseSearch}
                        onChange={(e) => setWarehouseSearch(e.target.value)}
                        autoFocus
                      />
                    </div>
                    <div className="max-h-40 overflow-y-auto custom-scrollbar">
                      {warehousesList
                        .filter(wh => wh.name.toLowerCase().includes(warehouseSearch.toLowerCase()))
                        .map(wh => (
                          <button key={wh.id} type="button" className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-gray-700" onClick={() => { setNewItem({ ...newItem, warehouse_id: wh.id }); setIsWarehouseOpen(false); setWarehouseSearch(""); }}>{wh.name}</button>
                      ))}
                      {warehousesList.filter(wh => wh.name.toLowerCase().includes(warehouseSearch.toLowerCase())).length === 0 && (
                        <div className="px-4 py-3 text-gray-400 text-center italic">Sonuç bulunamadı</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <input
                type="number" placeholder="Adet" required min="0"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-shadow bg-gray-50 focus:bg-white text-sm outline-none"
                onChange={(e) => setNewItem({...newItem, available_qty: parseInt(e.target.value)})}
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

        {/* MODERN DROPDOWN (FİLTRE) */}
        <div className="relative min-w-[180px]" ref={filterRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="w-full px-4 py-2.5 bg-white border border-gray-200 rounded-xl shadow-sm font-bold text-gray-700 flex justify-between items-center hover:border-emerald-300 text-sm outline-none"
          >
            <span className="truncate">{statusFilter || "Tüm Durumlar"}</span>
            <svg className={`h-4 w-4 text-emerald-600 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
          </button>

          {isDropdownOpen && (
            <div className="absolute z-50 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden text-sm custom-scrollbar max-h-60 overflow-y-auto">
              {["", "Good", "NG", "RMA NG", "Satış Depo", "Teşhir Depo", "Açık Kutu Depo", "YARIMAMUL"].map((s) => (
                <button
                  key={s}
                  className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-gray-700 font-medium"
                  onClick={() => { setStatusFilter(s); setPage(1); setIsDropdownOpen(false); }}
                >
                  {s || "Tüm Durumlar"}
                </button>
              ))}
            </div>
          )}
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
              {loading ? (
                <tr>
                  <td colSpan="6" className="p-10 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="w-8 h-8 border-4 border-emerald-200 border-t-emerald-600 rounded-full animate-spin"></div>
                      <span className="font-semibold text-emerald-700">Veriler yükleniyor...</span>
                    </div>
                  </td>
                </tr>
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
                    <td className="p-5 text-sm"><span className={`whitespace-nowrap px-3 py-1 rounded-full text-xs font-bold border ${getStatusBadge(item.status)}`}>{item.status}</span></td>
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
        <button 
          disabled={page === 1} 
          onClick={() => setPage((p) => p - 1)} 
          className="px-3 md:px-5 py-2 md:py-2.5 bg-white border border-gray-200 rounded-xl text-xs md:text-sm font-bold text-gray-700 hover:bg-emerald-50 hover:border-emerald-300 disabled:opacity-40 disabled:hover:bg-white shadow-sm transition-all active:scale-95"
        >
          ← Önceki
        </button>
        <span className="text-xs md:text-sm font-bold text-gray-500 bg-white px-3 md:px-4 py-2 rounded-xl border border-gray-100 shadow-sm whitespace-nowrap">
          Sayfa <span className="text-gray-900">{page}</span> / {totalPages}
        </span>
        <button 
          disabled={page >= totalPages} 
          onClick={() => setPage((p) => p + 1)} 
          className="px-3 md:px-5 py-2 md:py-2.5 bg-white border border-gray-200 rounded-xl text-xs md:text-sm font-bold text-gray-700 hover:bg-emerald-50 hover:border-emerald-300 disabled:opacity-40 disabled:hover:bg-white shadow-sm transition-all active:scale-95"
        >
          Sonraki →
        </button>
      </div>
    </div>
  );
}