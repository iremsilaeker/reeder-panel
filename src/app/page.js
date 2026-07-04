"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginAPI } from "../lib/api";
import { toast } from "sonner"; // 1. TOAST IMPORT EDILDI

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    
    // 2. MANUEL KONTROL EKLENDİ
    if (!username || !password) {
      toast.error("Lütfen kullanıcı adı ve şifre alanlarını doldurun.");
      return;
    }

    setLoading(true);

    try {
      const data = await loginAPI(username, password);
      
      if (data.access_token) {
        localStorage.setItem("token", data.access_token);
        toast.success("Giriş başarılı, yönlendiriliyorsunuz..."); // BAŞARI BİLDİRİMİ
        router.push("/panel");
      }
    } catch (err) {
      // 3. HATA DURUMU TOAST İLE GÖSTERİLDİ
      toast.error(err.message || "Kullanıcı adı veya şifre hatalı.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <div className="w-full max-w-md p-8 bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-emerald-600 tracking-tight">REEDER</h1>
          <p className="text-gray-500 mt-2 text-sm font-medium">Stok Yönetim Paneli</p>
        </div>

        {/* ESKİ KIRMIZI HATA KUTUSU (error state'i) BURADAN KALDIRILDI */}

        <form onSubmit={handleLogin} className="space-y-6" noValidate> {/* noValidate EKLENDİ */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Kullanıcı Adı</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 transition-all bg-gray-50 focus:bg-white"
              placeholder="Örn: demo"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Şifre</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-gray-900 pr-20 transition-all bg-gray-50 focus:bg-white"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 px-4 flex items-center text-sm font-bold text-emerald-600 hover:text-emerald-800 transition-colors"
              >
                {showPassword ? "Gizle" : "Göster"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex justify-center py-3.5 px-4 rounded-xl shadow-md text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:opacity-50 transition-all active:scale-[0.98]"
          >
            {loading ? "Bağlanıyor..." : "Giriş Yap"}
          </button>
        </form>
      </div>
    </div>
  );
}