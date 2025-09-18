"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { BarChart3, PieChart, Vote, Users } from "lucide-react"
import { VoteAnalytics, type VoteStats } from "@/lib/vote-analytics"
import { GoogleServices } from "@/lib/google-services"
import {
  PieChart as RechartsPieChart,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Pie,
} from "recharts"

export function VoteChartsTab() {
  const [overallStats, setOverallStats] = useState<VoteStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadData = () => {
      const stats = VoteAnalytics.getOverallStats()
      setOverallStats(stats)
      setIsLoading(false)
    }

    loadData()

    // Refresh data every 10 seconds
    const interval = setInterval(loadData, 10000)
    return () => clearInterval(interval)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!overallStats || overallStats.totalVotes === 0) {
    return (
      <div className="text-center py-12">
        <BarChart3 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">No hay datos disponibles</h3>
        <p className="text-muted-foreground">Los datos aparecerán cuando se procesen las actas electorales</p>
      </div>
    )
  }

  const partyData = [
    {
      name: "Libre",
      value: overallStats.libreVotes,
      percentage: overallStats.librePercentage,
      color: "#3b82f6", // Blue
    },
    {
      name: "PDC",
      value: overallStats.pdcVotes,
      percentage: overallStats.pdcPercentage,
      color: "#ef4444", // Red
    },
  ]

  const allVotesData = [
    {
      name: "Libre",
      value: overallStats.libreVotes,
      color: "#3b82f6",
    },
    {
      name: "PDC",
      value: overallStats.pdcVotes,
      color: "#ef4444",
    },
    {
      name: "Válidos",
      value: overallStats.validVotes,
      color: "#10b981",
    },
    {
      name: "Blancos",
      value: overallStats.blankVotes,
      color: "#6b7280",
    },
    {
      name: "Nulos",
      value: overallStats.nullVotes,
      color: "#f59e0b",
    },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <Vote className="w-6 h-6 text-blue-600 mx-auto mb-2" />
              <p className="text-3xl font-bold text-blue-600">{overallStats.libreVotes.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Votos Libre</p>
              <Badge className="mt-1 bg-blue-600 text-white">{overallStats.librePercentage.toFixed(1)}%</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <Vote className="w-6 h-6 text-red-600 mx-auto mb-2" />
              <p className="text-3xl font-bold text-red-600">{overallStats.pdcVotes.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Votos PDC</p>
              <Badge className="mt-1 bg-red-600 text-white">{overallStats.pdcPercentage.toFixed(1)}%</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <Users className="w-6 h-6 text-green-600 mx-auto mb-2" />
              <p className="text-3xl font-bold text-green-600">{overallStats.validVotes.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Votos Válidos</p>
              <Badge className="mt-1 bg-green-600 text-white">{overallStats.validPercentage.toFixed(1)}%</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="w-6 h-6 bg-gray-500 rounded-full mx-auto mb-2" />
              <p className="text-3xl font-bold text-gray-600">{overallStats.blankVotes.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Votos Blancos</p>
              <Badge className="mt-1 bg-gray-500 text-white">{overallStats.blankPercentage.toFixed(1)}%</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <div className="w-6 h-6 bg-yellow-500 rounded-full mx-auto mb-2" />
              <p className="text-3xl font-bold text-yellow-600">{overallStats.nullVotes.toLocaleString()}</p>
              <p className="text-sm text-muted-foreground">Votos Nulos</p>
              <Badge className="mt-1 bg-yellow-500 text-white">{overallStats.nullPercentage.toFixed(1)}%</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Party Comparison Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <PieChart className="w-5 h-5" />
              <span>Libre vs PDC</span>
            </CardTitle>
            <CardDescription>Comparación directa entre los dos partidos principales</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RechartsPieChart>
                  <Pie
                    data={partyData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {partyData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number, name: string) => [
                      `${value.toLocaleString()} votos (${partyData.find((d) => d.name === name)?.percentage.toFixed(1)}%)`,
                      name,
                    ]}
                  />
                  <Legend />
                </RechartsPieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* All Votes Bar Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="w-5 h-5" />
              <span>Todos los Votos</span>
            </CardTitle>
            <CardDescription>Distribución completa de todos los tipos de votos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={allVotesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value: number) => [`${value.toLocaleString()} votos`, "Cantidad"]} />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {allVotesData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-center">Resumen Electoral</CardTitle>
          <CardDescription className="text-center">Totales generales del conteo de votos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <div>
              <p className="text-4xl font-bold text-primary mb-2">{overallStats.totalVotes.toLocaleString()}</p>
              <p className="text-lg text-muted-foreground">Total de Votos Procesados</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
              <div className="space-y-2">
                <h4 className="font-semibold text-lg">Resultados por Partido</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                    <span className="font-medium text-blue-700">Partido Libre</span>
                    <div className="text-right">
                      <p className="font-bold text-blue-700">{overallStats.libreVotes.toLocaleString()}</p>
                      <p className="text-sm text-blue-600">{overallStats.librePercentage.toFixed(2)}%</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                    <span className="font-medium text-red-700">Partido PDC</span>
                    <div className="text-right">
                      <p className="font-bold text-red-700">{overallStats.pdcVotes.toLocaleString()}</p>
                      <p className="text-sm text-red-600">{overallStats.pdcPercentage.toFixed(2)}%</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="font-semibold text-lg">Tipos de Votos</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                    <span className="font-medium text-green-700">Votos Válidos</span>
                    <div className="text-right">
                      <p className="font-bold text-green-700">{overallStats.validVotes.toLocaleString()}</p>
                      <p className="text-sm text-green-600">{overallStats.validPercentage.toFixed(2)}%</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <span className="font-medium text-gray-700">Votos Blancos</span>
                    <div className="text-right">
                      <p className="font-bold text-gray-700">{overallStats.blankVotes.toLocaleString()}</p>
                      <p className="text-sm text-gray-600">{overallStats.blankPercentage.toFixed(2)}%</p>
                    </div>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-yellow-50 rounded">
                    <span className="font-medium text-yellow-700">Votos Nulos</span>
                    <div className="text-right">
                      <p className="font-bold text-yellow-700">{overallStats.nullVotes.toLocaleString()}</p>
                      <p className="text-sm text-yellow-600">{overallStats.nullPercentage.toFixed(2)}%</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t">
              <p className="text-sm text-muted-foreground">
                Datos procesados de {GoogleServices.getSheetsData().length} mesas electorales
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
