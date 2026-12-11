/**
 * Sincroniza los proyectos (negocios + kit de marca) con Supabase.
 *
 * - La tabla es public.businesses (ver supabase/migrations/20261211_businesses.sql),
 *   protegida con RLS: cada usuario solo ve sus filas (auth.uid() = user_id).
 * - Se usa la sesión de Supabase Auth que el login guarda en el navegador
 *   (supabase.auth.setSession). Sin sesión, o si la tabla aún no existe, la app
 *   sigue funcionando solo con la copia local (IndexedDB) y lo indica.
 */
import { supabase } from "@/app/lib/supabase";
import type { Business } from "@/app/dashboard/brandKit";

export type CloudState = "off" | "syncing" | "ok" | "no-session" | "no-table" | "error";

type Row = { id: string; name: string; description: string | null; brand_kit: any; created_at: string; updated_at: string };

const toRow = (b: Business) => ({
    id: b.id,
    name: b.name,
    description: b.description || null,
    brand_kit: b.brandKit || null,
    created_at: new Date(b.createdAt || Date.now()).toISOString(),
    updated_at: new Date(b.updatedAt || Date.now()).toISOString(),
});

const fromRow = (r: Row): Business => ({
    id: r.id,
    name: r.name,
    description: r.description || undefined,
    brandKit: r.brand_kit || undefined,
    createdAt: Date.parse(r.created_at) || Date.now(),
    updatedAt: Date.parse(r.updated_at) || Date.now(),
});

function classify(error: any): CloudState {
    const msg = String(error?.message || "") + " " + String(error?.code || "");
    if (/42P01|PGRST205|does not exist|schema cache/i.test(msg)) return "no-table";
    if (/JWT|401|403|permission|row-level/i.test(msg)) return "no-session";
    return "error";
}

let expectedUserId: string | undefined;

/** Hay sesión de Supabase y es del mismo usuario que entró a ClickAds. */
export async function hasCloudSession(): Promise<boolean> {
    try {
        const { data } = await supabase.auth.getSession();
        if (!data.session) return false;
        return !expectedUserId || data.session.user.id === expectedUserId;
    } catch {
        return false;
    }
}

/**
 * Trae los proyectos de la nube y los mezcla con los locales (gana el más
 * reciente por updatedAt). Sube los que solo existen en local.
 */
export async function pullAndMerge(local: Business[], userId?: string): Promise<{ merged: Business[]; state: CloudState }> {
    expectedUserId = userId;
    if (!(await hasCloudSession())) return { merged: local, state: "no-session" };
    const { data, error } = await supabase.from("businesses").select("id,name,description,brand_kit,created_at,updated_at");
    if (error) return { merged: local, state: classify(error) };

    const remote = (data as Row[]).map(fromRow);
    const byId = new Map<string, Business>();
    for (const b of remote) byId.set(b.id, b);
    const toPush: Business[] = [];
    for (const b of local) {
        const r = byId.get(b.id);
        if (!r || (b.updatedAt || 0) > (r.updatedAt || 0)) {
            byId.set(b.id, b);
            toPush.push(b);
        }
    }
    const merged = Array.from(byId.values()).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
    if (toPush.length) {
        const { error: upErr } = await supabase.from("businesses").upsert(toPush.map(toRow));
        if (upErr) return { merged, state: classify(upErr) };
    }
    return { merged, state: "ok" };
}

export async function pushBusinesses(changed: Business[]): Promise<CloudState> {
    if (!changed.length) return "ok";
    if (!(await hasCloudSession())) return "no-session";
    const { error } = await supabase.from("businesses").upsert(changed.map(toRow));
    return error ? classify(error) : "ok";
}

export async function deleteBusinessRemote(id: string): Promise<CloudState> {
    if (!(await hasCloudSession())) return "no-session";
    const { error } = await supabase.from("businesses").delete().eq("id", id);
    return error ? classify(error) : "ok";
}
