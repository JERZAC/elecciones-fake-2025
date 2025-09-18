export interface VoteData {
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

export interface OCRResult {
  id: string
  fileName: string
  uploadDate: Date
  extractedData: VoteData | null
  status: "processing" | "completed" | "error"
  error?: string
}

// Mock OCR service for demonstration
export class OCRService {
  private static results: Map<string, OCRResult> = new Map()

  static async processImage(file: File): Promise<OCRResult> {
    const id = `ocr_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const result: OCRResult = {
      id,
      fileName: file.name,
      uploadDate: new Date(),
      extractedData: null,
      status: "processing",
    }

    this.results.set(id, result)

    // Simulate OCR processing delay
    setTimeout(
      () => {
        try {
          // Mock extracted data - in real implementation, this would use actual OCR
          const mockData: VoteData = {
            tableNumber: Math.floor(Math.random() * 999 + 1)
              .toString()
              .padStart(3, "0"),
            libreVotes: Math.floor(Math.random() * 500 + 100),
            pdcVotes: Math.floor(Math.random() * 400 + 80),
            validVotes: Math.floor(Math.random() * 900 + 180),
            blankVotes: Math.floor(Math.random() * 50 + 5),
            nullVotes: Math.floor(Math.random() * 30 + 2),
            province: "Provincia Demo",
            locality: "Localidad Demo",
            precinct: "Recinto Demo",
            department: "Departamento Demo",
            municipality: "Municipio Demo",
          }

          result.extractedData = mockData
          result.status = "completed"
          this.results.set(id, result)
        } catch (error) {
          result.status = "error"
          result.error = "Error procesando la imagen"
          this.results.set(id, result)
        }
      },
      2000 + Math.random() * 3000,
    ) // 2-5 seconds delay

    return result
  }

  static getResult(id: string): OCRResult | null {
    return this.results.get(id) || null
  }

  static getAllResults(): OCRResult[] {
    return Array.from(this.results.values()).sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime())
  }

  static getCompletedResults(): OCRResult[] {
    return this.getAllResults().filter((result) => result.status === "completed" && result.extractedData)
  }
}
