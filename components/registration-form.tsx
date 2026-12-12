"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CreditCard, CheckCircle } from "lucide-react"
import { initializeSquadWidget } from "@/lib/squad-payment"

interface RegistrationFormProps {
  schoolName: string
  program: {
    id: number
    school_name: string
    display_name: string
    registration_fee: number
    quiz_duration_minutes: number
    total_questions: number
    is_active: boolean
    registration_start_date: number
    registration_end_date: number
    quiz_start_date: number
    quiz_end_date: number
    description?: string
  }
}

export function RegistrationForm({ schoolName, program }: RegistrationFormProps) {
  const [formData, setFormData] = useState({
    fullName: "",
    matricNumber: "",
    level: "",
    email: "",
    phone: "",
    agreeToRules: false,
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState(false)
  const [squadLoaded, setSquadLoaded] = useState(false)

  // Load Squad script
  useEffect(() => {
    const script = document.createElement("script")
    script.src = "https://checkout.squadco.com/widget/squad.min.js"
    script.async = true
    script.onload = () => setSquadLoaded(true)
    document.head.appendChild(script)

    return () => {
      document.head.removeChild(script)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsSubmitting(true)

    try {
      // Validate form
      if (!formData.fullName || !formData.matricNumber || !formData.level || !formData.email) {
        throw new Error("Please fill in all required fields")
      }

      if (!formData.agreeToRules) {
        throw new Error("You must agree to the competition rules")
      }

      // Email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(formData.email)) {
        throw new Error("Please enter a valid email address")
      }

      if (!squadLoaded) {
        throw new Error("Payment system is loading. Please try again in a moment.")
      }

      // Submit registration
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          schoolName,
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Registration failed")
      }

      initializeSquadWidget({
        key: process.env.NEXT_PUBLIC_SQUAD_PUBLIC_KEY || "test_pk_sample-public-key-1",
        email: formData.email,
        amount: result.amount,
        currency_code: "NGN",
        transaction_ref: result.paymentReference,
        customer_name: formData.fullName,
        callback_url: `${process.env.NEXT_PUBLIC_BASE_URL}/quiz/${schoolName}/payment-success`,
        metadata: {
          participant_id: result.participantId,
          school_name: schoolName,
          registration_type: "scholarship_quiz",
        },
        onSuccess: (response) => {
          console.log("Payment successful:", response)
          setSuccess(true)
          // Redirect to success page
          window.location.href = `/quiz/${schoolName}/payment-success?ref=${result.paymentReference}`
        },
        onClose: () => {
          console.log("Payment widget closed")
          setIsSubmitting(false)
        },
        onLoad: () => {
          console.log("Payment widget loaded")
        },
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setIsSubmitting(false)
    }
  }

  if (success) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-16 w-16 text-success mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">Registration Successful!</h3>
        <p className="text-muted-foreground mb-4">
          Please check your email for your Participation ID and further instructions.
        </p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {!squadLoaded && (
        <Alert>
          <AlertDescription>Loading payment system...</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="fullName">Full Name *</Label>
          <Input
            id="fullName"
            type="text"
            placeholder="Enter your full name"
            value={formData.fullName}
            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
            required
          />
        </div>

        <div className="space-y-2">
  <Label htmlFor="matricNumber">
    {schoolName === "NSSMQ" ? "Admission Number*" : "Matric Number*"}
  </Label>
  <Input
    id="matricNumber"
    type="text"
    placeholder={
      schoolName === "NSSMQ"
        ? "Enter your admission number"
        : "Enter your matric number"
    }
    value={formData.matricNumber}
    onChange={(e) =>
      setFormData({ ...formData, matricNumber: e.target.value })
    }
    required
  />
</div>
      </div>

       <div className="space-y-2">
  <Label htmlFor="level">
    {schoolName === "NSSMQ" ? "Class *" : "Level *"}
  </Label>
  <Select
    value={formData.level}
    onValueChange={(value) => setFormData({ ...formData, level: value })}
  >
    <SelectTrigger>
      <SelectValue
        placeholder={
          schoolName === "NSSMQ"
            ? "Select your class"
            : "Select your level"
        }
      />
    </SelectTrigger>
    <SelectContent>
      {schoolName === "NSSMQ" ? (
        <>
          <SelectItem value="SS1">SS1</SelectItem>
          <SelectItem value="SS2">SS2</SelectItem>
          <SelectItem value="SS3">SS3</SelectItem>
        </>
      ) : (
        <>
          <SelectItem value="100">100 Level</SelectItem>
          <SelectItem value="200">200 Level</SelectItem>
          <SelectItem value="300">300 Level</SelectItem>
        </>
      )}
    </SelectContent>
  </Select>

        <div className="space-y-2">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="Enter your phone number"
            value={formData.phone}
            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="email">Email Address *</Label>
        <Input
          id="email"
          type="email"
          placeholder="Enter your email address"
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
          required
        />
        <p className="text-sm text-muted-foreground">
          Your Participation ID and quiz instructions will be sent to this email
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="agreeToRules"
            checked={formData.agreeToRules}
            onCheckedChange={(checked) => setFormData({ ...formData, agreeToRules: checked as boolean })}
          />
          <Label htmlFor="agreeToRules" className="text-sm">
            I agree to the{" "}
            <a
              href={`/quiz/${schoolName}/rules`}
              target="_blank"
              className="text-accent hover:underline"
              rel="noreferrer"
            >
              competition rules and terms
            </a>{" "}
            *
          </Label>
        </div>

        <div className="bg-muted/50 p-4 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">Registration Fee:</span>
            <span className="text-xl font-bold">₦{program.registration_fee.toLocaleString()}</span>
          </div>
          <p className="text-sm text-muted-foreground">Payment will be processed securely via Squad by GTCO</p>
        </div>
      </div>

      <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || !squadLoaded}>
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Processing Registration...
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-4 w-4" />
            Register & Pay ₦{program.registration_fee.toLocaleString()}
          </>
        )}
      </Button>

      <p className="text-xs text-muted-foreground text-center">
        By registering, you confirm that all information provided is accurate and you meet the eligibility requirements.
        Registration fees are non-refundable.
      </p>
    </form>
  )
}
