"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Edit, Plus, AlertCircle, CheckCircle, Save, RotateCcw } from "lucide-react"
import { GoogleServices, type GoogleSheetsData } from "@/lib/google-services"

interface ManualEntryForm {
  tableNumber: string
  libreVotes: number
  pdcVotes: number
  validVotes: number
  blankVotes: number
  nullVotes: number
  province: string
  locality: string
  precinct: string
  department: string
  municipality: string
}

const initialForm: ManualEntryForm = {
  tableNumber: "",
  libreVotes: 0,
  pdcVotes: 0,
  validVotes: 0,
  blankVotes: 0,
  nullVotes: 0,
  province: "",
  locality: "",
  precinct: "",
  department: "",
  municipality: "",
}

export function ManualDataEntry() {
  const [form, setForm] = useState<ManualEntryForm>(initialForm)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")
  const [existingTables, setExistingTables] = useState<string[]>([])

  const handleInputChange = (field: keyof ManualEntryForm, value: string | number) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setError("")
  }

  const validateForm = (): boolean => {
    if (!form.tableNumber.trim()) {
      setError("Número de mesa es requerido")
      return false
    }

    if (form.tableNumber.length < 3) {
      setError("Número de mesa debe tener al menos 3 dígitos")
      return false
    }

    if (form.libreVotes < 0 || form.pdcVotes < 0 || form.validVotes < 0 || form.blankVotes < 0 || form.nullVotes < 0) {
      setError("Los votos no pueden ser números negativos")
      return false
    }

    if (!form.province.trim() || !form.locality.trim() || !form.municipality.trim()) {
      setError("Provincia, localidad y municipio son requeridos")
      return false
    }

    // Check for duplicate table number
    const existingData = GoogleServices.getSheetsData()
    if (existingData.some((item) => item.tableNumber === form.tableNumber)) {
      setError(`La mesa ${form.tableNumber} ya existe en el sistema`)
      return false
    }

    return true
  }

  const calculateTotals = () => {
    const totalPartyVotes = form.libreVotes + form.pdcVotes
    const totalAllVotes = form.validVotes + form.blankVotes + form.nullVotes

    return {
      totalPartyVotes,
      totalAllVotes,
      isConsistent: totalPartyVotes <= form.validVotes,
    }
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsSubmitting(true)
    setError("")

    try {
      const newEntry: GoogleSheetsData = {
        ...form,
        tableNumber: form.tableNumber.padStart(3, "0"),
        uploadDate: new Date(),
      }

      const success = await GoogleServices.addToSheet(newEntry)

      if (success) {
        setSuccess(`Mesa ${form.tableNumber} registrada exitosamente`)
        setForm(initialForm)
        setIsDialogOpen(false)
      } else {
        setError("Error registrando la mesa. Intente nuevamente.")
      }
    } catch (err) {
      setError("Error conectando con el sistema. Verifique su conexión.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setForm(initialForm)
    setError("")
    setSuccess("")
  }

  const handleOverwrite = async () => {
    if (!confirm(`¿Está seguro de sobrescribir los datos de la mesa ${form.tableNumber}?`)) {
      return
    }

    setIsSubmitting(true)
    try {
      // In a real implementation, this would update the existing record
      const newEntry: GoogleSheetsData = {
        ...form,
        tableNumber: form.tableNumber.padStart(3, "0"),
        uploadDate: new Date(),
      }

      // Simulate overwrite operation
      await new Promise((resolve) => setTimeout(resolve, 1000))

      setSuccess(`Mesa ${form.tableNumber} actualizada exitosamente`)
      setForm(initialForm)
      setIsDialogOpen(false)
    } catch (err) {
      setError("Error actualizando la mesa")
    } finally {
      setIsSubmitting(false)
    }
  }

  const totals = calculateTotals()

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Edit className="w-5 h-5" />
            <span>Entrada Manual de Datos</span>
          </CardTitle>
          <CardDescription>Registre manualmente los resultados de las mesas electorales</CardDescription>
        </CardHeader>
        <CardContent>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="w-full sm:w-auto">
                <Plus className="w-4 h-4 mr-2" />
                Nueva Mesa Electoral
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Registrar Nueva Mesa</DialogTitle>
                <DialogDescription>Ingrese los datos de la mesa electoral manualmente</DialogDescription>
              </DialogHeader>

              <div className="space-y-6">
                {/* Table Number */}
                <div>
                  <Label htmlFor="table-number">Número de Mesa *</Label>
                  <Input
                    id="table-number"
                    value={form.tableNumber}
                    onChange={(e) => handleInputChange("tableNumber", e.target.value)}
                    placeholder="Ej: 001, 002, 123"
                    maxLength={5}
                  />
                  <p className="text-xs text-muted-foreground mt-1">Ingrese el número de mesa (mínimo 3 dígitos)</p>
                </div>

                <Separator />

                {/* Vote Counts */}
                <div>
                  <h4 className="font-semibold mb-3">Conteo de Votos por Partido</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="libre-votes">Votos Libre</Label>
                      <Input
                        id="libre-votes"
                        type="number"
                        min="0"
                        value={form.libreVotes}
                        onChange={(e) => handleInputChange("libreVotes", Number.parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="pdc-votes">Votos PDC</Label>
                      <Input
                        id="pdc-votes"
                        type="number"
                        min="0"
                        value={form.pdcVotes}
                        onChange={(e) => handleInputChange("pdcVotes", Number.parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                  <div className="mt-2 p-2 bg-muted rounded text-sm">
                    <p>
                      Total votos por partidos: <strong>{totals.totalPartyVotes}</strong>
                    </p>
                  </div>
                </div>

                <Separator />

                {/* Vote Categories */}
                <div>
                  <h4 className="font-semibold mb-3">Categorías de Votos</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="valid-votes">Votos Válidos</Label>
                      <Input
                        id="valid-votes"
                        type="number"
                        min="0"
                        value={form.validVotes}
                        onChange={(e) => handleInputChange("validVotes", Number.parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="blank-votes">Votos Blancos</Label>
                      <Input
                        id="blank-votes"
                        type="number"
                        min="0"
                        value={form.blankVotes}
                        onChange={(e) => handleInputChange("blankVotes", Number.parseInt(e.target.value) || 0)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="null-votes">Votos Nulos</Label>
                      <Input
                        id="null-votes"
                        type="number"
                        min="0"
                        value={form.nullVotes}
                        onChange={(e) => handleInputChange("nullVotes", Number.parseInt(e.target.value) || 0)}
                      />
                    </div>
                  </div>
                  <div className="mt-2 p-2 bg-muted rounded text-sm">
                    <p>
                      Total general: <strong>{totals.totalAllVotes}</strong>
                    </p>
                    {!totals.isConsistent && (
                      <p className="text-destructive text-xs mt-1">
                        ⚠️ Los votos por partidos ({totals.totalPartyVotes}) no pueden ser mayores que los votos válidos
                        ({form.validVotes})
                      </p>
                    )}
                  </div>
                </div>

                <Separator />

                {/* Location Information */}
                <div>
                  <h4 className="font-semibold mb-3">Información de Ubicación</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="province">Provincia *</Label>
                      <Input
                        id="province"
                        value={form.province}
                        onChange={(e) => handleInputChange("province", e.target.value)}
                        placeholder="Ej: Francisco Morazán"
                      />
                    </div>
                    <div>
                      <Label htmlFor="locality">Localidad *</Label>
                      <Input
                        id="locality"
                        value={form.locality}
                        onChange={(e) => handleInputChange("locality", e.target.value)}
                        placeholder="Ej: Tegucigalpa"
                      />
                    </div>
                    <div>
                      <Label htmlFor="municipality">Municipio *</Label>
                      <Input
                        id="municipality"
                        value={form.municipality}
                        onChange={(e) => handleInputChange("municipality", e.target.value)}
                        placeholder="Ej: Distrito Central"
                      />
                    </div>
                    <div>
                      <Label htmlFor="department">Departamento</Label>
                      <Input
                        id="department"
                        value={form.department}
                        onChange={(e) => handleInputChange("department", e.target.value)}
                        placeholder="Ej: Francisco Morazán"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <Label htmlFor="precinct">Recinto</Label>
                  <Input
                    id="precinct"
                    value={form.precinct}
                    onChange={(e) => handleInputChange("precinct", e.target.value)}
                    placeholder="Ej: Escuela Nacional"
                  />
                </div>

                {/* Error/Success Messages */}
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

                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <Button onClick={handleSubmit} disabled={isSubmitting || !totals.isConsistent} className="flex-1">
                    {isSubmitting ? (
                      <>
                        <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        Guardando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 mr-2" />
                        Guardar Mesa
                      </>
                    )}
                  </Button>

                  {error.includes("ya existe") && (
                    <Button onClick={handleOverwrite} disabled={isSubmitting} variant="outline">
                      Sobrescribir
                    </Button>
                  )}

                  <Button onClick={handleReset} variant="outline">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Limpiar
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground">
                  * Campos requeridos. Asegúrese de que los datos sean correctos antes de guardar.
                </p>
              </div>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Recent Entries */}
      <Card>
        <CardHeader>
          <CardTitle>Entradas Recientes</CardTitle>
          <CardDescription>Últimas mesas registradas manualmente en el sistema</CardDescription>
        </CardHeader>
        <CardContent>
          {GoogleServices.getSheetsData().length === 0 ? (
            <div className="text-center py-8">
              <Edit className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No hay registros manuales</p>
              <p className="text-sm text-muted-foreground mt-1">Use el botón "Nueva Mesa Electoral" para comenzar</p>
            </div>
          ) : (
            <div className="space-y-3">
              {GoogleServices.getSheetsData()
                .slice(0, 5)
                .map((entry) => {
                  const totalVotes = entry.libreVotes + entry.pdcVotes + entry.blankVotes + entry.nullVotes

                  return (
                    <div key={entry.tableNumber} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                          <Edit className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold">Mesa {entry.tableNumber}</p>
                          <p className="text-sm text-muted-foreground">
                            {entry.locality}, {entry.province}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary">{totalVotes} votos</Badge>
                        <p className="text-xs text-muted-foreground mt-1">{entry.uploadDate.toLocaleDateString()}</p>
                      </div>
                    </div>
                  )
                })}

              {GoogleServices.getSheetsData().length > 5 && (
                <div className="text-center pt-4">
                  <p className="text-sm text-muted-foreground">
                    Y {GoogleServices.getSheetsData().length - 5} mesas más...
                  </p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Instrucciones de Uso</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 text-sm">
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">1</span>
              </div>
              <p>Haga clic en "Nueva Mesa Electoral" para abrir el formulario de registro</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">2</span>
              </div>
              <p>Complete todos los campos requeridos, especialmente el número de mesa y ubicación</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">3</span>
              </div>
              <p>Verifique que los votos por partidos no excedan los votos válidos</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">4</span>
              </div>
              <p>El sistema previene registros duplicados por número de mesa</p>
            </div>
            <div className="flex items-start space-x-2">
              <div className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs font-bold text-primary">5</span>
              </div>
              <p>Los datos se sincronizan automáticamente con Google Sheets</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
