import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold mb-4">Welcome to OpenBite</h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          The open-source AI nutrition app that helps you track your nutrition by analyzing food photos
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-12">
        <Card className="card-glass food-card">
          <CardHeader>
            <CardTitle>📸 AI Food Recognition</CardTitle>
            <CardDescription>
              Upload photos to identify foods using Google Gemini Vision
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="card-glass food-card">
          <CardHeader>
            <CardTitle>🥄 Smart Portions</CardTitle>
            <CardDescription>
              Estimate portions with visual presets (palm, cup, fist, thumb)
            </CardDescription>
          </CardHeader>
        </Card>

        <Card className="card-glass food-card">
          <CardHeader>
            <CardTitle>📊 Nutrition Analysis</CardTitle>
            <CardDescription>
              Get detailed macronutrient breakdowns using USDA data
            </CardDescription>
          </CardHeader>
        </Card>
      </div>

      <div className="text-center">
        <Link href="/upload">
          <Button size="lg" className="mr-4 button-gradient text-white">
            Start Tracking
          </Button>
        </Link>
        <Link href="/dashboard">
          <Button variant="outline" size="lg" className="food-card">
            View Dashboard
          </Button>
        </Link>
      </div>

      <div className="mt-16 p-6 bg-muted rounded-lg">
        <h2 className="text-2xl font-semibold mb-4">How It Works</h2>
        <div className="grid md:grid-cols-4 gap-4 text-center">
          <div>
            <div className="text-3xl mb-2">1️⃣</div>
            <h3 className="font-semibold">Upload Photo</h3>
            <p className="text-sm text-muted-foreground">Take or upload a photo of your meal</p>
          </div>
          <div>
            <div className="text-3xl mb-2">2️⃣</div>
            <h3 className="font-semibold">AI Identifies Foods</h3>
            <p className="text-sm text-muted-foreground">Our AI recognizes foods in your photo</p>
          </div>
          <div>
            <div className="text-3xl mb-2">3️⃣</div>
            <h3 className="font-semibold">Select Portions</h3>
            <p className="text-sm text-muted-foreground">Choose portion sizes with visual guides</p>
          </div>
          <div>
            <div className="text-3xl mb-2">4️⃣</div>
            <h3 className="font-semibold">Get Nutrition</h3>
            <p className="text-sm text-muted-foreground">See calories, macros, and smart tweaks</p>
          </div>
        </div>
      </div>

      <div className="mt-8 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <p className="text-amber-800 text-sm text-center">
          <strong>Disclaimer:</strong> Nutritional estimates are for informational purposes only and should not be considered medical advice.
        </p>
      </div>
    </div>
  )
}