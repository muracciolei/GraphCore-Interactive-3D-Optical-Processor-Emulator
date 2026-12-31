# GraphCore · Interactive 3D Optical Processor Emulator

Repositorio del emulador interactivo 3D de un procesador óptico GraphCore.

## Estado actual

Sitio de verificación mínimo publicado y **operativo** con **GitHub Pages + GitHub Actions**:

🔗 **<https://muracciolei.github.io/GraphCore-Interactive-3D-Optical-Processor-Emulator/>**

El contenido estático de prueba vive en [`public/`](./public).

- Repositorio: <https://github.com/muracciolei/GraphCore-Interactive-3D-Optical-Processor-Emulator>
- Actions: <https://github.com/muracciolei/GraphCore-Interactive-3D-Optical-Processor-Emulator/actions>
- Configuración de Pages: <https://github.com/muracciolei/GraphCore-Interactive-3D-Optical-Processor-Emulator/settings/pages>

## Cómo se publica

Cada push a la rama `main` ejecuta [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml),
que sube el contenido de `public/` y lo despliega en GitHub Pages usando el
`GITHUB_TOKEN` automático. **No requiere tokens manuales** para desplegar desde
este repositorio.

### Actualizar la página de prueba

Editá `public/index.html` y hacé commit/push a `main`:

```bash
git add public/index.html
git commit -m "Update landing"
git push
```

### Cuando exista la app real (Vite / Three.js, etc.)

1. Mové o generá la aplicación en la raíz (o en `app/`).
2. Agregá un paso de build de Node en el workflow.
3. Cambiá el `path` de `actions/upload-pages-artifact` de `./public` a la carpeta
   de salida (normalmente `./dist`).

## Tokens para agentes externos

Si un agente/servicio externo necesita empujar cambios a este repo, se recomienda
un **fine-grained personal access token** acotado únicamente a este repositorio,
con permisos mínimos y fecha de vencimiento. No reutilices tokens clásicos amplios
ni los pegues en el chat o en archivos versionados.
