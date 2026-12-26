# PRS Minerales · Expedición mineral

Concepto navegable de rediseño para [PRS Minerales](https://prsminerales.com.ar/). La portada introduce una caverna con tres paradas que conectan la empresa, el catálogo técnico y las vías de contacto.

## Abrir el proyecto

Sitio estático en HTML, CSS y JavaScript. Servir la raíz del repositorio o abrir en [GitHub Pages](https://estudioideamos.github.io/prs-minerales-concepto/).

- Ingresar con **Iniciar recorrido**. En escritorio, WASD permite caminar y arrastrar gira la cámara. En móvil, usar los controles táctiles y arrastrar la escena.
- Los botones de parada desplazan la cámara a cada punto. Con movimiento reducido, el traslado es inmediato. El menú de paradas sigue disponible si WebGL no está disponible.
- El catálogo incluye 35 fichas del [sitio original](https://prsminerales.com.ar/lista-de-materiales/), con búsqueda, filtros y consulta por WhatsApp.
- El formulario prepara un correo en la aplicación del visitante. El concepto funciona en Pages sin un servicio de envío propio.

## Dirección visual

La portada usa [caverna.jpg](assets/caverna.jpg), generada con ImageGen en modo integrado. Prompt utilizado:

> Use case: stylized-concept. Asset: 16:9 full-bleed homepage hero background for an industrial minerals supplier's first-person immersive web tour. No text of any kind, no marks, no interface, no people. Photoreal editorial view from eye height inside a monumental dark slate underground mineral cavern, a walkable gently rising ground path leads to a narrow green daylight fissure on the center right. Huge long angular smoky quartz and muted green translucent crystal formations on the right foreground, finely detailed facets with bright narrow emerald edge lighting. Dark charcoal layered rock and open shadow on the left for large white readable website text. High detail industrial geological documentary, convincing large scale, deep shadows, silver graphite haze, restrained acid-green highlights, realistic ground with rock strata, wide-angle cinematic composition.

El recorrido usa una malla procedural WebGL. Los paneles y las capas de fondo toman como referencia los patrones [Expandable Screen](https://www.cult-ui.com/docs/components/expandable-screen.md) y [Background Media](https://www.cult-ui.com/docs/components/bg-media.md) de Cult UI.

La textura [pizarra.jpg](assets/pizarra.jpg) también se generó con ImageGen integrado. La escena la proyecta sobre el suelo, las paredes y las facetas. Prompt utilizado:

> Use case: stylized-concept. Asset type: one square, edge-to-edge photoreal seamless stone albedo material for a realtime 3D geology cave. Orthographic macro scan of dark neutral gray, slightly cool, fractured layered slate and basalt, with realistic small pale mineral seams, rough granular pores, long wavy microfractures and many fine irregular angular chipped slate plates at small scale. It is one uniform continuous rock surface seen straight from above with absolutely flat overcast light, ambient occlusion only and no cast shadows, no directional specular, no environment, no objects or open voids, no crystals, no text. Balanced mid-gray and dark grays with contrast of subtle strata, high frequency realistic tiny detail. Material repeats seamlessly across horizontal and vertical borders. This will be sampled on giant rocks in a 3D photoreal cavern.
