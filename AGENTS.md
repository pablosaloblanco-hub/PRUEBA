# Coordinación de la web del GTA y la app

El agente principal coordina cada petición y responde por el resultado integrado.
Trabaja en la copia que proporciona el entorno y conserva los cambios existentes.

1. Usa las ubicaciones del README para identificar los componentes y lee las
   instrucciones del directorio que vayas a modificar. Para Mis Finanzas, reutiliza
   una copia de su rama o prepárala en un directorio separado según el README.
   Si falta el código de la web del GTA, pide su repositorio y rama o su ruta
   local y continúa con el trabajo que esté disponible.
2. Convierte la petición en criterios de aceptación observables. Delega el trabajo
   de la web a `web`, el de la app a `app` y la revisión a `revision`.
3. Pasa el directorio del componente y las rutas de edición a cada agente.
   Ejecuta en paralelo solo encargos con rutas independientes. Coordina los
   cambios en archivos, datos o APIs que
   comparten ambos componentes antes de iniciar trabajo que dependa de ellos.
4. Integra los cambios, pide a `revision` que compruebe el resultado y resuelve
   los hallazgos que afecten a la petición. Ejecuta las pruebas o compilaciones
   pertinentes y comprueba el flujo integrado si existe un entorno para ello.
5. Resume los cambios, los resultados de las comprobaciones y los bloqueos.
   Publica, despliega o envía cambios únicamente con autorización del usuario.
