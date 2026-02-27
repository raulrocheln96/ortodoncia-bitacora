# Ortodoncia Bitácora - App de Control de Tratamiento

Sistema de bitácora ortodóntica con visualización 3D y entrada por voz.

## 🚀 Desplegar en Vercel

### Pasos para desplegar:

1. **Crear cuenta en Vercel** (gratis)
   - Ve a [vercel.com](https://vercel.com)
   - Regístrate con tu cuenta de GitHub

2. **Subir el código a GitHub**
   - Crea un nuevo repositorio
   - Sube todo el contenido de la carpeta `my-project`

3. **Importar en Vercel**
   - En Vercel, haz clic en "New Project"
   - Importa tu repositorio de GitHub
   - Vercel detectará automáticamente que es Next.js

4. **Configurar variables de entorno** (opcional)
   - Si quieres usar transcripción de voz, añade la variable:
   - `Z_AI_API_KEY` = tu API key

5. **Desplegar**
   - Haz clic en "Deploy"
   - ¡Listo! Obtendrás un enlace como: `https://tu-app.vercel.app`

## 📋 Características

- ✅ Visualización 3D de arcadas dentales
- ✅ Detección de voz en español
- ✅ Múltiples dientes por comando
- ✅ 32 dientes con nomenclatura FDI
- ✅ 24 procedimientos ortodónticos
- ✅ Historial de tratamientos

## 🎤 Comandos de Voz

Ejemplos de lo que puedes decir:
- "Bracket metálico en el once"
- "Cambio de arco en los dientes once, doce y trece"
- "Power chain en cuarenta y seis y cuarenta y siete"

## 🦷 Números de Dientes

- **11-18**: Arcada superior derecha
- **21-28**: Arcada superior izquierda
- **31-38**: Arcada inferior izquierda
- **41-48**: Arcada inferior derecha

## 🛠️ Tech Stack

- Next.js 16
- React 19
- Three.js / React Three Fiber
- Tailwind CSS
- shadcn/ui
- z-ai-web-dev-sdk (ASR)

## 📝 Notas

- La versión demo usa datos en memoria (se pierden al recargar)
- Para persistencia real, configura una base de datos PostgreSQL

---

**Versión 1.0** - Lista para compartir 🎉
