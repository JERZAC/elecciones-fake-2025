"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { QrCode, Camera, BarChart3, FileSpreadsheet, Lock } from "lucide-react"
import { QRScannerTab } from "@/components/qr-scanner-tab"
import { PhotoUploadTab } from "@/components/photo-upload-tab"
import { VoteChartsTab } from "@/components/vote-charts-tab"
import { AdminControlPanel } from "@/components/admin-control-panel"
import { AdminLogin } from "@/components/admin-login"
import Image from "next/image"

export function ElectoralDashboard() {
  const [activeTab, setActiveTab] = useState("scanner")
  const [showAdminLogin, setShowAdminLogin] = useState(false)
  const [isAdminMode, setIsAdminMode] = useState(false)

  const handleAdminAccess = () => {
    setShowAdminLogin(true)
  }

  const handleAdminLogin = (success: boolean) => {
    setShowAdminLogin(false)
    if (success) {
      setIsAdminMode(true)
    }
  }

  const handleAdminLogout = () => {
    setIsAdminMode(false)
    setActiveTab("scanner")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-red-50">
      {/* Header */}
      <header className="border-b bg-white shadow-lg">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 relative">
                <Image src="/img/1.PNG" alt="Sistema Electoral" fill className="object-contain" />
              </div>
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
                  Sistema Electoral
                </h1>
                <p className="text-sm text-gray-600">Monitoreo y Conteo de Votos</p>
              </div>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-green-100 px-3 py-1 rounded-full">
                <FileSpreadsheet className="w-4 h-4 text-green-600" />
                <span className="text-xs text-green-700 font-medium">Excel Conectado</span>
              </div>

              {isAdminMode ? (
                <div className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-red-600">Modo Administrador</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleAdminLogout}
                    className="bg-red-50 border-red-200 text-red-600 hover:bg-red-100"
                  >
                    Salir Admin
                  </Button>
                </div>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAdminAccess}
                  className="flex items-center space-x-2 bg-blue-50 border-blue-200 text-blue-600 hover:bg-blue-100"
                >
                  <Lock className="w-4 h-4" />
                  <span>Admin</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-3 h-14 bg-gray-100 p-1 rounded-lg">
              <TabsTrigger
                value="scanner"
                className="flex flex-col items-center space-y-1 h-12 data-[state=active]:bg-blue-500 data-[state=active]:text-white"
              >
                <QrCode className="w-5 h-5" />
                <span className="text-xs font-medium">Escáner QR</span>
              </TabsTrigger>
              <TabsTrigger
                value="upload"
                className="flex flex-col items-center space-y-1 h-12 data-[state=active]:bg-red-500 data-[state=active]:text-white"
              >
                <Camera className="w-5 h-5" />
                <span className="text-xs font-medium">Subir Fotos</span>
              </TabsTrigger>
              <TabsTrigger
                value="charts"
                className="flex flex-col items-center space-y-1 h-12 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
              >
                <BarChart3 className="w-5 h-5" />
                <span className="text-xs font-medium">Ver Gráficas</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="scanner" className="space-y-6">
              <div className="border-l-4 border-blue-500 pl-4">
                <h2 className="text-2xl font-bold text-blue-700 mb-2">Escáner de Códigos QR</h2>
                <p className="text-gray-600 mb-4">Escanea códigos QR para registrar mesas electorales</p>
              </div>
              <QRScannerTab isAdminMode={isAdminMode} />
            </TabsContent>

            <TabsContent value="upload" className="space-y-6">
              <div className="border-l-4 border-red-500 pl-4">
                <h2 className="text-2xl font-bold text-red-700 mb-2">Subir Fotos</h2>
                <p className="text-gray-600 mb-4">Sube fotos de actas para almacenar en Google Drive</p>
              </div>
              <PhotoUploadTab isAdminMode={isAdminMode} />
            </TabsContent>

            <TabsContent value="charts" className="space-y-6">
              <div className="border-l-4 border-blue-600 pl-4">
                <h2 className="text-2xl font-bold text-blue-700 mb-2">Ver Gráficas</h2>
                <p className="text-gray-600 mb-4">Visualización de resultados electorales</p>
              </div>
              <VoteChartsTab />
            </TabsContent>
          </Tabs>

          {isAdminMode && (
            <div className="mt-8 border-t pt-6">
              <div className="border-l-4 border-red-500 pl-4 mb-6">
                <h2 className="text-2xl font-bold text-red-700 mb-2">Panel de Administración</h2>
                <p className="text-gray-600 mb-4">Control total del sistema y gestión de datos</p>
              </div>
              <AdminControlPanel />
            </div>
          )}
        </div>
      </main>

      {showAdminLogin && <AdminLogin onClose={() => setShowAdminLogin(false)} onLogin={handleAdminLogin} />}
    </div>
  )
}
