// Mock Google Services integration
export interface GoogleDriveFile {
  id: string
  name: string
  webViewLink: string
  uploadDate: Date
}

export interface GoogleSheetsData {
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
  uploadDate: Date
}

export class GoogleServices {
  private static driveFiles: GoogleDriveFile[] = []
  private static sheetsData: GoogleSheetsData[] = []

  // Mock Google Drive upload
  static async uploadToDrive(file: File): Promise<GoogleDriveFile> {
    // Simulate upload delay
    await new Promise((resolve) => setTimeout(resolve, 1000 + Math.random() * 2000))

    const driveFile: GoogleDriveFile = {
      id: `drive_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: file.name,
      webViewLink: `https://drive.google.com/file/d/mock_${Date.now()}/view`,
      uploadDate: new Date(),
    }

    this.driveFiles.push(driveFile)
    return driveFile
  }

  // Mock Google Sheets integration
  static async addToSheet(data: GoogleSheetsData): Promise<boolean> {
    try {
      // Check for duplicates
      const existing = this.sheetsData.find((item) => item.tableNumber === data.tableNumber)
      if (existing) {
        throw new Error(`Mesa ${data.tableNumber} ya existe en la hoja de cálculo`)
      }

      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 500 + Math.random() * 1000))

      this.sheetsData.push(data)
      return true
    } catch (error) {
      console.error("Error adding to sheet:", error)
      return false
    }
  }

  static getSheetsData(): GoogleSheetsData[] {
    return [...this.sheetsData].sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime())
  }

  static getDriveFiles(): GoogleDriveFile[] {
    return [...this.driveFiles].sort((a, b) => b.uploadDate.getTime() - a.uploadDate.getTime())
  }

  static getSheetUrl(): string {
    return "https://docs.google.com/spreadsheets/d/10gjOq-eCLF9TkYv_biUYfElk-AyqseIOcHCkWM7Lk5o/edit?usp=sharing"
  }

  static getDriveUrl(): string {
    return "https://drive.google.com/drive/folders/12_sFA8VOCUBxE9GOixvMHa3LYhrsLSSj?usp=sharing"
  }
}
