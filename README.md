# Suralogic CRM

CRM multiempresa. Primera versión demostrable para Grupo Salas, con una segunda empresa de ejemplo para comprobar la navegación por contexto.

**Versión 0.4.0 — Demostración frontend. No usar con datos personales reales.**

## Ejecutar en Windows, Linux o macOS

Requisitos: Node.js 22.12 o superior (recomendado 22 LTS), npm y Git.

```sh
git clone https://github.com/Saul-Suralogic/Suralogic-CRM.git
cd Suralogic-CRM
npm ci
npm run dev
```

Abrir **http://localhost:5173** (usar el puerto mostrado por Vite si está ocupado).

```sh
npm run typecheck
npm test
npm run build
npm run preview
```

La compilación genera `dist/`. No se requiere servidor, base de datos, API key ni archivo .env para la demo.

## Qué incluye

- Mesa comercial con navegación horizontal, bandeja de seguimiento por prioridad, agenda del día con completado directo y progreso, siguiente contacto sugerido y contadores animados de cartera.
- Prospectos: alta, edición, búsqueda, filtros por etapa, asesor y desarrollo, paginación.
- Embudo Kanban con arrastre y edición de etapa mediante formulario (también sin ratón).
- Clientes derivados de oportunidades ganadas; cartera y métricas de asesores.
- Agenda semanal, nuevas actividades y finalización/reapertura.
- Inventario de ejemplo con fichas públicas y fotos de Privadas del Arenal y Punta del Cielo; filtro por desarrollo y cambio de disponibilidad.
- Reportes por canal, desarrollo y asesor, exportación CSV por empresa y periodo.
- Cambio de empresa, tema claro/oscuro y restauración de la demo.

La demo nueva contiene 40 prospectos y 20 lotes de ejemplo (12 de Privadas del Arenal y 8 de Punta del Cielo). Las características generales y fotografías de los desarrollos se basan en las [fichas públicas](https://inmobiliaria-salas.suralogic.com/) consultadas el 16/12/2026. El enganche de $25,000 MXN publicado para Arenal no es el precio total del lote. Los precios totales, superficies de lotes individuales y disponibilidad no han sido confirmados; son ejemplos. La versión migra los datos locales de v0.3 sin borrar cambios previos y añade las nuevas muestras.

Todos los valores operativos, nombres de contactos y lotes son ficticios; no representan al inventario ni a las ventas reales de Grupo Salas. La identidad gráfica es provisional.

## Arquitectura

- `src/data/model.ts`: tipos y entidades de dominio.
- `src/data/repository.ts`: generación, consulta y cambios de datos simulados.
- `src/components/`: componentes reutilizables.
- `src/pages/`: módulos de la aplicación.
- `src/App.tsx`: navegación, empresa activa y estado compartido.
- `src/styles.css`: sistema visual adaptable, temas y diseño responsivo.
- `tests/`: pruebas de aislamiento lógico, métricas y cambios de estado.

React + TypeScript, Vite, Lucide y Recharts; estilos CSS propios y tipografías Manrope e IBM Plex Sans alojadas localmente.

## Seguridad y próximos checkpoints

El selector de empresa no autentica al usuario. Ambos conjuntos de datos ficticios existen en el mismo frontend y las modificaciones se guardan en localStorage del navegador. El filtrado por tenant en frontend **no constituye aislamiento de seguridad**.

Siguientes pasos: refinar el diseño con Grupo Salas, confirmar flujo y permisos, API con autenticación y autorización por empresa, PostgreSQL con RLS y pruebas de acceso, integración con formularios e inventario, despliegue. Véase [arquitectura](docs/architecture.md).
