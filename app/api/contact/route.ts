import { NextResponse } from "next/server"

// Sends each enquiry to CONTACT_TO_EMAIL via Resend (https://resend.com).
// Required env vars: RESEND_API_KEY, CONTACT_TO_EMAIL
// Optional: CONTACT_FROM_EMAIL (must be on a domain verified in Resend)
export async function POST(request: Request) {
  const { name, email, message } = await request.json().catch(() => ({}))

  if (!name || !email || !message) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 })
  }

  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  const from = process.env.CONTACT_FROM_EMAIL || "Filografie web <onboarding@resend.dev>"

  if (!apiKey || !to) {
    console.error("[contact] RESEND_API_KEY or CONTACT_TO_EMAIL is not set")
    return NextResponse.json({ error: "Email not configured" }, { status: 500 })
  }

  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from,
      to: [to],
      reply_to: String(email),
      subject: `Nová poptávka z webu od ${String(name).slice(0, 80)}`,
      text: `Jméno: ${name}\nE-mail: ${email}\n\n${message}`,
    }),
  })

  if (!res.ok) {
    console.error("[contact] Resend error", res.status, await res.text().catch(() => ""))
    return NextResponse.json({ error: "Send failed" }, { status: 502 })
  }

  return NextResponse.json({ ok: true })
}
