import type {
  AboutPhotoId,
  BookId,
  PressId,
  ServiceId,
  SocialId,
} from "@/content/site";
import type { ContactError, ContactReason } from "@/lib/contact/schema";
import { legal } from "@/content/legal/es";

// Source language. Its shape is the contract every other dictionary must meet.
export const es = {
  seo: {
    title: "Mary Granero | Bióloga y etóloga canina y felina",
    description:
      "Mary Granero, bióloga, etóloga canina y felina y divulgadora de Wild Behavior. Autora de Lo que la ciencia sabe de tu gato.",
    profession: "Bióloga y etóloga canina y felina",
    ogTagline: "Etología · Perros y gatos",
  },
  common: {
    skipLink: "Saltar al contenido",
    newTab: "(nueva pestaña)",
    backHome: "Volver al inicio",
    language: "Idioma",
  },
  header: {
    tagline: "Etología y convivencia",
    navLabel: "Navegación principal",
    menu: "Menú",
    close: "Cerrar",
    cta: "Hablemos",
    nav: {
      about: "Sobre mí",
      services: "Servicios",
      outreach: "Divulgación",
      collaborations: "Colaboraciones",
    },
  },
  footer: {
    socialsLabel: "Redes sociales",
    legalLabel: "Información legal",
    links: {
      legalNotice: "Aviso legal",
      privacy: "Privacidad",
      cookies: "Cookies",
    },
    snow: {
      stop: "Detener la nieve",
      start: "Que nieve",
    },
  },
  hero: {
    label: "Etología · Divulgación · Mascotas",
    title: "Comprenderles cambia la forma de convivir.",
    description:
      "Ayudo a familias multiespecie a convivir en armonía. Conocer a nuestros peludos con evidencia científica nos ayuda a ofrecerles lo que necesitan para mejorar su bienestar y nuestra convivencia.",
    primary: "Cuéntame tu caso",
    secondary: "Propón una colaboración",
    imageAlt: "Mary Granero agachada junto a un perro negro en el monte",
    socialsLabel: "Mis redes sociales",
    footStart: "Un espacio para entendernos mejor",
    footEnd: "Personas, perros y gatos",
    scrollLabel: "Descubrir sobre mí",
  },
  about: {
    title: "Detrás de cada comportamiento, hay algo que comprender.",
    cta: "Mira cómo puedo ayudarte",
    photos: {
      label: "Fotografías de mi trabajo",
      previous: "Fotografía anterior",
      next: "Fotografía siguiente",
      pause: "Detener el pase automático",
      play: "Reanudar el pase automático",
      position: "{current} de {total}",
      // Announced by screen readers instead of the generic "group".
      carousel: "carrusel",
      slide: "fotografía",
      alt: {
        "with-dog":
          "Mary sonríe junto a un perro de pelo largo castaño y blanco",
        "shelter-walk":
          "Paseo con correa de un perro negro frente a unos cheniles",
        "event-group":
          "Foto de grupo con una treintena de personas en un evento",
        "awards-group":
          "Foto de grupo de catorce personas con acreditación ante el panel de Edu-Con España 2026, Premios Educadores Digitales",
        "book-signature":
          "Mary saca la lengua y muestra su libro «Lo que la ciencia sabe de tu gato» en un puesto de libros",
        "wellbeing-conference":
          "Mary sentada ante un portátil y un micrófono en una charla al aire libre, con la portada de su libro proyectada detrás",
        "with-cat":
          "Primer plano de un gato atigrado y blanco de ojos ámbar, con Mary asomando tras él",
      } satisfies Record<AboutPhotoId, string>,
    },
    paragraphs: [
      "Mi pasión por la ciencia me llevó a graduarme en biología en la Universidad de Murcia. Allí descubrí mi verdadera vocación: el **comportamiento animal**, lo que me llevó a cursar un Máster en Etología Aplicada e Intervención Asistida con Animales.",
      "Fue durante el máster cuando me di cuenta de que yo no quería trabajar con animales, sino para ellos. Por eso me especialicé en bienestar animal y durante las prácticas del máster ayudé a implementar planes de enriquecimiento ambiental en un centro de recuperación de especies para mejorar su calidad de vida.",
      "Mi primera oportunidad laboral fue en una residencia canina mejorando el bienestar de los perros del centro y tratando problemas de conducta a domicilio. A raíz de esta experiencia entré en contacto con el mundo de las mascotas y me formé como Auxiliar Técnico Veterinario y empecé a colaborar con una protectora tratando problemas de conducta de perros y gatos para conseguir facilitar sus adopciones y mejorar su calidad de vida.",
      "En paralelo comencé a divulgar sobre comportamiento animal en general y más tarde sobre perros y gatos como respuesta a la falta de información basada en evidencia que encontramos por redes. Esto me dio la oportunidad de publicar un libro sobre etología felina titulado «Lo que la ciencia sabe de tu gato».",
      "Actualmente sigo ayudando a familias multiespecie a mejorar su convivencia y trato de realizar una divulgación rigurosa en redes para competir con la desinformación.",
    ],
  },
  services: {
    title: "Servicios de etología.",
    note: "Consultas online y presenciales en la Región de Murcia. Para casos especiales, puedo desplazarme a la Comunidad Valenciana y Andalucía; también al resto de España, con un coste de desplazamiento mayor. Consulta disponibilidad y presupuesto según el destino.",
    items: [
      {
        id: "canine" as ServiceId,
        imageAlt: "Tres perros sentados sobre el césped de un parque",
        title: "Etología canina",
        description:
          "Asesoramiento sobre problemas de comportamiento, bienestar y convivencia.",
        topics: [
          "Miedos e inseguridad",
          "Problemas de convivencia",
          "Conductas relacionadas con la separación",
          "Reactividad",
          "Enriquecimiento ambiental",
          "Adaptación y cambios en el entorno",
        ],
        tag: "Consultar por mi perro",
      },
      {
        id: "feline" as ServiceId,
        imageAlt: "Gata tricolor tumbada en el brazo de un sofá",
        title: "Etología felina",
        description:
          "Asesoramiento sobre problemas de comportamiento, bienestar y convivencia.",
        topics: [
          "Eliminación inadecuada",
          "Conflictos entre gatos",
          "Estrés y cambios ambientales",
          "Enriquecimiento ambiental",
          "Adaptación al hogar",
          "Problemas relacionados con el bienestar y la convivencia",
        ],
        tag: "Consultar por mi gato",
      },
      {
        id: "shelters" as ServiceId,
        imageAlt: "Dos pastores alemanes en un chenil",
        title: "Asesoramiento a protectoras",
        description:
          "Experiencia en enriquecimiento ambiental, protocolos de manejo y asesoramiento para protectoras y residencias caninas.",
        topics: [] as string[],
        tag: "Para protectoras",
      },
    ],
  },
  outreach: {
    title: "Divulgación.",
    socialsTitle: "Redes",
    booksTitle: "Libro",
    pressTitle: "Prensa",
    bookCta: "Consigue tu ejemplar",
    printEdition: (pages: number) => `${pages} páginas · Edición impresa`,
    coverAlt: (title: string, author: string) =>
      `Portada de ${title}, de ${author}`,
  },
  socials: {
    instagram: "Comportamiento y bienestar animal con Wild Behavior",
    tiktok: "Divulgación sobre perros, gatos y otros animales",
    youtube: "Vídeos para explorar la etología",
    facebook: "La comunidad de Wild Behavior",
    x: "Etología y conversación sobre comportamiento animal",
  } satisfies Record<SocialId, string>,
  books: {
    "cat-science":
      "Una guía para entender a los gatos desde la evidencia científica. Mary reúne conocimientos sobre comunicación, comportamiento y necesidades felinas para revisar mitos habituales y ayudar a mejorar su bienestar y la convivencia en casa.",
  } satisfies Record<BookId, string>,
  press: {
    "muy-interesante": "Lectura exclusiva de un capítulo del libro",
    "20-minutos": "Noticia sobre la publicación del libro",
    "vanguardia-maullan": "«Los gatos casi nunca maúllan entre ellos»",
    "national-geographic": "«Ozempic para gatos»",
    "vanguardia-reconciliacion":
      "«Los gatos no tienen herramientas de reconciliación»",
    tvnoticias:
      "«La relación entre humanos y gatos no comenzó con adiestramiento ni cría selectiva»",
  } satisfies Record<PressId, string>,
  collaborations: {
    title: "Las buenas ideas empiezan con una conversación.",
    description:
      "Si representas a un medio, una editorial, una marca o una entidad y tienes una propuesta, este es tu punto de encuentro.",
    tags: [
      "Prensa y podcasts",
      "Charlas y eventos",
      "Proyectos editoriales",
      "Colaboraciones",
    ],
    cta: "Presentar una propuesta",
  },
  contact: {
    title: "Cuéntame qué tienes en mente.",
    description:
      "Para una consulta online o presencial (en la Región de Murcia), un proyecto, una charla o cualquier idea que se te ocurra, contacta conmigo y hablamos.",
    privacyNote:
      "El borrador se prepara en tu dispositivo. Cuando envíes el correo, los datos se usarán para gestionar tu solicitud. Consulta los detalles en la",
    privacyLink: "política de privacidad",
    form: {
      label: "Formulario de contacto",
      note: "Los campos con * son obligatorios. Prepararemos un correo para que lo envíes desde tu aplicación; también podrás copiarlo.",
      fields: {
        name: "Nombre",
        email: "Email",
        company: "Empresa u organización",
        phone: "Teléfono",
      },
      optional: "(opcional)",
      reason: "Motivo de contacto",
      reasonPlaceholder: "Selecciona un motivo",
      message: "Tu mensaje",
      messageHelp: "Entre 20 y 4.000 caracteres. No incluyas datos sensibles.",
      privacyAccept: "He leído y acepto la",
      privacyLink: "política de privacidad",
      submit: "Preparar correo",
      status: {
        invalid: "Revisa los campos indicados antes de preparar el correo.",
        ready: "Borrador preparado. Todavía no se ha enviado ningún correo.",
        copied:
          "Borrador copiado. Pégalo en tu correo, revísalo y envíalo desde allí.",
        copyFailed:
          "No se ha podido copiar automáticamente. El borrador está seleccionado para que lo copies manualmente.",
      },
      draft: {
        title: "Tu correo está preparado",
        text: "Ábrelo en tu aplicación, revisa el contenido y pulsa enviar allí. Si no tienes una aplicación configurada, copia el borrador en tu correo habitual.",
        open: "Abrir mi aplicación de correo",
        copy: "Copiar borrador",
        label: "Borrador para copiar",
      },
      noscript:
        "Para usar el formulario, activa JavaScript. También puedes escribir directamente a",
      errors: {
        nameShort: "Escribe tu nombre.",
        emailInvalid: "Escribe un email válido.",
        tooLong: "El texto es demasiado largo.",
        controlChars: "No se permiten caracteres de control.",
        reasonRequired: "Selecciona un motivo de contacto.",
        messageShort: "Escribe un mensaje de al menos 20 caracteres.",
        messageChars: "El mensaje contiene caracteres no permitidos.",
        privacyRequired: "Acepta la política de privacidad.",
      } satisfies Record<ContactError, string>,
      mail: {
        to: "Para",
        subjectLabel: "Asunto",
        subject: "Contacto con Mary Granero",
        name: "Nombre",
        email: "Email de contacto",
        company: "Empresa u organización",
        phone: "Teléfono",
        reason: "Motivo",
        reasons: {
          consulta: "Consulta",
          contratacion: "Contratación",
          evento: "Charla o evento",
          prensa: "Prensa o medios",
          editorial: "Proyecto editorial",
          colaboracion: "Colaboración comercial",
          otro: "Otro",
        } satisfies Record<ContactReason, string>,
      },
    },
  },
  notFound: {
    eyebrow: "Página no encontrada",
    title: "Volvamos a encontrarnos.",
    text: "La dirección que has abierto no existe.",
  },
  llms: {
    contact: "Contacto",
    topics: "Temas",
    contactForm: "Formulario de contacto",
    email: "Correo electrónico",
  },
  account: {
    nav: { signIn: "Entrar", account: "Mi cuenta", pet: "Mi mascota" },
    pages: {
      account: {
        title: "Tu cuenta",
        description:
          "Entra o crea una cuenta para adoptar tu mascota virtual pixelada.",
      },
      verify: {
        title: "Confirmar email",
        description: "Confirma tu email para activar la cuenta.",
      },
      reset: {
        title: "Nueva contraseña",
        description: "Elige una contraseña nueva para tu cuenta.",
      },
      pet: {
        title: "Tu mascota",
        description:
          "Cuida de tu mascota pixelada: dale de comer, juega con ella y vístela.",
      },
    },
    intro:
      "Crea una cuenta para adoptar un perro o un gato pixelado que te acompañe mientras recorres la web.",
    tabs: { label: "Acceso", signIn: "Entrar", signUp: "Crear cuenta" },
    fields: {
      email: "Email",
      password: "Contraseña",
      newPassword: "Contraseña nueva",
      currentPassword: "Contraseña actual",
      displayName: "Tu nombre",
      passwordHint:
        "Al menos 10 caracteres. Una frase de varias palabras es fácil de recordar y difícil de adivinar.",
    },
    consent: {
      privacyBefore: "He leído la ",
      privacyLink: "política de privacidad",
      privacyAfter: ".",
      age: "Tengo 14 años o más.",
    },
    actions: {
      signIn: "Entrar",
      signUp: "Crear cuenta",
      forgot: "¿Has olvidado la contraseña?",
      sendReset: "Enviar enlace",
      backToSignIn: "Volver a entrar",
      resend: "Reenviar email de confirmación",
      signOut: "Cerrar sesión",
      save: "Guardar",
      changePassword: "Cambiar contraseña",
      deleteAccount: "Borrar mi cuenta",
      confirmDelete: "Borrar definitivamente",
      cancel: "Cancelar",
      setPassword: "Guardar contraseña",
      goToAccount: "Ir a mi cuenta",
    },
    messages: {
      checkEmail:
        "Revisa tu correo: te hemos enviado un enlace para confirmar el email. Caduca en 24 horas y puede acabar en la carpeta de spam.",
      resetSent:
        "Si hay una cuenta con ese email, te hemos enviado un enlace para elegir una contraseña nueva. Caduca en una hora.",
      resent:
        "Si la cuenta está pendiente de confirmar, te hemos enviado otro enlace.",
      verifying: "Confirmando tu email…",
      verified: "Email confirmado. Ya has entrado en tu cuenta.",
      resetDone: "Contraseña cambiada. Ya has entrado con la nueva.",
      saved: "Cambios guardados.",
      passwordChanged:
        "Contraseña cambiada. Se han cerrado las sesiones de otros dispositivos.",
      deleted: "Tu cuenta y tu mascota se han borrado.",
      signedOut: "Has cerrado sesión.",
      loading: "Cargando…",
      deleteWarning:
        "Se borrarán tu cuenta y tu mascota. No se puede deshacer. Escribe tu contraseña para confirmarlo.",
    },
    panel: {
      greeting: "Hola, {name}",
      since: "Cuenta creada el {date}",
      profile: "Perfil",
      security: "Contraseña",
      danger: "Borrar la cuenta",
    },
    errors: {
      invalid_field: "Revisa los campos marcados.",
      emailInvalid: "Escribe un email válido.",
      nameRequired: "Escribe tu nombre (hasta 40 caracteres).",
      password_too_short: "La contraseña necesita al menos 10 caracteres.",
      privacyRequired:
        "Para crear la cuenta debes aceptar la política de privacidad.",
      ageRequired: "Para crear la cuenta debes tener 14 años o más.",
      bad_credentials: "El email o la contraseña no son correctos.",
      email_not_verified:
        "Aún no has confirmado tu email. Busca nuestro mensaje o pide que te lo enviemos otra vez.",
      invalid_token:
        "Este enlace ya se ha usado o ha caducado. Pide uno nuevo.",
      too_many_attempts:
        "Demasiados intentos seguidos. Vuelve a probar dentro de {minutes} min.",
      not_signed_in: "Tu sesión ha terminado. Entra de nuevo.",
      nothing_to_change: "No hay cambios que guardar.",
      unavailable:
        "No se puede conectar con el servidor ahora mismo. Inténtalo de nuevo más tarde.",
      server_error:
        "Algo ha fallado en el servidor. Inténtalo de nuevo más tarde.",
      missingToken:
        "Falta el código del enlace. Abre el enlace completo que te enviamos por email.",
    },
  },
  pet: {
    signedOut:
      "Entra en tu cuenta para adoptar y cuidar a tu mascota pixelada.",
    signInLink: "Entrar o crear cuenta",
    accountLink: "Ajustes de la cuenta",
    loading: "Buscando a tu mascota…",
    pets: {
      label: "Tus mascotas",
      adoptAnother: "Adoptar otra",
      adoptTitle: "Adopta otra mascota",
      anotherIntro:
        "Si quieres, puedes tener una segunda mascota. Cada una tiene sus propias necesidades, así que tendrás que cuidar de las dos.",
    },
    species: { dog: "Perro", cat: "Gato" },
    stage: {
      dog: { young: "Cachorro", adult: "Adulto" },
      cat: { young: "Gatito", adult: "Adulto" },
    },
    adopt: {
      intro:
        "Elige un perro o un gato, su raza y su nombre. Empezará siendo un cachorro y, con tus cuidados, se hará adulto en unas dos semanas. La especie y la raza no se pueden cambiar después.",
      species: "¿Perro o gato?",
      breed: "Raza",
      preview: "Vista previa",
      name: "Nombre",
      nameHint: "Hasta 24 caracteres. Podrás cambiarlo cuando quieras.",
      submit: "Adoptar",
      adopted: "¡{name} ya es tu mascota! Con tus cuidados, crecerá.",
    },
    mood: {
      happy: "Se le ve feliz.",
      content: "Está a gusto.",
      sad: "Necesita tus cuidados: se le ve triste.",
    },
    stats: {
      label: "Cómo está",
      satiety: "Comida",
      happiness: "Ánimo",
      energy: "Energía",
    },
    growth: {
      label: "Crecimiento",
      young:
        "{points} de {total} puntos para hacerse adulto. Hoy: {today} de {max}.",
      help: "Crece un punto por cada hora que está bien cuidado, hasta {max} al día.",
      adult: "Es adulto desde el {date}.",
    },
    actions: {
      label: "Cuidados",
      feed: "Dar de comer",
      play: "Jugar",
      pet: "Acariciar",
      rest: "Echar la siesta",
      wait: "Otra vez en {time}",
    },
    done: {
      feed: "{name} ha comido con ganas.",
      play: "{name} se lo ha pasado en grande.",
      pet: "A {name} le encantan tus caricias.",
      rest: "{name} ha dormido una buena siesta.",
    },
    tricks: {
      pause: "Pausar animación",
      resume: "Reanudar animación",
      touch: "Dar mimos a {name}",
      hint: "Toca a {name} para darle mimos o prueba un truco.",
      label: "Trucos sin espera",
      paw: "Dame la pata",
      jump: "¡Salta!",
      chase: "Mariposa",
      brush: "Cepillar",
      reaction: {
        paw: "¡{name} te da la pata!",
        jump: "¡Qué salto, {name}!",
        chase: "{name} sigue a la mariposa.",
        brush: "¡Qué suave está el pelo de {name}!",
        cuddle: "{name} se acurruca contigo.",
      },
    },
    wardrobe: {
      preview: "Así le queda a {name}",
      title: "Personalizar",
      places: { neck: "Cuello", head: "Cabeza", face: "Cara" },
      none: "Nada",
      colour: "Color",
      save: "Guardar cambios",
      saved: "Cambios guardados.",
    },
    walk: {
      label: "Que pasee por la web",
      hint: "Camina por la parte de abajo de la página mientras navegas. Pasa el ratón por encima (o tócala en el móvil) para ver el botón de ocultarla.",
      visit: "Visitar a {name}",
      hide: "Ocultar a {name}",
    },
    errors: {
      cooldown: "{name} aún no lo necesita. Prueba en {time}.",
      too_tired:
        "{name} no tiene energía para jugar. Déjale echar la siesta antes.",
      name: "Escribe un nombre (hasta 24 caracteres).",
      pet_limit: "Ya tienes dos mascotas, que es el máximo.",
    },
  },
  legal,
};
