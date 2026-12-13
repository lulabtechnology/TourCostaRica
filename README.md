# Costa Rica Travel and Living

Landing page de viajes y servicios concierge en Costa Rica, construida con Next.js, React y TypeScript.

## Rutas

- `/en` landing principal
- `/en/destinations/[slug]` detalle de cada destino
- `/es` y `/es/destinations/[slug]` versión completa en español; el selector de idioma conserva el destino actual

- `/es/blog` y `/en/blog` con guías de destino y publicaciones
- `/{idioma}/blog/{slug}` para cada artículo y `/{idioma}/blog/feed.xml` para RSS
- `/admin` para la edición del blog

## Desarrollo local

```bash
npm install
npm run dev
```

Abre `http://localhost:3000/en`.

## Deploy en Vercel

1. Sube el contenido de esta carpeta a un repositorio de GitHub.
2. En Vercel, crea un proyecto y conecta el repositorio.
3. Vercel detectará Next.js automáticamente.
4. El proyecto usa `npm install` y `npm run build`.

## Configurar el blog

Cada artículo aparece solo en el idioma que elijas. Para añadir la otra
versión, publica el original y crea una segunda entrada. En **Idioma del
artículo** elige el otro idioma y en **Traducción de** selecciona el original.
Traduce el título, el resumen, el texto y las descripciones de las fotos.
Usa los enlaces internos del idioma elegido. Al publicar la segunda entrada,
el selector de idioma conectará las dos versiones.

En Vercel conecta un almacén Blob **privado** al proyecto. El SDK usa `BLOB_STORE_ID`
y la identidad OIDC de Vercel. Guarda `BLOG_ADMIN_HASH` como secreto de producción.
El acceso corresponde al correo de contacto del sitio, sin distinguir mayúsculas.
Durante la rotación genera un verificador nuevo mediante scrypt con una sal aleatoria
de 16 bytes en hexadecimal como texto, N=32768, r=8, p=3 y salida de 64 bytes en
hexadecimal. El formato es `s1:<sal>:<resultado>`. Vuelve a desplegar para aplicar
la rotación e invalidar las sesiones anteriores. No guardes credenciales en Git.

Para pruebas sin servicios externos usa `BLOG_LOCAL=1` y un verificador de prueba
en `.env.local`. El servidor guarda los datos en `.blog-data` en ese modo. La
opción local está desactivada en Vercel. Nunca mezcles datos de prueba y de producción.
`npm test` comprueba las rutas, los datos estructurados y las traducciones.
Para probar el ciclo editorial usa una instancia local de prueba en el puerto 3978 y
ejecuta `node --test tests/editor-integration.mjs` con `BLOG_TEST_PASSWORD` definido
solo para esa prueba. El test genera entradas locales.

El índice `journal/catalog-v1.json` contiene referencias separadas a la última
edición y a la versión publicada. El servidor comprueba el ETag antes de modificar
el índice. Las versiones y fotos se conservan en el almacén. Archivar retira la
publicación y permite restaurarla a borradores. Las sesiones caducan en ocho
horas. La copia del repositorio no incluye los datos de Blob ni los secretos.

## Contacto

El número de WhatsApp se configura en `lib/content.ts` mediante `WHATSAPP_NUMBER`.
