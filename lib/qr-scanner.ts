export interface QRScanResult {
  id: string
  tableNumber: string
  timestamp: Date
  scannedBy: string
}

export interface TableRegistration {
  tableNumber: string
  scanCount: number
  lastScanned: Date
  registrations: QRScanResult[]
}

// Mock QR scanner functionality for demonstration
export class QRScanner {
  private static registrations: Map<string, TableRegistration> = new Map()

  static async scanQR(data: string, userId: string): Promise<QRScanResult | null> {
    try {
      // Parse QR data - expecting format like "MESA_001" or similar
      const tableNumber = this.extractTableNumber(data)
      if (!tableNumber) {
        throw new Error("Formato de QR inválido")
      }

      const scanResult: QRScanResult = {
        id: `scan_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        tableNumber,
        timestamp: new Date(),
        scannedBy: userId,
      }

      // Update registration count
      this.updateRegistration(scanResult)

      return scanResult
    } catch (error) {
      console.error("Error scanning QR:", error)
      return null
    }
  }

  private static extractTableNumber(qrData: string): string | null {
    // Extract table number from QR data
    const match = qrData.match(/MESA[_\s]*(\d+)/i) || qrData.match(/(\d+)/)
    return match ? match[1].padStart(3, "0") : null
  }

  private static updateRegistration(scanResult: QRScanResult): void {
    const existing = this.registrations.get(scanResult.tableNumber)

    if (existing) {
      existing.scanCount++
      existing.lastScanned = scanResult.timestamp
      existing.registrations.push(scanResult)
    } else {
      this.registrations.set(scanResult.tableNumber, {
        tableNumber: scanResult.tableNumber,
        scanCount: 1,
        lastScanned: scanResult.timestamp,
        registrations: [scanResult],
      })
    }
  }

  static getRegistrations(): TableRegistration[] {
    return Array.from(this.registrations.values()).sort((a, b) => b.lastScanned.getTime() - a.lastScanned.getTime())
  }

  static getRegistrationByTable(tableNumber: string): TableRegistration | null {
    return this.registrations.get(tableNumber) || null
  }

  static getTotalScans(): number {
    return Array.from(this.registrations.values()).reduce((total, reg) => total + reg.scanCount, 0)
  }

  static getUniqueTables(): number {
    return this.registrations.size
  }
}
