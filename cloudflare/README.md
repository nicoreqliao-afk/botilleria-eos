# Botillería EOS en Cloudflare Workers

La aplicación conserva el catálogo y el panel admin. Vinext compila las rutas de
Next.js para Workers, Prisma usa D1 y las imágenes nuevas se guardan en KV. Las
fotos incluidas en `public/uploads` siguen sirviéndose como assets.

## Preparación

1. `npm install` (el postinstall genera el cliente Prisma para workerd).
2. `npx wrangler login`.
3. Crear o reutilizar una base D1 y un namespace KV en la cuenta propietaria.
4. Sustituir los identificadores locales de `wrangler.jsonc` por los reales.
5. Importar `cloudflare/catalog.sql` en la base D1 nueva. La exportación contiene
   los 70 productos del SQLite versionado y usa `INSERT OR IGNORE`; no borra filas.
6. Configurar `ADMIN_PASSWORD` y `SESSION_SECRET` como secretos del Worker. El
   secreto de sesión debe ser aleatorio y tener al menos 32 caracteres. No usar
   las contraseñas de ejemplo del README original.

## Compilación y despliegue

```powershell
npm run build:vinext
npx wrangler deploy --config dist/server/wrangler.json
```

La configuración generada hereda D1, KV y los assets desde `wrangler.jsonc`.
Nunca publicar con los identificadores locales compuestos por ceros.

## Validación local

```powershell
node scripts/export-d1.mjs
npx wrangler d1 execute DB --local --file cloudflare/catalog.sql
npm run dev:vinext
```

Para probar la compilación con `wrangler dev --config dist/server/wrangler.json`,
importar el catálogo usando ese mismo `--config`, ya que Wrangler distingue los
directorios de persistencia según la ubicación de la configuración.

Los comandos originales de Next/SQLite pertenecen al despliegue Node anterior;
para Cloudflare se usan los comandos vinext y la importación D1 de este archivo.

## Datos y secretos

- La base SQLite original no se modifica al exportar.
- No subir `.dev.vars`, archivos de sesión ni tokens al repositorio.
- Un sitio nuevo requiere una contraseña de administración propia antes de
  habilitar la edición del catálogo.
