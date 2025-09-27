"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"

type FormState = {
  fullName: string
  documentId: string
  phone: string
  email: string
  emergencyContactName: string
  emergencyContactPhone: string
  tripStart: string
  tripEnd: string
}

export function TouristRegistrationForm() {
  const [loading, setLoading] = useState(false)
  const [touristId, setTouristId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>({
    fullName: "",
    documentId: "",
    phone: "",
    email: "",
    emergencyContactName: "",
    emergencyContactPhone: "",
    tripStart: "",
    tripEnd: "",
  })
  const [error, setError] = useState<string | null>(null)

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }))
  }

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await fetch("/api/tourists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          tripStart: form.tripStart ? new Date(form.tripStart).toISOString() : null,
          tripEnd: form.tripEnd ? new Date(form.tripEnd).toISOString() : null,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data?.error || "Failed to register")
      setTouristId(data.id)
      try {
        localStorage.setItem("touristId", data.id)
      } catch {}
    } catch (err: any) {
      setError(err?.message || "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="bg-card text-card-foreground">
      <CardHeader>
        <CardTitle className="text-pretty">Digital Tourist ID Registration</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="fullName">Full Name</Label>
            <Input id="fullName" name="fullName" value={form.fullName} onChange={onChange} required />
          </div>
          <div>
            <Label htmlFor="documentId">Passport/Aadhaar</Label>
            <Input id="documentId" name="documentId" value={form.documentId} onChange={onChange} />
          </div>
          <div>
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" name="phone" value={form.phone} onChange={onChange} />
          </div>
          <div>
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" value={form.email} onChange={onChange} />
          </div>
          <div>
            <Label htmlFor="emergencyContactName">Emergency Contact Name</Label>
            <Input
              id="emergencyContactName"
              name="emergencyContactName"
              value={form.emergencyContactName}
              onChange={onChange}
            />
          </div>
          <div>
            <Label htmlFor="emergencyContactPhone">Emergency Contact Phone</Label>
            <Input
              id="emergencyContactPhone"
              name="emergencyContactPhone"
              value={form.emergencyContactPhone}
              onChange={onChange}
            />
          </div>
          <div>
            <Label htmlFor="tripStart">Trip Start</Label>
            <Input id="tripStart" name="tripStart" type="date" value={form.tripStart} onChange={onChange} />
          </div>
          <div>
            <Label htmlFor="tripEnd">Trip End</Label>
            <Input id="tripEnd" name="tripEnd" type="date" value={form.tripEnd} onChange={onChange} />
          </div>
          <div className="md:col-span-2 flex items-center gap-2">
            <Button type="submit" disabled={loading}>
              {loading ? "Registering..." : "Register"}
            </Button>
            {error ? <span className="text-destructive text-sm">{error}</span> : null}
            {touristId ? (
              <span className="text-sm">
                Your Tourist ID: <span className="font-mono">{touristId}</span>
              </span>
            ) : null}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
