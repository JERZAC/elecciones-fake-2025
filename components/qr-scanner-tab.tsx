"use client"

import { useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { QrCode, Camera, Hash, CheckCircle, AlertCircle, Scan } from "lucide-react"
import { QRScanner, type QRScanResult } from "@/lib/qr-scanner"

interface QRScannerTabProps {
  isAdminMode?: boolean
}

export function QRScannerTab({ isAdminMode = false }: QRScannerTabProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [manualInput, setManualInput] = useState("")
  const [lastScan, setLastScan] = useState<QRScanResult | null>(null)
  const [error, setError] = useState("")
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const startCamera = async () => {
    try {
      setError("")
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        streamRef.current = stream
        setIsScanning(true)
      }
    } catch (err) {
      setError("No se pudo acceder a la cámara. Verifique los permisos.")
    }
  }

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    setIsScanning(false)
  }

  const handleManualScan = async () => {
    if (!manualInput.trim()) {
      setError("Ingrese un código para escanear")
      return
    }

    setError("")
    const result = await QRScanner.scanQR(manualInput, "user")

    if (result) {
      setLastScan(result)
      setManualInput("")
    } else {
      setError("Código QR inválido o formato incorrecto")
    }
  }

  const simulateQRScan = async (tableNumber: string) => {
    const qrData = `MESA_${tableNumber}`
    const result = await QRScanner.scanQR(qrData, "user")

    if (result) {
      setLastScan(result)
    }
  }

  return (
    <div className="space-y-6">
      {isAdminMode && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Hash className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{QRScanner.getTotalScans()}</p>
                  <p className="text-sm text-muted-foreground">Total Escaneos</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">{QRScanner.getUniqueTables()}</p>
                  <p className="text-sm text-muted-foreground">Mesas Registradas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Scan className="w-5 h-5 text-red-600" />
                <div>
                  <p className="text-2xl font-bold">{lastScan ? "Activo" : "Inactivo"}</p>
                  <p className="text-sm text-muted-foreground">Estado del Escáner</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Camera Scanner */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Camera className="w-5 h-5" />
              <span>Escáner de Cámara</span>
            </CardTitle>
            <CardDescription>Escanee códigos QR de las mesas electorales</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="aspect-video bg-muted rounded-lg flex items-center justify-center relative overflow-hidden">
              {isScanning ? (
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <QrCode className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Presione para activar la cámara</p>
                </div>
              )}
            </div>

            <div className="flex space-x-2">
              {!isScanning ? (
                <Button onClick={startCamera} className="flex-1 bg-blue-600 hover:bg-blue-700">
                  <Camera className="w-4 h-4 mr-2" />
                  Iniciar Escáner
                </Button>
              ) : (
                <Button onClick={stopCamera} variant="outline" className="flex-1 bg-transparent">
                  Detener Escáner
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Manual Input */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Hash className="w-5 h-5" />
              <span>Entrada Manual</span>
            </CardTitle>
            <CardDescription>Ingrese el número de mesa manualmente</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="manual-input">Número de Mesa</Label>
              <Input
                id="manual-input"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                placeholder="Ej: 001, 002, 003..."
                onKeyPress={(e) => e.key === "Enter" && handleManualScan()}
              />
            </div>

            <Button onClick={handleManualScan} className="w-full bg-red-600 hover:bg-red-700">
              <QrCode className="w-4 h-4 mr-2" />
              Registrar Mesa
            </Button>

            {isAdminMode && (
              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-2">Pruebas Rápidas:</p>
                <div className="grid grid-cols-3 gap-2">
                  {["001", "002", "003"].map((num) => (
                    <Button key={num} variant="outline" size="sm" onClick={() => simulateQRScan(num)}>
                      {num}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Error Display */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {lastScan && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span>Mesa Registrada</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-2xl font-bold">Mesa {lastScan.tableNumber}</p>
                <p className="text-sm text-muted-foreground">Registrada el {lastScan.timestamp.toLocaleString()}</p>
              </div>
              <Badge className="bg-green-600 text-white">✓ Registrado</Badge>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
