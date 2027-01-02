# Plan: Prueba técnica, quitar el fondo

Status: in progress.

Terminada cuando al menos 8 de 10 recortes sirven sin retoque y se decidió si la mejora con IA se queda.

## 0. Cierre de la fase 3
- `CLAUDE.md:43`: fase 3 probada en el teléfono, prueba técnica en curso.
- `CLAUDE.md`, sección Stack: `expo-segmentation` ya no existe en npm; se usa un módulo propio.

## 1. Development build (reemplaza a Expo Go)
- Instalar `expo-dev-client`.
- `app.json`, bloque `android` (línea 9): agregar `package` con `com.edwin.closet`.
- `package.json`, línea 43 (`android`): cambiar a `expo run:android`.
- Compilar en esta PC e instalar por USB, sin servicios de pago.

## 2. Módulo de recorte
- Nuevos en `modules/background-remover/`: `expo-module.config.json`, `index.ts`, `android/build.gradle`,
  `android/src/main/AndroidManifest.xml` y `android/src/main/java/expo/modules/backgroundremover/BackgroundRemoverModule.kt`.
- Usa ML Kit Subject Segmentation y guarda un PNG transparente.
- Nuevo: `src/services/backgroundRemovalService.ts`, la interfaz que permite cambiar de motor.

## 3. Prueba con 10 prendas (punto de decisión)
- Nuevos temporales: `src/app/cutout-test.tsx` y `src/screens/CutoutTestScreen.tsx` (original y recorte lado a lado).
- Prendas: negra, blanca, encaje, tirantes, calzado, gorra y 4 más.
- Si no llegan 8 de 10, paro aquí y vemos alternativas antes de integrar.

## 4. Integración
- `src/services/garmentService.ts`: líneas 37, 39-63 y 66-81: recortar al guardar, usar la versión activa y
  borrar el recorte al cambiar de foto. Si el recorte falla, se guarda la original. Con su prueba.
- `src/services/garmentService.ts`, después de la línea 88: recortar las prendas ya guardadas.
- `src/context/ServicesContext.tsx`: entregar el servicio de recorte a `garmentService`.
- `src/screens/GarmentFormScreen.tsx`, líneas 34-38: elegir entre Original y Recorte.
- `src/screens/BackupScreen.tsx`: botón "Quitar fondo a mis prendas".
- Borrar la pantalla temporal del paso 3.

## 5. Mejora con IA (solo decidir)
- Probar FLUX con 5 a 10 fotos desde un script fuera del repositorio, con tu cuenta de Cloudflare.
- Revisar la cuota gratuita vigente antes de probar. El Worker y el botón quedan para la fase 4.

## 6. Cierre
- Lint, typecheck y pruebas; commit y push por sección.
- `CLAUDE.md`, sección de comandos: cómo compilar el development build.

## Notas de compilación
- `plugins/withShortCxxPaths.js`: evita el límite de 260 caracteres de Windows (intermedios en `D:\cxx\closet`).
- `react-native-worklets` y `react-native-reanimated` fijados a las versiones del SDK 58.

## Antes de empezar
- La app nueva empieza vacía: exporta el respaldo en Expo Go e impórtalo en ella.
- Activa la depuración USB en el teléfono y ten a mano las 10 prendas.
- La primera vez, el modelo de ML Kit se descarga con Google Play (necesita internet); después funciona sin conexión.
