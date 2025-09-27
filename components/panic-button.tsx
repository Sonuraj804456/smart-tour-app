"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export function PanicButton() {
  const [status, setStatus] = useState<string>("")
  const [busy, setBusy] = useState(false)

  const handlePanic = async () => {
    setBusy(true)
    setStatus("")
    try {
      const touristId = typeof window !== "undefined" ? localStorage.getItem("touristId") : null
      if (!touristId) {
        setStatus("Register first to get your Tourist ID.")
        setBusy(false)
        return
      }
      let lat: number | undefined
      let lng: number | undefined
      if (navigator.geolocation) {
        await new Promise<void>((resolve) => {
          navigator.geolocation.getCurrentPosition(
            (pos) => {
              lat = pos.coords.latitude
              lng = pos.coords.longitude
              resolve()
            },
            () => resolve(),
            { enableHighAccuracy: true, timeout: 4000 },
          )
        })
      }
      const res = await fetch("/api/panic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ touristId, lat, lng }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed")
      setStatus("Panic alert sent. Help is on the way.")
    } catch (e: any) {
      setStatus(e?.message || "Something went wrong")
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card className="bg-card text-card-foreground">
      <CardContent className="p-4 flex items-center gap-3">
        <Button variant="destructive" onClick={handlePanic} disabled={busy} className="text-base">
          {busy ? "Sending..." : "PANIC"}
        </Button>
        <span className="text-sm">{status}</span>
      </CardContent>
    </Card>
  )
}
