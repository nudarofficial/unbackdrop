// All page text. Claims here must match what the code does and what was measured.
export const LANGS = ['en', 'es', 'fr', 'zh-Hans'];
export const PAGES = ['home', 'signature', 'logo', 'product', 'alternative'];
// Starting tool settings per page.
export const PRESETS = { signature: { mode: 'ink' }, product: { bg: '#ffffff' } };

export const t = {
  en: {
    name: 'English', locale: 'en_US',
    nav: { home: 'Photos', signature: 'Signature', logo: 'Logo', product: 'White background', alternative: 'remove.bg alternative' },
    ui: {
      drop: 'Drop images here', pick: 'Choose images', paste: 'or paste with Ctrl+V. JPG, PNG, WebP, AVIF, GIF, BMP, HEIC.',
      mode: 'Mode', photo: 'Photo', ink: 'Signature and line art', strength: 'Keep faint strokes',
      bg: 'Background', transparent: 'Transparent', white: 'White', custom: 'Colour',
      note: 'Your images stay on this device. The first photo downloads the model and runtime, about 50 MB.',
      downloading: 'Downloading the model', working: 'Removing the background', done: 'Done', download: 'Download', original: 'Show original',
      cutout: 'Show cutout', remove: 'Remove', all: 'Download all', failed: 'This image could not be processed.',
      unsupported: 'Your browser cannot read this file type.', tooBig: 'Image scaled down to fit in memory.',
      theme: 'Theme', auto: 'Auto', light: 'Light', dark: 'Dark', language: 'Language', noscript: 'The tool needs JavaScript. The rest of this page works without it.',
      questions: 'Questions', skill: 'Use it from your coding agent', source: 'Source code', before: 'Before', after: 'After',
      demoAlt: 'Woman with curly hair', credit: 'Sample photo: CC0, via Openverse.',
      footer: 'Free and open source under the MIT licence. Model: ormbg, Apache-2.0.',
    },
    home: {
      slug: '', title: 'Free Background Remover: No Upload, No Sign-up', h1: 'Remove backgrounds on your device',
      desc: 'Remove image backgrounds free in your browser. Up to 24 MP, no watermark, no account. Your photos are never uploaded. Open source.',
      lead: 'Free, no watermark, no account. Your photos are never uploaded.',
      sections: [
        { h: 'How it works', p: ['An open segmentation model runs inside your browser. It finds the subject, builds a transparency mask and applies it to your original pixels. You download a PNG at the original size, up to 24 megapixels (16 on iPhone and iPad).', 'Your browser normally keeps the model, so later photos start without downloading it again. Private windows may not.'] },
        { h: 'What it handles well, and what it does not', list: ['Good in our tests: portraits, pets, shoes, furniture, cars.', 'Weak in our tests: grainy old photographs.', 'In one portrait it cut off hair that fell behind a raised arm.', 'Expect errors with glass, very fine hair against a busy background, and crowded scenes.', 'This was a small test of 10 openly licensed images. Check your result before using it.'] },
        { h: 'Check the privacy claim yourself', p: ['Open your browser developer tools, watch the Network tab and remove a background. You will see the model and runtime arrive. You will not see your image leave. The model is served by Hugging Face and the runtime by jsDelivr, so those services see your IP address.'] },
      ],
      faq: [['Is it really free?', 'Yes. Processing happens on your computer, so there is no server bill to pass on. There are no credits, watermarks or size tiers.'], ['Can I use the results commercially?', 'The code is MIT licensed and the ormbg model is published under Apache-2.0; both allow commercial use. The model was partly trained on research datasets with their own terms, including non-commercial ones, so check that if it matters to your business. You also need the rights to the photo.'], ['Does it work offline?', 'The page itself has to load, so no. The images are still processed locally.']],
    },
    signature: {
      slug: 'remove-signature-background', title: 'Remove Background from a Signature (Free PNG)', h1: 'Make a signature transparent',
      desc: 'Turn a photo or scan of your signature into a transparent PNG. Works on shaded paper, runs instantly in your browser, nothing is uploaded.',
      lead: 'Photograph it on paper and get a transparent PNG instantly.',
      sections: [
        { h: 'Why a separate mode', p: ['Photo models look for a subject such as a person or a product, and can drop thin pen strokes. This mode compares each pixel with the paper around it, so shadows and uneven light are tolerated and no model is downloaded.'] },
        { h: 'Get a clean result', list: ['Sign with a dark pen on plain white paper.', 'Avoid ruled or squared paper, because dark lines are kept as ink.', 'Keep your hand and phone shadow off the writing.', 'Faint pencil? Move "Keep faint strokes" to the right.'] },
      ],
      faq: [['Does it keep blue or red ink?', 'Yes. The ink colour is kept, so it also works for coloured stamps.'], ['Is my signature uploaded?', 'No. It is processed on your device, which matters for something that can be misused.']],
    },
    logo: {
      slug: 'remove-logo-background', title: 'Remove Background from a Logo: Free Transparent PNG', h1: 'Make a logo transparent',
      desc: 'Remove the white or plain background from a logo and download a transparent PNG. Free, in your browser, no upload.',
      lead: 'Flat logos on plain paper work best in line art mode.',
      sections: [
        { h: 'Which mode to use', list: ['Dark or coloured logo on a light, plain background: choose "Signature and line art".', 'Photo of a sign, badge or printed product: keep "Photo".', 'Logo with white or very pale parts: line art mode removes them, so try Photo mode or use the original vector file.'] },
        { h: 'Before you use it', p: ['Look at the result on both a light and a dark background. If you have an SVG or PDF of the logo, use that instead: it will always be sharper than a cutout.'] },
      ],
      faq: [['Will the letters stay sharp?', 'The output keeps your pixel size. A small or blurry source stays small and blurry.']],
    },
    product: {
      slug: 'white-background-product-photo', title: 'White Background for Product Photos: Free and Bulk', h1: 'Product photos on white',
      desc: 'Cut out products and place them on pure white. Process a whole batch, free, with no upload and no watermark.',
      lead: 'Drop a batch and download each on pure white.',
      sections: [
        { h: 'Better source photos', list: ['Use soft light from two sides.', 'Leave a clear gap between the product and the backdrop.', 'Pick a backdrop colour unlike the product.', 'Fill most of the frame.'] },
        { h: 'Marketplace rules', p: ['This page fills the background with pure white (#FFFFFF). Marketplaces also set rules for size, cropping and how much of the frame the product fills. Check your marketplace’s current rules; this tool does not resize or crop.'] },
      ],
      faq: [['How many photos can I add?', 'There is no set limit. They are processed one at a time, so speed depends on your computer.']],
    },
    alternative: {
      slug: 'remove-bg-alternative', title: 'remove.bg Alternative: Free, Local, Open Source', h1: 'A local remove.bg alternative',
      desc: 'remove.bg closed its own site on 1 December 2026 and moved to Canva. Compare a free, open-source option that runs on your device.',
      lead: 'remove.bg moved into Canva on 1 December 2026.',
      sections: [
        { h: 'What happened', p: ['Canva says the standalone remove.bg site is no longer available and that background removal continues in Canva and the Leonardo.Ai API. <a href="https://www.canva.com/help/removebg-migrated-to-canva/" rel="noopener">Read Canva’s notice</a>.'] },
        { h: 'When this tool fits, and when it does not', table: [['You need', 'Use'], ['Private files, no account, no cost', 'This tool'], ['Signatures and line art', 'This tool, line art mode'], ['Removal from a script or coding agent without an API key', 'Our open skill'], ['The best edges on difficult hair or glass', 'A paid service such as Canva or Photoroom'], ['A hosted API', 'A paid service']] },
      ],
      faq: [['Are you connected to remove.bg or Canva?', 'No. This is an independent open-source project.']],
    },
    skillText: 'The same engine is an agent skill. In Claude Code, type /remove-background and give it an image path.',
  },
  es: {
    name: 'Español', locale: 'es_ES',
    nav: { home: 'Fotos', signature: 'Firma', logo: 'Logo', product: 'Fondo blanco', alternative: 'Alternativa a remove.bg' },
    ui: {
      drop: 'Suelta tus imágenes aquí', pick: 'Elegir imágenes', paste: 'o pégalas con Ctrl+V. JPG, PNG, WebP, AVIF, GIF, BMP, HEIC.',
      mode: 'Modo', photo: 'Foto', ink: 'Firma y dibujo lineal', strength: 'Conservar trazos tenues',
      bg: 'Fondo', transparent: 'Transparente', white: 'Blanco', custom: 'Color',
      note: 'Tus imágenes no salen de este dispositivo. La primera foto descarga el modelo y el motor, unos 50 MB.',
      downloading: 'Descargando el modelo', working: 'Quitando el fondo', done: 'Listo', download: 'Descargar', original: 'Ver original',
      cutout: 'Ver recorte', remove: 'Quitar', all: 'Descargar todo', failed: 'No se pudo procesar esta imagen.',
      unsupported: 'Tu navegador no puede leer este tipo de archivo.', tooBig: 'Imagen reducida para que quepa en memoria.',
      theme: 'Tema', auto: 'Auto', light: 'Claro', dark: 'Oscuro', language: 'Idioma', noscript: 'La herramienta necesita JavaScript. El resto de la página funciona sin él.',
      questions: 'Preguntas', skill: 'Úsalo desde tu agente de programación', source: 'Código fuente', before: 'Antes', after: 'Después',
      demoAlt: 'Mujer con pelo rizado', credit: 'Foto de ejemplo: CC0, vía Openverse.',
      footer: 'Gratis y de código abierto con licencia MIT. Modelo: ormbg, Apache-2.0.',
    },
    home: {
      slug: '', title: 'Quitar fondo a imágenes gratis, sin subir fotos', h1: 'Quita fondos en tu dispositivo',
      desc: 'Quita el fondo de tus imágenes gratis en el navegador. Hasta 24 MP, sin marca de agua ni registro. Tus fotos no se suben. Código abierto.',
      lead: 'Gratis, sin marca de agua y sin cuenta. Tus fotos no se suben.',
      sections: [
        { h: 'Cómo funciona', p: ['Un modelo de segmentación abierto se ejecuta dentro de tu navegador. Encuentra el sujeto, crea una máscara de transparencia y la aplica a tus píxeles originales. Descargas un PNG del tamaño original, hasta 24 megapíxeles (16 en iPhone y iPad).', 'El navegador suele guardar el modelo y no vuelve a descargarlo. En ventanas privadas puede que no.'] },
        { h: 'Qué hace bien y qué no', list: ['Bien en nuestras pruebas: retratos, mascotas, calzado, muebles y coches.', 'Flojo en nuestras pruebas: fotos antiguas con grano.', 'En un retrato cortó el pelo que caía detrás de un brazo levantado.', 'Puede fallar con vidrio, pelo muy fino sobre fondos recargados y escenas con mucha gente.', 'Fue una prueba pequeña, con 10 imágenes de licencia abierta. Revisa el resultado antes de usarlo.'] },
        { h: 'Comprueba la privacidad', p: ['Abre las herramientas de desarrollo del navegador, mira la pestaña Red y quita un fondo. Verás llegar el modelo y el motor, pero no verás salir tu imagen. Hugging Face sirve el modelo y jsDelivr el motor, así que esos servicios ven tu dirección IP.'] },
      ],
      faq: [['¿De verdad es gratis?', 'Sí. El proceso ocurre en tu ordenador, así que no hay coste de servidor. No hay créditos, marcas de agua ni planes por tamaño.'], ['¿Puedo usar el resultado comercialmente?', 'El código tiene licencia MIT y el modelo ormbg se publica con Apache-2.0; ambas permiten uso comercial. El modelo se entrenó en parte con datos de investigación con sus propias condiciones, algunas no comerciales: revísalo si es importante para tu negocio. También necesitas los derechos de la foto.'], ['¿Funciona sin conexión?', 'No, la página tiene que cargarse. Las imágenes se procesan en tu dispositivo.']],
    },
    signature: {
      slug: 'quitar-fondo-firma', title: 'Quitar fondo a una firma gratis (PNG transparente)', h1: 'Firma con fondo transparente',
      desc: 'Convierte la foto o el escaneo de tu firma en un PNG transparente. Funciona con sombras, es instantáneo y no sube nada.',
      lead: 'Fotografíala sobre papel y obtén un PNG transparente al instante.',
      sections: [
        { h: 'Por qué un modo aparte', p: ['Los modelos para fotos buscan un sujeto y pueden borrar trazos finos. Este modo compara cada píxel con el papel que lo rodea, tolera sombras y luz desigual y no descarga ningún modelo.'] },
        { h: 'Para un resultado limpio', list: ['Firma con bolígrafo oscuro sobre papel blanco liso.', 'Evita papel rayado o cuadriculado: las líneas oscuras se conservan.', 'Que la sombra de la mano o del móvil no caiga sobre la firma.', '¿Lápiz tenue? Mueve «Conservar trazos tenues» a la derecha.'] },
      ],
      faq: [['¿Conserva la tinta azul o roja?', 'Sí. Se mantiene el color, por lo que también sirve para sellos.'], ['¿Se sube mi firma?', 'No. Se procesa en tu dispositivo, algo importante para un dato que se puede usar mal.']],
    },
    logo: {
      slug: 'quitar-fondo-logo', title: 'Quitar fondo a un logo gratis: PNG transparente', h1: 'Logo con fondo transparente',
      desc: 'Quita el fondo blanco o liso de un logo y descarga un PNG transparente. Gratis, en tu navegador y sin subir archivos.',
      lead: 'Los logos planos salen mejor en el modo de dibujo lineal.',
      sections: [
        { h: 'Qué modo usar', list: ['Logo oscuro o de color sobre fondo claro y liso: elige «Firma y dibujo lineal».', 'Foto de un rótulo, insignia o producto impreso: deja «Foto».', 'Logo con partes blancas o muy claras: el modo lineal las borra; prueba el modo Foto o usa el archivo vectorial.'] },
        { h: 'Antes de usarlo', p: ['Mira el resultado sobre fondo claro y oscuro. Si tienes el logo en SVG o PDF, úsalo: siempre será más nítido que un recorte.'] },
      ],
      faq: [['¿Las letras seguirán nítidas?', 'La salida mantiene el tamaño en píxeles. Un original pequeño o borroso seguirá igual.']],
    },
    product: {
      slug: 'fondo-blanco-foto-producto', title: 'Fondo blanco para fotos de producto: gratis y por lotes', h1: 'Productos sobre fondo blanco',
      desc: 'Recorta productos y ponlos sobre blanco puro. Procesa un lote entero, gratis, sin subirlas y sin marca de agua.',
      lead: 'Suelta un lote y descarga cada foto sobre blanco puro.',
      sections: [
        { h: 'Mejores fotos de partida', list: ['Usa luz suave desde dos lados.', 'Separa el producto del fondo.', 'Elige un fondo de color distinto al producto.', 'Llena la mayor parte del encuadre.'] },
        { h: 'Normas de los marketplaces', p: ['Esta página rellena el fondo con blanco puro (#FFFFFF). Los marketplaces también exigen tamaño, recorte y proporción. Consulta las normas vigentes: esta herramienta no redimensiona ni recorta.'] },
      ],
      faq: [['¿Cuántas fotos puedo añadir?', 'No hay un límite fijo. Se procesan una a una, así que la velocidad depende de tu equipo.']],
    },
    alternative: {
      slug: 'alternativa-remove-bg', title: 'Alternativa a remove.bg: gratis, local y abierta', h1: 'Una alternativa local a remove.bg',
      desc: 'remove.bg cerró su web el 1 de diciembre de 2026 y pasó a Canva. Compara una opción gratuita y abierta que funciona en tu dispositivo.',
      lead: 'remove.bg pasó a Canva el 1 de diciembre de 2026.',
      sections: [
        { h: 'Qué pasó', p: ['Canva indica que la web independiente de remove.bg ya no está disponible y que la función continúa en Canva y en la API de Leonardo.Ai. <a href="https://www.canva.com/help/removebg-migrated-to-canva/" rel="noopener">Lee el aviso de Canva</a>.'] },
        { h: 'Cuándo encaja y cuándo no', table: [['Necesitas', 'Usa'], ['Archivos privados, sin cuenta ni coste', 'Esta herramienta'], ['Firmas y dibujo lineal', 'Esta herramienta, modo lineal'], ['Quitar fondos desde un script o agente sin clave de API', 'Nuestra skill abierta'], ['Los mejores bordes en pelo o vidrio difíciles', 'Un servicio de pago como Canva o Photoroom'], ['Una API alojada', 'Un servicio de pago']] },
      ],
      faq: [['¿Tenéis relación con remove.bg o Canva?', 'No. Es un proyecto independiente de código abierto.']],
    },
    skillText: 'El mismo motor es una skill para agentes. En Claude Code, escribe /remove-background y la ruta de una imagen.',
  },
  fr: {
    name: 'Français', locale: 'fr_FR',
    nav: { home: 'Photos', signature: 'Signature', logo: 'Logo', product: 'Fond blanc', alternative: 'Alternative à remove.bg' },
    ui: {
      drop: 'Déposez vos images ici', pick: 'Choisir des images', paste: 'ou collez avec Ctrl+V. JPG, PNG, WebP, AVIF, GIF, BMP, HEIC.',
      mode: 'Mode', photo: 'Photo', ink: 'Signature et dessin au trait', strength: 'Garder les traits pâles',
      bg: 'Fond', transparent: 'Transparent', white: 'Blanc', custom: 'Couleur',
      note: 'Vos images restent sur cet appareil. La première photo télécharge le modèle et le moteur, environ 50 Mo.',
      downloading: 'Téléchargement du modèle', working: 'Suppression du fond', done: 'Terminé', download: 'Télécharger', original: 'Voir l’original',
      cutout: 'Voir le détourage', remove: 'Retirer', all: 'Tout télécharger', failed: 'Impossible de traiter cette image.',
      unsupported: 'Votre navigateur ne sait pas lire ce type de fichier.', tooBig: 'Image réduite pour tenir en mémoire.',
      theme: 'Thème', auto: 'Auto', light: 'Clair', dark: 'Sombre', language: 'Langue', noscript: 'L’outil nécessite JavaScript. Le reste de la page fonctionne sans.',
      questions: 'Questions', skill: 'Depuis votre agent de code', source: 'Code source', before: 'Avant', after: 'Après',
      demoAlt: 'Femme aux cheveux bouclés', credit: 'Photo d’exemple : CC0, via Openverse.',
      footer: 'Gratuit et open source sous licence MIT. Modèle : ormbg, Apache-2.0.',
    },
    home: {
      slug: '', title: 'Enlever le fond d’une image : gratuit, sans envoi', h1: 'Détourez sur votre appareil',
      desc: 'Enlevez le fond d’une image gratuitement dans votre navigateur. Jusqu’à 24 Mpx, sans filigrane ni compte. Vos photos ne sont pas envoyées. Open source.',
      lead: 'Gratuit, sans filigrane ni compte. Vos photos ne sont pas envoyées.',
      sections: [
        { h: 'Comment ça marche', p: ['Un modèle de segmentation ouvert s’exécute dans votre navigateur. Il repère le sujet, crée un masque de transparence et l’applique à vos pixels d’origine. Vous téléchargez un PNG à la taille d’origine, jusqu’à 24 mégapixels (16 sur iPhone et iPad).', 'Le navigateur conserve normalement le modèle et ne le retélécharge pas. Pas forcément en navigation privée.'] },
        { h: 'Ce qu’il réussit, et ce qu’il rate', list: ['Bon dans nos essais : portraits, animaux, chaussures, meubles, voitures.', 'Faible dans nos essais : vieilles photos granuleuses.', 'Sur un portrait, il a coupé des cheveux tombant derrière un bras levé.', 'Des erreurs sont probables avec le verre, les cheveux très fins sur fond chargé et les foules.', 'Essai réduit à 10 images sous licence libre. Vérifiez le résultat avant usage.'] },
        { h: 'Vérifiez la confidentialité', p: ['Ouvrez les outils de développement, onglet Réseau, puis détourez une image. Vous verrez arriver le modèle et le moteur, pas partir votre image. Hugging Face sert le modèle et jsDelivr le moteur : ces services voient votre adresse IP.'] },
      ],
      faq: [['Est-ce vraiment gratuit ?', 'Oui. Le traitement se fait sur votre ordinateur, il n’y a donc pas de coût serveur. Ni crédits, ni filigrane, ni offre selon la taille.'], ['Puis-je utiliser le résultat commercialement ?', 'Le code est sous licence MIT et le modèle ormbg est publié sous Apache-2.0, qui autorisent l’usage commercial. Le modèle a été entraîné en partie sur des données de recherche ayant leurs propres conditions, dont certaines non commerciales : vérifiez-le si c’est important pour votre activité. Il faut aussi détenir les droits sur la photo.'], ['Fonctionne-t-il hors ligne ?', 'Non, la page doit se charger. Les images sont traitées sur votre appareil.']],
    },
    signature: {
      slug: 'detourer-signature', title: 'Détourer une signature gratuitement (PNG transparent)', h1: 'Signature sur fond transparent',
      desc: 'Transformez la photo ou le scan de votre signature en PNG transparent. Tolère les ombres, instantané, rien n’est envoyé.',
      lead: 'Photographiez-la sur papier et obtenez un PNG transparent aussitôt.',
      sections: [
        { h: 'Pourquoi un mode à part', p: ['Les modèles photo cherchent un sujet et peuvent effacer les traits fins. Ce mode compare chaque pixel au papier voisin, supporte les ombres et ne télécharge aucun modèle.'] },
        { h: 'Pour un résultat net', list: ['Signez au stylo foncé sur du papier blanc uni.', 'Évitez le papier ligné ou quadrillé : les lignes foncées sont conservées.', 'Gardez l’ombre de la main et du téléphone hors de l’écriture.', 'Crayon pâle ? Poussez « Garder les traits pâles » vers la droite.'] },
      ],
      faq: [['L’encre bleue ou rouge est-elle conservée ?', 'Oui. La couleur est gardée, ce qui convient aussi aux tampons.'], ['Ma signature est-elle envoyée ?', 'Non. Elle est traitée sur votre appareil, ce qui compte pour une donnée détournable.']],
    },
    logo: {
      slug: 'enlever-fond-logo', title: 'Enlever le fond d’un logo : PNG transparent gratuit', h1: 'Logo sur fond transparent',
      desc: 'Supprimez le fond blanc ou uni d’un logo et téléchargez un PNG transparent. Gratuit, dans le navigateur, sans envoi.',
      lead: 'Les logos à plat réussissent mieux en mode dessin au trait.',
      sections: [
        { h: 'Quel mode choisir', list: ['Logo foncé ou coloré sur fond clair uni : « Signature et dessin au trait ».', 'Photo d’une enseigne, d’un badge ou d’un produit imprimé : gardez « Photo ».', 'Logo avec des parties blanches ou très pâles : le mode trait les efface ; essayez Photo ou le fichier vectoriel.'] },
        { h: 'Avant de l’utiliser', p: ['Regardez le résultat sur fond clair et sur fond sombre. Si vous avez le logo en SVG ou PDF, préférez-le : il sera toujours plus net.'] },
      ],
      faq: [['Le texte restera-t-il net ?', 'La sortie garde la taille en pixels. Un original petit ou flou le reste.']],
    },
    product: {
      slug: 'fond-blanc-photo-produit', title: 'Fond blanc pour photo produit : gratuit et par lot', h1: 'Produits sur fond blanc',
      desc: 'Détourez vos produits et posez-les sur blanc pur. Des lots entiers, gratuit, sans envoi ni filigrane.',
      lead: 'Déposez un lot et téléchargez chaque photo sur blanc pur.',
      sections: [
        { h: 'De meilleures photos', list: ['Éclairez en douceur des deux côtés.', 'Éloignez le produit du fond.', 'Choisissez un fond d’une autre couleur que le produit.', 'Remplissez l’essentiel du cadre.'] },
        { h: 'Règles des places de marché', p: ['Cette page remplit le fond en blanc pur (#FFFFFF). Les places de marché imposent aussi la taille et le cadrage. Consultez leurs règles actuelles : l’outil ne redimensionne pas et ne recadre pas.'] },
      ],
      faq: [['Combien de photos puis-je ajouter ?', 'Pas de limite fixe. Elles sont traitées une par une ; la vitesse dépend de votre machine.']],
    },
    alternative: {
      slug: 'alternative-remove-bg', title: 'Alternative à remove.bg : gratuite, locale, libre', h1: 'Une alternative locale à remove.bg',
      desc: 'remove.bg a fermé son site le 1er décembre 2026 et rejoint Canva. Comparez une option gratuite et libre qui tourne sur votre appareil.',
      lead: 'remove.bg a rejoint Canva le 1er décembre 2026.',
      sections: [
        { h: 'Ce qui s’est passé', p: ['Canva indique que le site remove.bg n’est plus disponible et que la fonction continue dans Canva et l’API Leonardo.Ai. <a href="https://www.canva.com/help/removebg-migrated-to-canva/" rel="noopener">Lire l’annonce de Canva</a>.'] },
        { h: 'Quand l’outil convient, ou non', table: [['Votre besoin', 'À utiliser'], ['Fichiers privés, sans compte ni frais', 'Cet outil'], ['Signatures et dessins au trait', 'Cet outil, mode trait'], ['Détourage depuis un script ou un agent sans clé d’API', 'Notre skill libre'], ['Les meilleurs contours sur cheveux ou verre difficiles', 'Un service payant comme Canva ou Photoroom'], ['Une API hébergée', 'Un service payant']] },
      ],
      faq: [['Êtes-vous liés à remove.bg ou Canva ?', 'Non. C’est un projet libre et indépendant.']],
    },
    skillText: 'Le même moteur est une skill pour agents. Dans Claude Code, tapez /remove-background et le chemin d’une image.',
  },
  'zh-Hans': {
    name: '简体中文', locale: 'zh_CN',
    nav: { home: '照片', signature: '签名', logo: '标志', product: '白底图', alternative: 'remove.bg 替代' },
    ui: {
      drop: '把图片拖到这里', pick: '选择图片', paste: '或按 Ctrl+V 粘贴。支持 JPG、PNG、WebP、AVIF、GIF、BMP、HEIC。',
      mode: '模式', photo: '照片', ink: '签名与线稿', strength: '保留浅色笔画',
      bg: '背景', transparent: '透明', white: '白色', custom: '自定义颜色',
      note: '图片只在本机处理。处理第一张照片时会下载模型和运行库，约 50 MB。',
      downloading: '正在下载模型', working: '正在去除背景', done: '完成', download: '下载', original: '查看原图',
      cutout: '查看抠图', remove: '移除', all: '全部下载', failed: '无法处理这张图片。',
      unsupported: '你的浏览器无法读取这种文件。', tooBig: '图片已缩小以适应内存。',
      theme: '主题', auto: '自动', light: '浅色', dark: '深色', language: '语言', noscript: '工具需要 JavaScript，页面其余内容无需脚本即可阅读。',
      questions: '常见问题', skill: '在编程助手中使用', source: '源代码', before: '处理前', after: '处理后',
      demoAlt: '卷发女子', credit: '示例照片：CC0，来自 Openverse。',
      footer: '基于 MIT 许可证免费开源。模型：ormbg，Apache-2.0。',
    },
    home: {
      slug: '', title: '免费在线抠图：图片去背景，无需上传', h1: '在你的设备上抠图',
      desc: '在浏览器中免费去除图片背景。最高 2400 万像素，无水印，无需注册，照片不会上传。开源项目。',
      lead: '免费、无水印、无需账号，照片不会上传。',
      sections: [
        { h: '工作原理', p: ['开源分割模型直接在浏览器中运行：识别主体，生成透明蒙版，并应用到原始像素上。下载的 PNG 保持原始尺寸，最高 2400 万像素（iPhone 和 iPad 上为 1600 万）。', '浏览器通常会保存模型，之后无需重新下载；无痕窗口中可能不会保存。'] },
        { h: '擅长与不擅长', list: ['测试中表现好：人像、宠物、鞋子、家具、汽车。', '测试中表现差：颗粒感重的老照片。', '有一张人像中，抬起的手臂后面垂下的头发被切掉了。', '玻璃、复杂背景上的细发丝、人群场景可能出错。', '测试只用了 10 张开放许可图片，使用前请检查结果。'] },
        { h: '自行验证隐私', p: ['打开浏览器开发者工具的“网络”面板，再去除一次背景。你会看到模型和运行库下载进来，但看不到图片传出去。模型由 Hugging Face 提供，运行库由 jsDelivr 提供，因此这两个服务能看到你的 IP 地址。部分网络可能无法访问它们。'] },
      ],
      faq: [['真的免费吗？', '是的。处理在你的电脑上完成，没有服务器成本。没有积分、水印或按尺寸收费。'], ['结果可以商用吗？', '代码采用 MIT 许可证，ormbg 模型以 Apache-2.0 发布，两者都允许商用。但该模型部分使用带有自身条款（含非商用条款）的研究数据集训练，如对你的业务重要，请自行确认。你还需拥有照片本身的权利。'], ['可以离线使用吗？', '不可以，网页本身需要加载，但图片在本机处理。']],
    },
    signature: {
      slug: 'signature-touming', title: '签名抠图：免费生成透明背景电子签名', h1: '把签名变成透明背景',
      desc: '把签名照片或扫描件变成透明 PNG。能应对纸面阴影，瞬间完成，不上传任何内容。',
      lead: '在纸上签名后拍照，立即得到透明 PNG。',
      sections: [
        { h: '为什么单独做一个模式', p: ['照片模型寻找的是人物或商品等主体，容易丢掉细笔画。这个模式把每个像素与周围纸面比较，能容忍阴影和光照不均，也无需下载模型。'] },
        { h: '如何得到干净的结果', list: ['用深色笔在纯白纸上签名。', '避免横线纸或方格纸，深色线条会被当作笔迹保留。', '别让手和手机的影子落在字上。', '铅笔字太淡？把“保留浅色笔画”向右调。'] },
      ],
      faq: [['蓝色或红色墨迹会保留吗？', '会。颜色保持不变，因此也适用于印章。'], ['签名会被上传吗？', '不会，只在你的设备上处理。签名可能被滥用，这一点很重要。']],
    },
    logo: {
      slug: 'logo-touming', title: 'Logo 去背景：免费生成透明 PNG', h1: '让标志背景透明',
      desc: '去掉标志的白色或纯色背景并下载透明 PNG。免费，在浏览器中完成，无需上传。',
      lead: '纯色底上的平面标志用线稿模式效果最好。',
      sections: [
        { h: '选哪个模式', list: ['浅色纯底上的深色或彩色标志：选“签名与线稿”。', '招牌、徽章或印刷品的照片：保持“照片”。', '含白色或极浅部分的标志：线稿模式会把它们去掉，请改用照片模式或矢量原文件。'] },
        { h: '使用前检查', p: ['分别在浅色和深色背景上查看结果。如果有 SVG 或 PDF 版标志，请直接使用，它总比抠图清晰。'] },
      ],
      faq: [['文字还清晰吗？', '输出保持原像素尺寸，原图小或模糊，结果也一样。']],
    },
    product: {
      slug: 'baidi-shangpin-tu', title: '商品白底图：免费批量抠图换白底', h1: '商品照片换白底',
      desc: '抠出商品并放到纯白背景上。可批量处理，免费、不上传、无水印。',
      lead: '一次拖入多张，逐张下载纯白底图。',
      sections: [
        { h: '拍出更好的原图', list: ['从两侧打柔光。', '让商品与背景拉开距离。', '背景颜色要与商品不同。', '让商品占满大部分画面。'] },
        { h: '平台规则', p: ['本页用纯白（#FFFFFF）填充背景。电商平台对尺寸、裁剪和占比另有要求，请查阅现行规则。本工具不缩放、不裁剪。'] },
      ],
      faq: [['最多能添加多少张？', '没有固定上限。图片逐张处理，速度取决于你的电脑。']],
    },
    alternative: {
      slug: 'remove-bg-tidai', title: 'remove.bg 替代工具：免费、本地、开源', h1: '本地运行的 remove.bg 替代',
      desc: 'remove.bg 官网已于 2026 年 12 月 1 日关闭并并入 Canva。了解一个在本机运行的免费开源方案。',
      lead: 'remove.bg 已于 2026 年 12 月 1 日并入 Canva。',
      sections: [
        { h: '发生了什么', p: ['Canva 表示 remove.bg 独立网站已停用，背景去除功能在 Canva 和 Leonardo.Ai API 中继续提供。<a href="https://www.canva.com/help/removebg-migrated-to-canva/" rel="noopener">查看 Canva 公告</a>。'] },
        { h: '什么时候适合，什么时候不适合', table: [['你的需求', '建议'], ['文件私密、无需账号、零成本', '本工具'], ['签名与线稿', '本工具的线稿模式'], ['在脚本或编程助手中使用且无需 API 密钥', '我们的开源技能'], ['复杂发丝或玻璃需要最好的边缘', 'Canva、Photoroom 等付费服务'], ['需要托管 API', '付费服务']] },
      ],
      faq: [['你们与 remove.bg 或 Canva 有关系吗？', '没有。这是独立的开源项目。']],
    },
    skillText: '同一套引擎也是一个 Agent 技能。在 Claude Code 中输入 /remove-background 并给出图片路径。',
  },
};
