# Arquitectura inicial y ruta hacia producción

## PC01 — base de demostración

El CRM es independiente del portal inmobiliario. El modelo genérico usa `tenantId` para representar empresas y separa prospectos, inventario de ejemplo, actividades y asesores de la interfaz. La empresa industrial ficticia permite probar el contexto multiempresa.

La interfaz no llama servicios externos ni permite acceder al inventario o a los formularios reales. La fuente de datos de demostración es reemplazable por un repositorio asíncrono basado en API; los datos locales no deben migrarse a producción.

## Decisiones provisionales

- Grupo Salas: marca tipográfica provisional, paleta verde y tonos neutros; ajustar tras recibir lineamientos o archivos oficiales.
- Clientes: oportunidades ganadas. En producción conviene separar clientes, contactos y oportunidades con relaciones explícitas.
- Catálogo inmobiliario: datos simulados, no vincula ni reserva lotes al cambiar una etapa comercial.
- Indicadores: cohortes por fecha de alta del prospecto y estado actual; cierre = ganados / (ganados + perdidos). Los valores no son ingresos contables.
- Las modificaciones son locales, no se sincronizan entre equipos ni usuarios.

## Evolución

1. Aprobación del diseño y validación funcional con usuarios.
2. API Node.js + TypeScript: autenticación, sesiones, validaciones y autorización por empresa y rol. La empresa activa deberá derivarse de membresías autorizadas en servidor.
3. PostgreSQL independiente en el servidor existente; modelo con llaves y restricciones por empresa, RLS, rol de aplicación sin bypass, migraciones idempotentes y pruebas de aislamiento.
4. Integración API a API para formularios de captación e inventario; asignación de prospectos, idempotencia, registro de eventos y auditoría.
5. Seguridad, respaldos, pruebas unitarias/e2e y despliegue con Docker/Easypanel y Cloudflare.

No agregar credenciales, archivos .env ni registros personales al repositorio público.

## PC02 — identidad visual y flujo de trabajo (v0.2.0)

- Navegación superior y composición editorial propia del CRM, sin barra lateral.
- Bandeja de seguimiento de toda la cartera, con pendientes de primer contacto, oportunidades en proceso y registros recientes. Los pendientes se ordenan por antigüedad.
- Agenda integrada con actividades pendientes del día y vencidas, completado directo y próximas citas.
- Resumen y visualizaciones del periodo seleccionado separados de las actividades de toda la empresa.
- Conserva las claves de almacenamiento de la demo; los cambios de la primera versión no se pierden al actualizar.
- Tipografía IBM Plex Sans y Serif incorporada mediante Fontsource, sin peticiones a CDN. Identidad provisional.

## PC03 — interfaz expresiva (v0.3.0)

- Tipografía Manrope para encabezados, IBM Plex Sans para datos operativos; ambas locales.
- Siguiente primer contacto sugerido: prospecto nuevo más antiguo, no una recomendación de IA.
- Progreso de agenda: completadas / todas las actividades con fecha hasta hoy, incluye pendientes vencidas.
- Animaciones de transición, contadores al modificar el periodo o datos, progreso visual y feedback de acciones. Se respeta la preferencia de movimiento reducido del sistema.
- Persistencia y modelo de datos de la demo sin cambios.
