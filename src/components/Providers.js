"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";

export default function Providers({ children }) {
  // Her istekte sıfırdan oluşturulmaması için useState ile sarmalıyoruz
  const [queryClient] = useState(() => new QueryClient({
    defaultOptions: {
      queries: {
        refetchOnWindowFocus: false, // Kullanıcı sekmeye her döndüğünde API'ye gereksiz istek atmasın
        staleTime: 1000 * 60 * 5, // Veriler 5 dakika boyunca "taze" kabul edilsin
      },
    },
  }));

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}