// Correo de bienvenida para quien compra ClickAds (se envía desde /api/whop-webhook).
// Usa la API de Resend (https://resend.com). Variables de entorno en Vercel:
// - RESEND_API_KEY: API key de Resend (re_...). Sin ella no se envía nada.
// - RESEND_FROM (opcional): remitente, ej. "ClickAds <hola@clickads.tech>".
//   El dominio debe estar verificado en Resend.

const APP_URL = "https://clickads.tech";

function escapeHtml(s: string) {
    return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
}

export async function sendWelcomeEmail(email: string, name?: string): Promise<boolean> {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
        console.log("Welcome email skipped: RESEND_API_KEY not set");
        return false;
    }
    const from = process.env.RESEND_FROM || "ClickAds <hola@clickads.tech>";
    const signupUrl = `${APP_URL}/signup?email=${encodeURIComponent(email)}`;
    const loginUrl = `${APP_URL}/login`;
    const hello = name ? `¡Hola, ${escapeHtml(name.split(" ")[0])}!` : "¡Hola!";

    const html = `
<div style="background:#0C0D11;padding:32px 16px;font-family:Inter,Arial,sans-serif;color:#E9E9F0">
  <div style="max-width:520px;margin:0 auto;background:#101216;border:1px solid #23252E;border-radius:16px;padding:32px">
    <h1 style="font-size:24px;margin:0 0 16px;color:#fff">${hello} Bienvenido a ClickAds 🎉</h1>
    <p style="font-size:15px;line-height:1.6;margin:0 0 16px">Tu compra quedó confirmada. Ya tienes acceso de por vida a ClickAds.</p>
    <p style="font-size:15px;line-height:1.6;margin:0 0 24px">Crea tu cuenta con <b>este mismo correo</b> (${escapeHtml(email)}) para empezar:</p>
    <a href="${signupUrl}" style="display:inline-block;background:#6E38F7;color:#fff;text-decoration:none;font-weight:700;padding:14px 28px;border-radius:12px">Crear mi cuenta</a>
    <p style="font-size:13px;line-height:1.6;margin:24px 0 0;color:#A6A8B6">¿Ya tienes cuenta? Entra en <a href="${loginUrl}" style="color:#A084FF">${loginUrl}</a></p>
  </div>
</div>`;
    const text = `${name ? `Hola, ${name.split(" ")[0]}!` : "Hola!"} Bienvenido a ClickAds.\n\nTu compra quedó confirmada. Crea tu cuenta con este mismo correo (${email}) aquí:\n${signupUrl}\n\n¿Ya tienes cuenta? Entra en ${loginUrl}`;

    try {
        const res = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({ from, to: [email], subject: "Tu acceso a ClickAds 🚀", html, text }),
        });
        if (!res.ok) {
            console.error("Resend error:", res.status, await res.text());
            return false;
        }
        return true;
    } catch (e) {
        console.error("Resend fetch failed:", e);
        return false;
    }
}
