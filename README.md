# Sea & Sun — E-commerce de lujo

Tienda de joyería con doble universo visual (Sea & Sun / Black Pearl), checkout vía WhatsApp, panel de administración sin código, e importación de productos desde Excel.

## 1. Requisitos

- Node.js 18.17 o superior
- Una cuenta gratuita de [Supabase](https://supabase.com)

## 2. Instalar dependencias

```bash
npm install
```

## 3. Configurar Supabase

1. Crea un proyecto nuevo en [supabase.com](https://supabase.com/dashboard).
2. Ve a **Project Settings > API** y copia:
   - `Project URL`
   - `anon public` key
   - `service_role` key (¡nunca la expongas en el navegador!)
3. Copia `.env.example` a `.env.local` y pega esos valores:
   ```bash
   cp .env.example .env.local
   ```
4. En el panel de Supabase, ve a **SQL Editor > New query** y ejecuta, en este orden:
   - `supabase/sql/001_schema.sql`
   - `supabase/sql/002_storage.sql`
5. Crea tu primer usuario de staff:
   - Ve a **Authentication > Users > Add user** (email + contraseña).
   - Copia el UUID del usuario recién creado.
   - Abre `supabase/sql/003_add_first_staff_member.sql`, reemplaza el UUID y el email, y ejecútalo en el SQL Editor.
   - Repite este último paso para cada miembro adicional del equipo (puedes usar `role = 'manager'` o `'editor'` para ellos).

## 4. (Opcional) Poblar datos de ejemplo

```bash
npm run seed
```

Esto crea un par de banners y productos de muestra para que la tienda no se vea vacía la primera vez que la abras.

## 5. Generar la plantilla de Excel para productos

```bash
npm run template
```

Esto crea `sea-and-sun-product-template.xlsx` en la raíz del proyecto — pásaselo a quien vaya a cargar el catálogo. Las columnas ya coinciden exactamente con lo que el sistema de importación espera.

## 6. Ejecutar en local

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) para la tienda, y [http://localhost:3000/admin/login](http://localhost:3000/admin/login) para el panel de administración.

## 7. Verificar que compila antes de desplegar

```bash
npm run build
```

Si algo falla aquí, revisa el mensaje de error — usualmente es una variable de entorno faltante en `.env.local`.

## 8. Desplegar

La forma más simple es con [Vercel](https://vercel.com):

1. Sube este proyecto a un repositorio de GitHub.
2. En Vercel, "Add New Project" → importa el repo.
3. En la configuración del proyecto, agrega las mismas variables de `.env.local` como Environment Variables.
4. Despliega.

## Estructura del proyecto

- `app/(site)/` — páginas públicas de la tienda
- `app/admin/` — panel de administración (protegido)
- `app/api/admin/` — endpoints usados por el panel (creación de productos, importación de Excel, etc.)
- `components/` — componentes de React organizados por área
- `lib/supabase/` — clientes de Supabase (navegador, servidor, admin) y consultas
- `lib/excel/` — parsing e importación de hojas de Excel
- `supabase/sql/` — migraciones SQL, en el orden en que deben ejecutarse

## Notas importantes

- El número de WhatsApp de la tienda está definido en `lib/utils/whatsapp.ts`. Si cambia, edítalo ahí.
- Los pedidos no se procesan en línea — el botón "Order via WhatsApp" abre WhatsApp con el mensaje prellenado, tal como pide la especificación original.
- El sistema de favoritos ("wishlist") y "vistos recientemente" usan el almacenamiento local del navegador (no requieren cuenta de cliente).
- La reordenación por arrastre ("drag and drop") de banners y anuncios todavía no está implementada — hoy se reordenan editando el campo `sort_order` directamente en Supabase, o se pueden borrar y volver a crear en el orden deseado.
