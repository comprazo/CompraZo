
// Configuración de Supabase para CompraZo

const SUPABASE_URL = "https://xvgaewvkutbietegnitq.supabase.co";

const SUPABASE_ANON_KEY = "sb_publishable_qee5RXBBgHRLti9rW7IO-Q_XCMceN_W";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_ANON_KEY
);
// Prueba de conexión con la base de datos
window.probarSupabase = async function () {
  const { data, error } = await window.supabaseClient
    .from("listings")
    .select("id")
    .limit(1);

  if (error) {
    console.error("Error de conexión:", error.message);
    return;
  }

  console.log("¡CompraZo conectado correctamente con Supabase!");
  console.log("Productos encontrados:", data.length);
};