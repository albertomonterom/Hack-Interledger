# CoinBits

> Una aplicación de pagos móviles diseñada para superar las barreras de conectividad y la falta de interoperabilidad en el ecosistema financiero actual.

**CoinBits** permite realizar transacciones seguras en modo offline y se conecta universalmente con otros proveedores de pago a través del estándar **Open Payments**.

Este proyecto es parte de la **Fase 1: "Ideación"** del `Interledger Student Hackaton`, presentado por el equipo **Powerbits** de la Escuela Superior de Cómputo (ESCOM) del Instituto Politécnico Nacional (IPN).

---

## Tabla de Contenidos

* [El Problema](#-el-problema)
* [Nuestra Solución](#-nuestra-solución)
* [Beneficios](#-beneficios)
* [Funciones Indispensables](#-funciones-indispensables)
* [Arquitectura y Stack Tecnológico](#-arquitectura-y-stack-tecnológico)
* [Equipo Powerbits](#-equipo-powerbits)
* [Estado del Proyecto](#-estado-del-proyecto)
* [Licencia](#-licencia)

---

##  El Problema

Actualmente, el acceso a pagos digitales eficientes y seguros enfrenta tres barreras principales:

1.  **Necesidad de pagos fuera de línea:** La dependencia de una conexión a internet para realizar pagos digitales excluye a usuarios en zonas rurales, eventos masivos o lugares sin cobertura como el metro, forzando el uso de efectivo, que es menos seguro y difícil de gestionar.
2.  **Sistemas de pago ineficientes:** El mercado está lleno de aplicaciones que no se comunican entre sí. Esto obliga a los usuarios a manejar múltiples billeteras y a los comercios a integrar diversas plataformas, generando una experiencia fragmentada y frustrante.
3.  **Riesgos de seguridad:** La percepción de que los pagos digitales son complicados y la necesidad de introducir datos sensibles repetidamente generan desconfianza y aumentan la exposición a fraudes como el phishing.

---

##  Nuestra Solución

**CoinBits** es una aplicación de pagos móviles que ataca estos problemas con dos funciones clave:

* **Transacciones seguras en modo Offline:** Permitimos a los usuarios realizar pagos sin conexión a internet. Las transacciones se registran de forma segura en el dispositivo mediante un sistema de almacenamiento local encriptado y se validan una vez que se restablece la conexión.
* **Interoperabilidad universal con Open Payments:** Usamos el Protocolo Interledger (ILP) para que nuestra app se comunique de forma fluida con cualquier otro proveedor de servicios de pago. Un usuario de CoinBits podrá enviar o recibir dinero de otras billeteras o bancos compatibles tan fácil como enviar un email, sin importar la plataforma o la divisa.

---

##  Beneficios

Nuestra propuesta de valor se centra en capturar mercados que nuestros competidores no pueden alcanzar.

* **Para el usuario:** Realizar pagos en cualquier lugar y momento, eliminando la dependencia de la conectividad y unificando la experiencia financiera en una sola app.
* **Para el negocio:** Expandirse a mercados desatendidos (zonas rurales, eventos) y asegurar que ninguna venta se pierda por fallos de red, aumentando la fidelidad del cliente.
* **Para el ecosistema:** Fomentar la inclusión financiera al empoderar a microempresarios y consumidores previamente excluidos de la economía digital, dinamizando las economías locales.

---

##  Funciones Indispensables

Las funcionalidades clave para nuestra primera versión son:

1.  **Pagos Offline:** Capacidad para realizar transacciones seguras sin conexión a internet.
2.  **Sincronización Automática:** Validación y procesamiento de las transacciones offline una vez que el dispositivo se conecta a la red.
3.  **Interoperabilidad (Open Payments):** Enviar y recibir dinero de usuarios de otras billeteras o bancos compatibles con el estándar.

---

##  Arquitectura y Stack Tecnológico

Nuestra solución se construirá sobre una arquitectura moderna, escalable y segura:

* **Frontend:** `React Native`, para un desarrollo ágil y una experiencia de usuario nativa en iOS y Android.
* **Backend:** `Node.js` con `TypeScript`, para un alto rendimiento en el procesamiento de transacciones y un código robusto.
* **Base de Datos:** `MySQL`, por su alta fiabilidad y estabilidad para gestionar datos transaccionales críticos.
* **Diseño de Interfaz:** `Figma`, para crear prototipos e interfaces intuitivas centradas en el usuario.
* **Despliegue:** `Supabase`, para facilitar un despliegue y escalado eficiente de la infraestructura.

---

## Equipo Powerbits

Somos el equipo Powerbits y la distribución de tareas es la siguiente:

#### Desarrollo Backend:
* Montero Molina Alberto
* Vázquez Martínez Jesús Enrique

#### Desarrollo Frontend:
* Olguín Castillo Víctor Manuel
* Pérez Núñez Rubén Gabriel

---

##  Estado del Proyecto

Actualmente, el proyecto se encuentra en la **Fase 1: Ideación**. Las secciones de instalación, uso y contribución se desarrollarán a medida que avance la implementación del código.

---

##  Licencia

Este proyecto está bajo la Licencia MIT. Mira el archivo `LICENSE` para más detalles.
