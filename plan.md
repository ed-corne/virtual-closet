# Plan: Fase 3, Calendario y respaldo

Status: implemented, pending the check on the Android phone.

Terminada cuando un respaldo ZIP se restaura completo en una instalación limpia.

## 0. Cierre de fases 1 y 2
- `CLAUDE.md:43`: marcar ambas como probadas en el teléfono. `plan.md:1-50`: reemplazar con este plan.

## 1. Datos del calendario
- `src/database/migrations.ts:57`: tercera migración, tabla `calendar`, con un solo outfit activo por fecha.
- Nuevos: `src/repositories/calendarRepository.ts`, `src/services/calendarService.ts` y su prueba (asignar, cambiar, quitar, veces usada, último uso).
- `src/repositories/outfitRepository.ts:63-66`: poder leer un outfit borrado, para el historial.
- `src/context/ServicesContext.tsx:12-34`: agregar `calendarService`.

## 2. Pantalla Calendario (según el mockup 6)
- Nuevos: `src/utils/monthGrid.ts` y su prueba, `src/components/MonthCalendar.tsx`, `src/screens/CalendarScreen.tsx` (mes con miniaturas y tarjeta del día).
- `src/app/(tabs)/calendar.tsx:1-5`: usar `CalendarScreen`; borrar `ComingSoonScreen`, que queda sin uso.
- Nuevos: `src/app/day/[date].tsx` y `src/screens/DayOutfitScreen.tsx`: elegir o quitar el outfit, reutilizando `OutfitCard` y los filtros de ocasión.
- `src/screens/GarmentDetailScreen.tsx:61-64`: "Veces usada" y "Último uso".

## 3. Respaldo ZIP
- Instalar `fflate`, `expo-sharing` y `expo-document-picker` (compatibles con Expo Go).
- Nuevos: `src/repositories/backupRepository.ts`, `src/services/backupService.ts` y su prueba de ida y vuelta.
- El ZIP lleva todas las filas (también las borradas), las fotos y la versión del esquema.
- Importar valida el archivo antes de tocar nada y luego reemplaza todos los datos, con confirmación.
- Nuevos: `src/app/backup.tsx` y `src/screens/BackupScreen.tsx` (Exportar e Importar).
- `src/screens/ClosetScreen.tsx:43-49`: botón para abrir Respaldo. `src/components/IconButton.tsx:7-15`: su icono y flechas de mes.

## 4. Cierre
- Lint, typecheck y pruebas; commit y push por sección.
- Prueba en el teléfono: exportar, borrar los datos de la app, importar y comparar.

## Supuestos (comenta lo que quieras cambiar)
- Se cambia de mes con flechas (el mockup no las muestra).
- "Usada" cuenta solo días anteriores a hoy. Se puede asignar outfit a días pasados.
- Al borrar un outfit, el historial pasado se conserva y los días de hoy en adelante quedan libres.
- Editar un outfit también cambia lo que muestran sus días pasados.
- Respaldo se abre desde Clóset, porque no hay mockup para él.
