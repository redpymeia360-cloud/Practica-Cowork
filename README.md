# RedCowork Smart IA — Demo funcional

Prototipo estático para presentar una práctica profesional de Ingeniería en Informática en RedCowork.

## Incluye

- Sitio público de presentación.
- Dashboard con métricas.
- CRM de prospectos con CRUD.
- Reservas de salas y oficinas con CRUD.
- Control de visitas, check-in/check-out y pase digital demo.
- Gestión de eventos e inscritos.
- Asistente conversacional simulado.
- Persistencia en `localStorage`.
- Exportación de respaldo JSON.
- PWA básica y funcionamiento offline.

## Cómo probarlo

Abra `index.html` directamente o inicie un servidor local:

```bash
python -m http.server 8000
```

Luego visite `http://localhost:8000`.

## Publicación en GitHub Pages

1. Cree un repositorio público, por ejemplo `redcowork-smart-ia-demo`.
2. Suba **el contenido de esta carpeta** a la raíz del repositorio.
3. Abra **Settings → Pages**.
4. En **Build and deployment**, seleccione **Deploy from a branch**.
5. Seleccione la rama `main` y la carpeta `/ (root)`.
6. Guarde y espere a que aparezca la URL pública.

## Importante

Esta versión es un MVP demostrativo. GitHub Pages no ejecuta backend ni Azure SQL. Los datos se guardan en el navegador del visitante. Para una versión productiva se requiere:

- Backend en Azure App Service o Azure Functions.
- Azure SQL Database.
- Autenticación y permisos.
- Variables de entorno y secretos.
- API de IA real.
- Servicios de correo/WhatsApp.
- Evaluación legal para datos biométricos.

## Próxima fase sugerida

Mantener este frontend y reemplazar `localStorage` por una API protegida conectada a Azure SQL.
