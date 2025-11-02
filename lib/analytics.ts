import { createBrowserClient } from "@/lib/supabase/client"

export interface AnalyticsEvent {
  action: string
  resource_id?: string
  program_id?: string
  metadata?: Record<string, any>
}

export async function trackEvent(event: AnalyticsEvent) {
  const supabase = createBrowserClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return

  try {
    await supabase.from("usage_analytics").insert({
      user_id: user.id,
      action: event.action,
      resource_id: event.resource_id || null,
      program_id: event.program_id || null,
      metadata: event.metadata || {},
    })
  } catch (error) {
    console.error("Failed to track analytics event:", error)
  }
}

// Convenience functions for common events
export const analytics = {
  trackResourceView: (resourceId: string, metadata?: Record<string, any>) =>
    trackEvent({ action: "resource_view", resource_id: resourceId, metadata }),

  trackProgramEnroll: (programId: string, metadata?: Record<string, any>) =>
    trackEvent({ action: "program_enroll", program_id: programId, metadata }),

  trackProgramComplete: (programId: string, metadata?: Record<string, any>) =>
    trackEvent({ action: "program_complete", program_id: programId, metadata }),

  trackSupportRequest: (metadata?: Record<string, any>) => trackEvent({ action: "support_request", metadata }),

  trackLogin: (metadata?: Record<string, any>) => trackEvent({ action: "user_login", metadata }),

  trackSignup: (metadata?: Record<string, any>) => trackEvent({ action: "user_signup", metadata }),
}
