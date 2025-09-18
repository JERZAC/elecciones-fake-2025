import { GoogleServices, type GoogleSheetsData } from "./google-services"

export interface VoteStats {
  totalVotes: number
  libreVotes: number
  pdcVotes: number
  validVotes: number
  blankVotes: number
  nullVotes: number
  librePercentage: number
  pdcPercentage: number
  validPercentage: number
  blankPercentage: number
  nullPercentage: number
}

export interface LocationStats {
  province: string
  locality: string
  department: string
  municipality: string
  tableCount: number
  stats: VoteStats
}

export class VoteAnalytics {
  static calculateStats(data: GoogleSheetsData[]): VoteStats {
    if (data.length === 0) {
      return {
        totalVotes: 0,
        libreVotes: 0,
        pdcVotes: 0,
        validVotes: 0,
        blankVotes: 0,
        nullVotes: 0,
        librePercentage: 0,
        pdcPercentage: 0,
        validPercentage: 0,
        blankPercentage: 0,
        nullPercentage: 0,
      }
    }

    const totals = data.reduce(
      (acc, item) => ({
        libre: acc.libre + item.libreVotes,
        pdc: acc.pdc + item.pdcVotes,
        valid: acc.valid + item.validVotes,
        blank: acc.blank + item.blankVotes,
        null: acc.null + item.nullVotes,
      }),
      { libre: 0, pdc: 0, valid: 0, blank: 0, null: 0 },
    )

    const totalVotes = totals.valid + totals.blank + totals.null

    return {
      totalVotes,
      libreVotes: totals.libre,
      pdcVotes: totals.pdc,
      validVotes: totals.valid,
      blankVotes: totals.blank,
      nullVotes: totals.null,
      librePercentage: totalVotes > 0 ? (totals.libre / totalVotes) * 100 : 0,
      pdcPercentage: totalVotes > 0 ? (totals.pdc / totalVotes) * 100 : 0,
      validPercentage: totalVotes > 0 ? (totals.valid / totalVotes) * 100 : 0,
      blankPercentage: totalVotes > 0 ? (totals.blank / totalVotes) * 100 : 0,
      nullPercentage: totalVotes > 0 ? (totals.null / totalVotes) * 100 : 0,
    }
  }

  static getLocationStats(data: GoogleSheetsData[]): LocationStats[] {
    const locationMap = new Map<string, GoogleSheetsData[]>()

    // Group by location
    data.forEach((item) => {
      const key = `${item.province}-${item.locality}-${item.department}-${item.municipality}`
      if (!locationMap.has(key)) {
        locationMap.set(key, [])
      }
      locationMap.get(key)!.push(item)
    })

    // Calculate stats for each location
    return Array.from(locationMap.entries()).map(([key, items]) => {
      const [province, locality, department, municipality] = key.split("-")
      return {
        province,
        locality,
        department,
        municipality,
        tableCount: items.length,
        stats: this.calculateStats(items),
      }
    })
  }

  static getChartData(stats: VoteStats) {
    return [
      {
        name: "Libre",
        value: stats.libreVotes,
        percentage: stats.librePercentage,
        color: "hsl(var(--chart-1))",
      },
      {
        name: "PDC",
        value: stats.pdcVotes,
        percentage: stats.pdcPercentage,
        color: "hsl(var(--chart-2))",
      },
      {
        name: "Válidos",
        value: stats.validVotes,
        percentage: stats.validPercentage,
        color: "hsl(var(--chart-3))",
      },
      {
        name: "Blancos",
        value: stats.blankVotes,
        percentage: stats.blankPercentage,
        color: "hsl(var(--chart-4))",
      },
      {
        name: "Nulos",
        value: stats.nullVotes,
        percentage: stats.nullPercentage,
        color: "hsl(var(--chart-5))",
      },
    ]
  }

  static getPartyChartData(stats: VoteStats) {
    return [
      {
        name: "Libre",
        value: stats.libreVotes,
        percentage: stats.librePercentage,
        color: "hsl(var(--chart-1))",
      },
      {
        name: "PDC",
        value: stats.pdcVotes,
        percentage: stats.pdcPercentage,
        color: "hsl(var(--chart-2))",
      },
    ]
  }

  static getOverallStats(): VoteStats {
    const data = GoogleServices.getSheetsData()
    return this.calculateStats(data)
  }
}
