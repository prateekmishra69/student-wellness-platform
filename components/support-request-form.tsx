"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { Loader2, CheckCircle } from "lucide-react"

interface SupportRequestFormProps {
  userId: string
}

export function SupportRequestForm({ userId }: SupportRequestFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [formData, setFormData] = useState({
    subject: "",
    message: "",
    category: "",
    priority: "medium",
  })
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    const supabase = createClient()

    try {
      const { error } = await supabase.from("support_requests").insert({
        student_id: userId,
        subject: formData.subject,
        message: formData.message,
        category: formData.category,
        priority: formData.priority,
        status: "open",
      })

      if (error) throw error

      // Log analytics
      await supabase.from("usage_analytics").insert({
        user_id: userId,
        action_type: "support_request",
        metadata: {
          category: formData.category,
          priority: formData.priority,
        },
      })

      setIsSubmitted(true)
      router.refresh()
    } catch (error) {
      console.error("Error submitting support request:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isSubmitted) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-12 w-12 mx-auto mb-4 text-green-600" />
        <h3 className="text-lg font-semibold mb-2">Request Submitted Successfully!</h3>
        <p className="text-muted-foreground mb-4">
          We've received your support request and will respond within 24 hours.
        </p>
        <Button
          onClick={() => {
            setIsSubmitted(false)
            setFormData({ subject: "", message: "", category: "", priority: "medium" })
          }}
        >
          Submit Another Request
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="category">Category *</Label>
          <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
            <SelectTrigger>
              <SelectValue placeholder="Select a category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="mental_health">Mental Health</SelectItem>
              <SelectItem value="physical_health">Physical Health</SelectItem>
              <SelectItem value="nutrition">Nutrition</SelectItem>
              <SelectItem value="general">General Support</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="priority">Priority</Label>
          <Select value={formData.priority} onValueChange={(value) => setFormData({ ...formData, priority: value })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="subject">Subject *</Label>
        <Input
          id="subject"
          placeholder="Brief description of your concern"
          value={formData.subject}
          onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">Message *</Label>
        <Textarea
          id="message"
          placeholder="Please provide details about your concern or question..."
          rows={6}
          value={formData.message}
          onChange={(e) => setFormData({ ...formData, message: e.target.value })}
          required
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isLoading || !formData.category || !formData.subject || !formData.message}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Submitting...
          </>
        ) : (
          "Submit Support Request"
        )}
      </Button>
    </form>
  )
}
