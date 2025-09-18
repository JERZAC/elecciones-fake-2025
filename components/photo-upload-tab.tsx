"use client"

import type React from "react"

import { useState, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Progress } from "@/components/ui/progress"
import { Camera, Upload, FileImage, AlertCircle, Clock, ExternalLink, Cloud } from "lucide-react"
import { GoogleServices, type GoogleDriveFile } from "@/lib/google-services"

interface PhotoUploadTabProps {
  isAdminMode?: boolean
}

export function PhotoUploadTab({ isAdminMode = false }: PhotoUploadTabProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([])
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({})
  const [driveFiles, setDriveFiles] = useState<GoogleDriveFile[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState("")
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((files: FileList | null) => {
    if (!files) return

    const validFiles = Array.from(files).filter((file) => {
      const isImage = file.type.startsWith("image/")
      const isValidSize = file.size <= 10 * 1024 * 1024 // 10MB limit
      return isImage && isValidSize
    })

    if (validFiles.length !== files.length) {
      setError("Algunos archivos fueron rechazados. Solo se permiten imágenes menores a 10MB.")
    } else {
      setError("")
    }

    setSelectedFiles((prev) => [...prev, ...validFiles])
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      handleFileSelect(e.dataTransfer.files)
    },
    [handleFileSelect],
  )

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const removeFile = (index: number) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const processFiles = async () => {
    if (selectedFiles.length === 0) {
      setError("Seleccione al menos una imagen para subir")
      return
    }

    setIsProcessing(true)
    setError("")

    try {
      for (const file of selectedFiles) {
        const fileId = `${file.name}_${Date.now()}`

        setUploadProgress((prev) => ({ ...prev, [fileId]: 50 }))
        const driveFile = await GoogleServices.uploadToDrive(file)
        setDriveFiles((prev) => [driveFile, ...prev])
        setUploadProgress((prev) => ({ ...prev, [fileId]: 100 }))
      }

      // Clear selected files after processing
      setTimeout(() => {
        setSelectedFiles([])
        setUploadProgress({})
      }, 2000)
    } catch (err) {
      setError("Error subiendo las imágenes. Intente nuevamente.")
    } finally {
      setIsProcessing(false)
    }
  }

  const capturePhoto = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      })

      // Create video element for capture
      const video = document.createElement("video")
      video.srcObject = stream
      video.play()

      video.onloadedmetadata = () => {
        const canvas = document.createElement("canvas")
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight

        const ctx = canvas.getContext("2d")
        ctx?.drawImage(video, 0, 0)

        canvas.toBlob(
          (blob) => {
            if (blob) {
              const file = new File([blob], `acta_${Date.now()}.jpg`, { type: "image/jpeg" })
              setSelectedFiles((prev) => [...prev, file])
            }
          },
          "image/jpeg",
          0.8,
        )

        // Stop camera
        stream.getTracks().forEach((track) => track.stop())
      }
    } catch (err) {
      setError("No se pudo acceder a la cámara")
    }
  }

  return (
    <div className="space-y-6">
      {isAdminMode && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <FileImage className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-2xl font-bold">{driveFiles.length}</p>
                  <p className="text-sm text-muted-foreground">Fotos Subidas</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Cloud className="w-5 h-5 text-red-600" />
                <div>
                  <p className="text-2xl font-bold">Google Drive</p>
                  <p className="text-sm text-muted-foreground">Almacenamiento Activo</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Upload className="w-5 h-5" />
            <span>Subir Fotos de Actas</span>
          </CardTitle>
          <CardDescription>Sube fotos de actas electorales para almacenar en Google Drive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary/50 transition-colors cursor-pointer"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onClick={() => fileInputRef.current?.click()}
          >
            <FileImage className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-2">Arrastre fotos aquí o haga clic para seleccionar</p>
            <p className="text-xs text-muted-foreground">Formatos: JPG, PNG (máx. 10MB por archivo)</p>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFileSelect(e.target.files)}
          />

          <div className="flex space-x-2">
            <Button onClick={() => fileInputRef.current?.click()} variant="outline" className="flex-1">
              <Upload className="w-4 h-4 mr-2" />
              Seleccionar Fotos
            </Button>
            <Button onClick={capturePhoto} className="flex-1 bg-blue-600 hover:bg-blue-700">
              <Camera className="w-4 h-4 mr-2" />
              Tomar Foto
            </Button>
          </div>

          {isAdminMode && (
            <div className="border-t pt-4">
              <Button variant="outline" className="w-full bg-transparent" asChild>
                <a href={GoogleServices.getDriveUrl()} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Ver Fotos en Google Drive
                </a>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {selectedFiles.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Fotos Seleccionadas ({selectedFiles.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {selectedFiles.map((file, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileImage className="w-8 h-8 text-primary" />
                    <div>
                      <p className="font-medium">{file.name}</p>
                      <p className="text-sm text-muted-foreground">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" onClick={() => removeFile(index)}>
                    Remover
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-4 flex space-x-2">
              <Button onClick={processFiles} disabled={isProcessing} className="flex-1 bg-red-600 hover:bg-red-700">
                {isProcessing ? (
                  <>
                    <Clock className="w-4 h-4 mr-2 animate-spin" />
                    Subiendo...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Subir a Drive
                  </>
                )}
              </Button>
              <Button variant="outline" onClick={() => setSelectedFiles([])}>
                Limpiar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {Object.keys(uploadProgress).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Progreso de Subida</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(uploadProgress).map(([fileId, progress]) => (
                <div key={fileId} className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>{fileId.split("_")[0]}</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
    </div>
  )
}
