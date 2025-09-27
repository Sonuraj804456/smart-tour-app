"use client"

import { useState } from "react"
import { TouristRegistrationForm } from "@/components/tourist-registration-form"
import { PanicButton } from "@/components/panic-button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function TouristPage() {
  const [message, setMessage] = useState<string>("")
  const [busy, setBusy] = useState(false)

  const shareCurrentLocation = async () => {
    setBusy(true)
    setMessage("")
    try {
      const touristId = typeof window !== "undefined" ? localStorage.getItem("touristId") : null
      if (!touristId) {
        setMessage("Please register first to obtain your Tourist ID.")
        setBusy(false)
        return
      }
      let lat: number | undefined
      let lng: number | undefined
      if (!navigator.geolocation) {
        setMessage("Geolocation not supported in this browser.")
        setBusy(false)
        return
      }
      await new Promise<void>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            lat = pos.coords.latitude
            lng = pos.coords.longitude
            resolve()
          },
          (err) => reject(err),
          { enableHighAccuracy: true, timeout: 6000 },
        )
      })
      const res = await fetch("/api/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ touristId, lat, lng }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to share location")
      setMessage(
        data?.geofenceAlerts > 0
          ? "Location shared. Warning: You are in a high-risk/restricted zone."
          : "Location shared successfully.",
      )
    } catch (e: any) {
      setMessage(e?.message || "Something went wrong")
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="container mx-auto p-6 space-y-6">
      <header>
        <h1 className="text-xl font-semibold text-pretty">Tourist Portal</h1>
      </header>

      <TouristRegistrationForm />

      <Card className="bg-card">
        <CardHeader>
          <CardTitle>Share Location</CardTitle>
        </CardHeader>
        <CardContent className="flex items-center gap-3">
          <Button onClick={shareCurrentLocation} disabled={busy}>
            {busy ? "Sharing..." : "Share Current Location"}
          </Button>
          <span className="text-sm">{message}</span>
        </CardContent>
      </Card>

      <PanicButton />
    </main>
  )
}
