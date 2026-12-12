"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CheckCircle, AlertCircle } from "lucide-react"

interface PrizeClaimFormProps {
  participantId: string
  prizeAmount: number
  rank: number
}

export function PrizeClaimForm({ participantId, prizeAmount, rank }: PrizeClaimFormProps) {
  const [formData, setFormData] = useState({
    account_name: "",
    account_number: "",
    bank_name: "",
    bank_code: "",
    additional_info: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError("")

    try {
      const response = await fetch("/api/prize/claim", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          participant_id: participantId,
          ...formData,
        }),
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || "Failed to submit bank details")
      }

      setIsSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isSubmitted) {
    return (
      <Card>
        <CardHeader className="text-center">
          <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
          <CardTitle className="text-green-600">Bank Details Submitted!</CardTitle>
          <CardDescription>
            Your bank details have been submitted successfully. Prize processing will begin shortly.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              You will receive an email confirmation once your prize has been processed and transferred. This typically
              takes 3-5 business days.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Claim Your Prize</CardTitle>
        <CardDescription>
          Please provide your bank details to receive your ₦{prizeAmount.toLocaleString()} prize
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="account_name">Account Name</Label>
            <Input
              id="account_name"
              value={formData.account_name}
              onChange={(e) => setFormData((prev) => ({ ...prev, account_name: e.target.value }))}
              placeholder="Full name as it appears on your bank account"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="account_number">Account Number</Label>
            <Input
              id="account_number"
              value={formData.account_number}
              onChange={(e) => setFormData((prev) => ({ ...prev, account_number: e.target.value }))}
              placeholder="10-digit account number"
              pattern="[0-9]{10}"
              maxLength={10}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bank_name">Bank Name</Label>
            <Select
              value={formData.bank_name}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, bank_name: value }))}
              required
            >
              <SelectTrigger>
                <SelectValue placeholder="Select your bank" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="access-bank">Access Bank</SelectItem>
                <SelectItem value="gtbank">GTBank</SelectItem>
                <SelectItem value="first-bank">First Bank</SelectItem>
                <SelectItem value="uba">UBA</SelectItem>
                <SelectItem value="zenith-bank">Zenith Bank</SelectItem>
                <SelectItem value="fidelity-bank">Fidelity Bank</SelectItem>
                <SelectItem value="union-bank">Union Bank</SelectItem>
                <SelectItem value="sterling-bank">Sterling Bank</SelectItem>
                <SelectItem value="stanbic-ibtc">Stanbic IBTC</SelectItem>
                <SelectItem value="fcmb">FCMB</SelectItem>
                <SelectItem value="ecobank">Ecobank</SelectItem>
                <SelectItem value="wema-bank">Wema Bank</SelectItem>
                <SelectItem value="polaris-bank">Polaris Bank</SelectItem>
                <SelectItem value="keystone-bank">Keystone Bank</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="bank_code">Bank Code (Optional)</Label>
            <Input
              id="bank_code"
              value={formData.bank_code}
              onChange={(e) => setFormData((prev) => ({ ...prev, bank_code: e.target.value }))}
              placeholder="3-digit bank code (if known)"
              maxLength={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="additional_info">Additional Information (Optional)</Label>
            <Textarea
              id="additional_info"
              value={formData.additional_info}
              onChange={(e) => setFormData((prev) => ({ ...prev, additional_info: e.target.value }))}
              placeholder="Any additional information or special instructions"
              rows={3}
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Bank Details"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
