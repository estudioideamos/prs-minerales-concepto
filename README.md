# PRS Minerales · Expedición mineral

Concepto navegable de rediseño para [PRS Minerales](https://prsminerales.com.ar/). La portada y las tres paradas recorren una caverna en primera persona. El sitio usa el logotipo original de PRS y toma sus azules y cian como acentos.

## Abrir el proyecto

Sitio estático en HTML, CSS y JavaScript. Servir la raíz del repositorio o abrir en [GitHub Pages](https://estudioideamos.github.io/prs-minerales-concepto/).

Usá los íconos de [arrows.svg](assets/arrows.svg) para todas las flechas de la interfaz.

- En escritorio, arrastrá para mirar y usá la rueda para acercar o alejar. Mayús + rueda desplaza la cámara a la parada siguiente o anterior. Podés hacer clic en una parada en la escena, usar W y S para caminar o A y D para desplazarte lateralmente. En móvil, arrastrá, pellizcá para hacer zoom o usá los controles táctiles.
- Los botones de parada desplazan la cámara por el trayecto. El recorrido proyecta imágenes fotorrealistas en WebGL y aplica perspectiva, paralaje y movimiento de cámara. Con movimiento reducido, el cambio de parada es inmediato. Hay una vista por escenas para navegadores sin WebGL.
- El catálogo incluye 35 fichas del [sitio original](https://prsminerales.com.ar/lista-de-materiales/), con búsqueda, filtros y consulta por WhatsApp.
- El formulario prepara un correo en la aplicación del visitante. El selector telefónico usa [International Telephone Input 29.5.0](https://github.com/jackocnr/intl-tel-input/tree/v29.5.0), alojado con el sitio, con Argentina (+54) como país inicial.

## Dirección visual

Las imágenes del recorrido se generaron con ImageGen integrado. Los paneles y las capas de fondo toman como referencia los patrones [Expandable Screen](https://www.cult-ui.com/docs/components/expandable-screen.md) y [Background Media](https://www.cult-ui.com/docs/components/bg-media.md) de Cult UI.

[Portada cian](assets/caverna-cian.jpg), a partir de la portada anterior. Prompt utilizado:

> Use case: lighting-weather. Edit this exact existing image. Keep its composition, frame proportions, point of view, walkable center-right trail, geological textures, every crystal shape and scale, dark wide open left area, shadow exposure and the high-detail photorealistic style. Change only the color grading of the scene: replace green mineral accents and green reflections on the crystals with natural icy blue and vivid restrained cyan, shift the opening and volumetric light to a neutral silver-blue. Use graphite, slate and midnight blue in shadows. Preserve silvery quartz, realistic refraction and naturally cool geological lighting. No text, no watermark, no brand or graphic elements.

Las tres escenas usan este prompt con la descripción específica de cada parada:

> Use case: stylized-concept. Produce one ultra-wide landscape 2.5:1 photoreal natural cave environment plate for first-person immersive website. From standing eye height, [scene]. The trail vanishing point is centered horizontally and close to the vertical center. Let the ground occupy the lower third. Extra horizontal field of view for looking around, with rich spatial detail toward both edges. Geological cinematic photography, hyperreal scanned textures, real-looking stone fissures, layered slate, granular ground, naturally imperfect mineral microfacets, convincing geological scale, physically based materials, caustics, ambient occlusion, blue-silver volumetric air and deep blacks. Dark dominant graphite with blue and cyan highlights, believable optical imperfections and high contrast. No interface, no signs, no text, no humans, no props, no collage.

- [Empresa](assets/recorrido-empresa.jpg). Near the threshold of a huge slate cave with first glass-clear and cyan quartz clusters, rocky passage straight ahead with cool air and soft daylight from an overhead cleft.
- [Materiales](assets/recorrido-materiales.jpg). Inside the largest chamber of the same slate cave, gigantic naturally transparent quartz pillars, smoky gray and icy azure crystals on both sides, walkable dark slate trail through the center, blue shafts of daylight and complex refraction through crystal facets.
- [Contacto](assets/recorrido-contacto.jpg). Farther inside the same slate cave, where the rocky passage leads toward a luminous vertical seam of soft cool daylight, smoky quartz with subtle blue reflections and clear crystals, darkness receding behind.

[Fondo de contacto](assets/contacto-cuarzo.jpg), generado con ImageGen integrado. Prompt utilizado:

> Use case: photorealistic-natural. Asset: wide 16:9 ultra-realistic cinematic macro photograph for the contact section of PRS Minerales' immersive charcoal and cyan industrial minerals website. A close geological cross-section of fine-grained midnight-black slate with several distinct large shattered and translucent smoky blue quartz facets, hairline cracks, intricate microscopic layering and a thin icy cyan rim of grazing reflected light. Art direction: the interesting lit quartz occupies the lower right two-thirds, mostly the right edge and bottom edge, with broad calm black-blue shadows upper left for copy overlay. Medium-contrast indigo graphite gradients and sparse cyan silver highlights, very dark overall yet the crystals should be recognizable and detailed. Natural mineral imperfections, world-class luxury editorial material photography, cool low-key directional studio light, realistic shadows, clean, dramatic and tangible. A tightly cropped rock specimen, not a landscape or cave, no text, no logos, no props, no graphics, no people.

[Imagen de formulación industrial](assets/formulacion-industrial.jpg), generada con ImageGen integrado. Prompt utilizado:

> Use case: photorealistic-natural. Wide horizontal 16:9 premium industrial editorial photograph for PRS Minerales, visually connecting raw minerals to powder formulation. One coherent camera shot looking slightly downward at a dark graphite laboratory bench. In the foreground center-left, a real jagged smoky translucent quartz specimen on dark slate; beside it toward the center, shallow transparent round glass dishes hold a small mound of finely ground natural off-white mineral powder and a rich ultramarine-blue powdered pigment, their tiny particle texture visible. On the upper right a cropped dark navy nitrile gloved hand uses a clean small stainless steel sampling spatula above one dish. One modest soft-focused clear lab measuring beaker at the far right back for context. Natural scale and proportions. Art direction: palette of charcoal, ice-blue, navy and restrained cyan reflections, hard-grazing cool edge light and large soft key light, moody deep shadows, convincing glass refraction, fine tangible textures, dark quiet negative space toward the corners, photoreal high-end editorial laboratory photography. No dramatic colored liquid, no smoke, no mixing reaction, no flames, no prescription label, no typography, no graphics, no logos, no product packaging, no split panels. Calm serious industrial materials and chemistry, premium and credible rather than a science stock photograph.
