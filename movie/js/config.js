/* Configuración pública (clave publishable: segura para el navegador) */
window.MUNDIAL_SUPABASE_URL = "https://szgzwzmkopjabvymhzvo.supabase.co";
window.MUNDIAL_SUPABASE_KEY = "sb_publishable_b5t-JC9CExagX2GBAj4oqQ_GE6LaYKh";

/* Acceso al panel de administración.
   El prefijo va al principio del usuario y de la contraseña.
   El código es la "confirmación" que se recibe por Gmail o GitHub.
   Para OAuth real hace falta un backend con Client ID/Secret (ver EDITAR.md). */
window.MUNDIAL_ADMIN_AUTH = {
  prefix: "AL-",
  user: "admin",
  pass: "mundial2026",
  code: "AL-2026"
};
