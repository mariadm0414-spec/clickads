import { createClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
    return NextResponse.json({ message: "Signup API is reachable" });
}

export async function POST(req: Request) {
    try {
        const { email, password, full_name } = await req.json();
        const cleanEmail = email.trim().toLowerCase();

        const supabaseAdmin = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );

        // Registro solo para compradores: el correo debe estar en authorized_users
        // con status 'active'. Ahí lo ponen los webhooks de Whop y Hotmart al comprar
        // (o Maria a mano en Supabase). Las cuentas que ya existen en Supabase Auth
        // siguen entrando por /login sin cambios.
        // ilike ignora mayúsculas; escapamos _ y % para que no actúen como comodines.
        const likeEmail = cleanEmail.replace(/[\\%_]/g, (c: string) => "\\" + c);
        const { data: buyer } = await supabaseAdmin
            .from('authorized_users')
            .select('email, full_name, status')
            .ilike('email', likeEmail)
            .maybeSingle();

        if (!buyer || buyer.status !== 'active') {
            return NextResponse.json({
                error: "Este correo no tiene una compra de ClickAds. Usa el mismo correo con el que pagaste o compra tu acceso en clickads.tech."
            }, { status: 403 });
        }

        // 1. Crear el usuario en Supabase Auth (usando Admin para saltar confirmación)
        const { error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: cleanEmail,
            password: password,
            email_confirm: true,
            user_metadata: { full_name: full_name || buyer.full_name || "" }
        });

        if (authError) {
            // Si la cuenta ya existe NO cambiamos su contraseña desde aquí (eso dejaría
            // a cualquiera tomar una cuenta ajena sabiendo solo el correo).
            if (authError.message.includes("already registered") || authError.message.includes("already exists")) {
                return NextResponse.json({
                    error: "Ya tienes una cuenta con este correo. Inicia sesión o usa \"¿Olvidaste tu contraseña?\"."
                }, { status: 409 });
            }
            return NextResponse.json({ error: authError.message }, { status: 400 });
        }

        // 2. Guardar el nombre que escribió en su perfil de authorized_users.
        if (full_name) {
            await supabaseAdmin
                .from('authorized_users')
                .update({ full_name })
                .ilike('email', likeEmail);
        }

        return NextResponse.json({ message: "Registro completado con éxito" });

    } catch (error) {
        console.error("Critical Signup Error:", error);
        return NextResponse.json({ error: "Error interno al procesar el registro" }, { status: 500 });
    }
}
