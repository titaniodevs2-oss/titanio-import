import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { AuthProvider } from "@/context/AuthContext"
import ProtectedRoute from "@/components/ProtectedRoute"
import AppLayout from "@/components/AppLayout"
import { Toaster } from "@/components/ui/sonner"

import LoginPage from "@/modules/auth/LoginPage"
import DashboardPage from "@/modules/dashboard/DashboardPage"
import ProductsPage from "@/modules/products/ProductsPage"
import ShipmentsPage from "@/modules/shipments/ShipmentsPage"
import ShipmentDetailPage from "@/modules/shipments/ShipmentDetailPage"
import TariffsPage from "@/modules/tariffs/TariffsPage"

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <ProtectedRoute>
                <AppLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<DashboardPage />} />
            <Route path="/mercancia" element={<ProductsPage />} />
            <Route path="/envios" element={<ShipmentsPage />} />
            <Route path="/envios/:id" element={<ShipmentDetailPage />} />
            <Route path="/aranceles" element={<TariffsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
      <Toaster richColors position="top-right" />
    </AuthProvider>
  )
}
