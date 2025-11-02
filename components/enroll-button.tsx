"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { createBrowserClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"
import { CheckCircle, Loader2 } from "lucide-react"
import { analytics } from "@/lib/analytics"

interface EnrollButtonProps {
  programId: string
  userId: string
}

export function EnrollButton({ programId, userId }: EnrollButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [isEnrolled, setIsEnrolled] = useState(false)
  const router = useRouter()

  const handleEnroll = async () => {
    setIsLoading(true)
    const supabase = createBrowserClient()

    try {
      // Enroll in the program
      const { error: enrollError } = await supabase.from("program_enrollments").insert({
        program_id: programId,
        student_id: userId,
        progress_percentage: 0,
      })

      if (enrollError) throw enrollError

      await analytics.trackProgramEnroll(programId, {
        enrollment_date: new Date().toISOString(),
        user_id: userId,
      })

      setIsEnrolled(true)
      router.refresh()
    } catch (error) {
      console.error("Error enrolling in program:", error)
    } finally {
      setIsLoading(false)
    }
  }

  if (isEnrolled) {
    return (
      <Button className="w-full" disabled>
        <CheckCircle className="h-4 w-4 mr-2" />
        Enrolled!
      </Button>
    )
  }

  return (
    <Button className="w-full" onClick={handleEnroll} disabled={isLoading}>
      {isLoading ? (
        <>
          <Loader2 className="h-4 w-4 mr-2 animate-spin" />
          Enrolling...
        </>
      ) : (
        "Join Program"
      )}
    </Button>
  )
}
