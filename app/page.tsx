import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"

export default function HomePage() {
  return (
    <main className="container mx-auto p-6">
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-pretty">Smart Tourist Safety System</h1>
        <p className="text-muted-foreground">AI, Geo-fencing, and secure digital IDs to keep travelers safe.</p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Tourist App</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-muted-foreground">Register, share your location, and send panic alerts.</p>
            <Button asChild>
              <Link href="/tourist">Open</Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Admin Dashboard</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between">
            <p className="text-muted-foreground">Monitor tourists, view recent locations, and handle alerts.</p>
            <Button asChild variant="secondary">
              <Link href="/admin">Open</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </main>
  )
}
