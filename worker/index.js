const JSON_HEADERS = { "content-type": "application/json; charset=utf-8" };

const LIMITS = {
  name: 120,
  email: 254,
  message: 5000,
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function escapeHtml(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

async function handleContact(request, env) {
  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ ok: false, error: "Invalid request body." }, 400);
  }

  const name = String(payload?.name ?? "").trim();
  const email = String(payload?.email ?? "").trim();
  const message = String(payload?.message ?? "").trim();
  const honeypot = String(payload?.company ?? "").trim();

  if (honeypot) {
    return json({ ok: true });
  }

  if (!name || !email || !message) {
    return json({ ok: false, error: "Name, email and message are required." }, 400);
  }

  if (!isValidEmail(email)) {
    return json({ ok: false, error: "Please provide a valid email address." }, 400);
  }

  if (
    name.length > LIMITS.name ||
    email.length > LIMITS.email ||
    message.length > LIMITS.message
  ) {
    return json({ ok: false, error: "One or more fields are too long." }, 400);
  }

  if (!env.RESEND_API_KEY) {
    console.error("RESEND_API_KEY is not configured.");
    return json({ ok: false, error: "Email service is not configured yet." }, 500);
  }

  const to = env.CONTACT_TO || "abhi@zenvx.in";
  const from = env.RESEND_FROM || "Portfolio <onboarding@resend.dev>";
  const subject = `Portfolio inquiry from ${name}`;
  const text = [`Name: ${name}`, `Email: ${email}`, "", message].join("\n");
  const html = `
    <h2>Portfolio inquiry</h2>
    <p><strong>Name:</strong> ${escapeHtml(name)}</p>
    <p><strong>Email:</strong> ${escapeHtml(email)}</p>
    <hr />
    <p>${escapeHtml(message).replace(/\n/g, "<br />")}</p>
  `;

  let resendResponse;
  try {
    resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject,
        text,
        html,
      }),
    });
  } catch (error) {
    console.error("Resend request failed:", error);
    return json({ ok: false, error: "Could not reach the email service." }, 502);
  }

  if (!resendResponse.ok) {
    const details = await resendResponse.text().catch(() => "");
    console.error("Resend error:", resendResponse.status, details);
    return json({ ok: false, error: "Could not send your message. Please try again." }, 502);
  }

  return json({ ok: true });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.hostname === "www.imabhi.wiki") {
      url.hostname = "imabhi.wiki";
      return Response.redirect(url.toString(), 301);
    }

    if (url.pathname === "/api/contact") {
      if (request.method !== "POST") {
        return new Response("Method Not Allowed", {
          status: 405,
          headers: { allow: "POST" },
        });
      }
      return handleContact(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
