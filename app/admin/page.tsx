"use client"

import useSWR from "swr"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Separator } from "@/components/ui/separator"

const fetcher = (url: string) => fetch(url).then((r) => r.json())

type Overview = {
  counts: { tourists: number; openAlerts: number }
  latestLocations: { tourist_id: string; full_name: string; lat: number; lng: number; created_at: string }[]
  recentAlerts: { id: number; tourist_id: string | null; type: string; message: string | null; created_at: string }[]
}

export default function AdminPage() {
  const { data, error, isLoading } = useSWR<Overview>("/api/admin/overview", fetcher, { refreshInterval: 10000 })

  return (
    <main className="container mx-auto p-6 space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-pretty">Admin Dashboard</h1>
        <p className="text-muted-foreground">Live overview of tourists and alerts.</p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Total Tourists</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {isLoading ? "…" : error ? "—" : (data?.counts.tourists ?? 0)}
          </CardContent>
        </Card>
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Open Alerts</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-semibold">
            {isLoading ? "…" : error ? "—" : (data?.counts.openAlerts ?? 0)}
          </CardContent>
        </Card>
      </section>

      <Separator />

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Latest Locations</CardTitle>
          </CardHeader>
          <CardContent className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Tourist</TableHead>
                  <TableHead>Lat</TableHead>
                  <TableHead>Lng</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading || !data
                  ? null
                  : data.latestLocations.map((l) => (
                      <TableRow key={`${l.tourist_id}-${l.created_at}`}>
                        <TableCell>{l.full_name}</TableCell>
                        <TableCell>{l.lat.toFixed(5)}</TableCell>
                        <TableCell>{l.lng.toFixed(5)}</TableCell>
                        <TableCell>{new Date(l.created_at).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Recent Alerts</CardTitle>
          </CardHeader>
          <CardContent className="overflow-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Tourist ID</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Time</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading || !data
                  ? null
                  : data.recentAlerts.map((a) => (
                      <TableRow key={a.id}>
                        <TableCell>{a.type}</TableCell>
                        <TableCell className="font-mono text-xs">{a.tourist_id ?? "—"}</TableCell>
                        <TableCell>{a.message ?? "—"}</TableCell>
                        <TableCell>{new Date(a.created_at).toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
