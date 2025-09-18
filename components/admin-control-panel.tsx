"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Settings, Database, Edit, Trash2, AlertCircle, CheckCircle, Eye, Download, RefreshCw } from "lucide-react"
import { GoogleServices, type GoogleSheetsData } from "@/lib/google-services"
import { QRScanner, type TableRegistration } from "@/lib/qr-scanner"
import { OCRService, type OCRResult } from "@/lib/ocr-service"
import { ManualDataEntry } from "@/components/manual-data-entry"

export function AdminControlPanel() {
  const [sheetsData, setSheetsData] = useState<GoogleSheetsData[]>([])
  const [qrRegistrations, setQrRegistrations] = useState<TableRegistration[]>([])
  const [ocrResults, setOcrResults] = useState<OCRResult[]>([])
  const [selectedTable, setSelectedTable] = useState<GoogleSheetsData | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editForm, setEditForm] = useState<Partial<GoogleSheetsData>>({})
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    setSheetsData(GoogleServices.getSheetsData())
    setQrRegistrations(QRScanner.getRegistrations())
    setOcrResults(OCRService.getAllResults())
  }

  const handleEditTable = (table: GoogleSheetsData) => {
    setSelectedTable(table)
    setEditForm(table)
    setIsEditDialogOpen(true)
    setError("")
    setSuccess("")
  }

  const handleSaveEdit = async () => {
    if (!selectedTable || !editForm.tableNumber) {
      setError("Número de mesa es requerido")
      return
    }

    try {
      // In a real implementation, this would update the Google Sheets
      // For now, we'll simulate the update
      const updatedData = sheetsData.map((item) =>
        item.tableNumber === selectedTable.tableNumber ? { ...item, ...editForm } : item,
      )

      // Simulate API call delay
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setSheetsData(updatedData)
      setSuccess("Mesa actualizada exitosamente")
      setIsEditDialogOpen(false)
      setSelectedTable(null)
      setEditForm({})
    } catch (err) {
      setError("Error actualizando la mesa")
    }
  }

  const handleDeleteTable = async (tableNumber: string) => {
    if (!confirm(`¿Está seguro de eliminar la mesa ${tableNumber}?`)) {
      return
    }

    try {
      // In a real implementation, this would delete from Google Sheets
      const updatedData = sheetsData.filter((item) => item.tableNumber !== tableNumber)
      setSheetsData(updatedData)
      setSuccess(`Mesa ${tableNumber} eliminada exitosamente`)
    } catch (err) {
      setError("Error eliminando la mesa")
    }
  }

  const exportData = () => {
    const csvContent = [
      "Mesa,Libre,PDC,Válidos,Blancos,Nulos,Provincia,Localidad,Municipio,Departamento,Fecha",
      ...sheetsData.map(
        (item) =>
          `${item.tableNumber},${item.libreVotes},${item.pdcVotes},${item.validVotes},${item.blankVotes},${item.nullVotes},${item.province},${item.locality},${item.municipality},${item.department},${item.uploadDate.toISOString()}`,
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `resultados_electorales_${new Date().toISOString().split("T")[0]}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Admin Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-primary" />
              <div>
                <p className="text-2xl font-bold">{sheetsData.length}</p>
                <p className="text-sm text-muted-foreground">Mesas Registradas</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Eye className="w-5 h-5 text-chart-3" />
              <div>
                <p className="text-2xl font-bold">{qrRegistrations.length}</p>
                <p className="text-sm text-muted-foreground">QR Escaneados</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-secondary" />
              <div>
                <p className="text-2xl font-bold">{ocrResults.filter((r) => r.status === "completed").length}</p>
                <p className="text-sm text-muted-foreground">OCR Completados</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-destructive" />
              <div>
                <p className="text-2xl font-bold">{ocrResults.filter((r) => r.status === "error").length}</p>
                <p className="text-sm text-muted-foreground">Errores OCR</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Buttons */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Acciones Administrativas</span>
          </CardTitle>
          <CardDescription>Herramientas de gestión y control del sistema</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            <Button onClick={loadData} variant="outline">
              <RefreshCw className="w-4 h-4 mr-2" />
              Actualizar Datos
            </Button>
            <Button onClick={exportData} variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Exportar CSV
            </Button>
            <Button variant="outline" asChild>
              <a href={GoogleServices.getSheetUrl()} target="_blank" rel="noopener noreferrer">
                <Database className="w-4 h-4 mr-2" />
                Ver Hoja de Cálculo
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Status Messages */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {success && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{success}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="tables" className="space-y-6">
        <TabsList>
          <TabsTrigger value="tables">Gestión de Mesas</TabsTrigger>
          <TabsTrigger value="manual">Entrada Manual</TabsTrigger>
          <TabsTrigger value="qr">Historial QR</TabsTrigger>
        </TabsList>

        <TabsContent value="tables" className="space-y-6">
          {/* Tables Management */}
          <Card>
            <CardHeader>
              <CardTitle>Control de Mesas Electorales</CardTitle>
              <CardDescription>Gestión y supervisión de todas las mesas registradas en el sistema</CardDescription>
            </CardHeader>
            <CardContent>
              {sheetsData.length === 0 ? (
                <div className="text-center py-8">
                  <Database className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No hay mesas registradas en el sistema</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {sheetsData.map((table) => {
                    const qrRegistration = qrRegistrations.find((r) => r.tableNumber === table.tableNumber)
                    const totalVotes = table.libreVotes + table.pdcVotes + table.blankVotes + table.nullVotes

                    return (
                      <div key={table.tableNumber} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                              <Database className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <h4 className="font-semibold">Mesa {table.tableNumber}</h4>
                              <p className="text-sm text-muted-foreground">
                                {table.locality}, {table.province}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {qrRegistration && (
                              <Badge variant="outline" className="text-chart-3 border-chart-3">
                                QR: {qrRegistration.scanCount}x
                              </Badge>
                            )}
                            <Badge variant="secondary">{totalVotes} votos</Badge>
                            <Button size="sm" variant="outline" onClick={() => handleEditTable(table)}>
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteTable(table.tableNumber)}
                              className="text-destructive hover:text-destructive"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Libre</p>
                            <p className="font-semibold text-primary">{table.libreVotes}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">PDC</p>
                            <p className="font-semibold text-secondary">{table.pdcVotes}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Válidos</p>
                            <p className="font-semibold text-chart-3">{table.validVotes}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Blancos</p>
                            <p className="font-semibold">{table.blankVotes}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Nulos</p>
                            <p className="font-semibold">{table.nullVotes}</p>
                          </div>
                        </div>

                        <Separator className="my-3" />

                        <div className="text-xs text-muted-foreground">
                          Registrado: {table.uploadDate.toLocaleString()}
                          {qrRegistration && (
                            <span className="ml-4">Último QR: {qrRegistration.lastScanned.toLocaleString()}</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="manual" className="space-y-6">
          <ManualDataEntry />
        </TabsContent>

        <TabsContent value="qr" className="space-y-6">
          {/* QR Scan History */}
          <Card>
            <CardHeader>
              <CardTitle>Historial de Escaneos QR</CardTitle>
              <CardDescription>Control de acceso y verificación de mesas</CardDescription>
            </CardHeader>
            <CardContent>
              {qrRegistrations.length === 0 ? (
                <div className="text-center py-8">
                  <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No hay registros de escaneos QR</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {qrRegistrations.map((registration) => (
                    <div
                      key={registration.tableNumber}
                      className="flex items-center justify-between p-3 border rounded-lg"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-chart-3/10 rounded-full flex items-center justify-center">
                          <Eye className="w-4 h-4 text-chart-3" />
                        </div>
                        <div>
                          <p className="font-medium">Mesa {registration.tableNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            Último escaneo: {registration.lastScanned.toLocaleString()}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">
                          {registration.scanCount} {registration.scanCount === 1 ? "escaneo" : "escaneos"}
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">
                          {registration.registrations.length} registros
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Editar Mesa {selectedTable?.tableNumber}</DialogTitle>
            <DialogDescription>Modifique los datos de la mesa electoral</DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="libre-votes">Votos Libre</Label>
                <Input
                  id="libre-votes"
                  type="number"
                  value={editForm.libreVotes || 0}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, libreVotes: Number.parseInt(e.target.value) || 0 }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="pdc-votes">Votos PDC</Label>
                <Input
                  id="pdc-votes"
                  type="number"
                  value={editForm.pdcVotes || 0}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, pdcVotes: Number.parseInt(e.target.value) || 0 }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="valid-votes">Válidos</Label>
                <Input
                  id="valid-votes"
                  type="number"
                  value={editForm.validVotes || 0}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, validVotes: Number.parseInt(e.target.value) || 0 }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="blank-votes">Blancos</Label>
                <Input
                  id="blank-votes"
                  type="number"
                  value={editForm.blankVotes || 0}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, blankVotes: Number.parseInt(e.target.value) || 0 }))
                  }
                />
              </div>
              <div>
                <Label htmlFor="null-votes">Nulos</Label>
                <Input
                  id="null-votes"
                  type="number"
                  value={editForm.nullVotes || 0}
                  onChange={(e) =>
                    setEditForm((prev) => ({ ...prev, nullVotes: Number.parseInt(e.target.value) || 0 }))
                  }
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="province">Provincia</Label>
                <Input
                  id="province"
                  value={editForm.province || ""}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, province: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="locality">Localidad</Label>
                <Input
                  id="locality"
                  value={editForm.locality || ""}
                  onChange={(e) => setEditForm((prev) => ({ ...prev, locality: e.target.value }))}
                />
              </div>
            </div>

            <div className="flex space-x-2">
              <Button onClick={handleSaveEdit} className="flex-1">
                <CheckCircle className="w-4 h-4 mr-2" />
                Guardar Cambios
              </Button>
              <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                Cancelar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
