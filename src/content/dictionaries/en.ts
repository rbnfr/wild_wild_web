import type { ServiceId } from "@/content/site";
import type { Dictionary } from "./index";
import { legal } from "@/content/legal/en";

export const en: Dictionary = {
  seo: {
    title: "Mary Granero | Biologist and dog and cat ethologist",
    description:
      "Mary Granero, biologist, dog and cat ethologist and science communicator at Wild Behavior. Author of Lo que la ciencia sabe de tu gato.",
    profession: "Biologist and dog and cat ethologist",
    ogTagline: "Ethology · Dogs and cats",
  },
  common: {
    skipLink: "Skip to content",
    newTab: "(opens in a new tab)",
    backHome: "Back to home",
    language: "Language",
  },
  header: {
    tagline: "Ethology and living together",
    navLabel: "Main navigation",
    menu: "Menu",
    close: "Close",
    cta: "Let’s talk",
    nav: {
      about: "About me",
      services: "Services",
      outreach: "Outreach",
      collaborations: "Collaborations",
    },
  },
  footer: {
    socialsLabel: "Social media",
    legalLabel: "Legal information",
    links: {
      legalNotice: "Legal notice",
      privacy: "Privacy",
      cookies: "Cookies",
    },
    snow: {
      stop: "Stop the snow",
      start: "Let it snow",
    },
  },
  hero: {
    label: "Ethology · Outreach · Pets",
    title: "Understanding them changes how we live together.",
    description:
      "I help multispecies families live together in harmony. Getting to know our furry companions through scientific evidence helps us give them what they need, improving their wellbeing and our life together.",
    primary: "Tell me about your case",
    secondary: "Propose a collaboration",
    imageAlt:
      "Mary Granero crouching beside a black and tan dog in the countryside",
    socialsLabel: "My social media",
    footStart: "A space to understand each other better",
    footEnd: "People, dogs and cats",
    scrollLabel: "Discover more about me",
  },
  about: {
    title: "Behind every behaviour, there is something to understand.",
    cta: "See how I can help",
    photos: {
      label: "Photographs of my work",
      previous: "Previous photograph",
      next: "Next photograph",
      pause: "Stop the automatic slideshow",
      play: "Resume the automatic slideshow",
      position: "{current} of {total}",
      carousel: "carousel",
      slide: "photograph",
      alt: {
        "with-dog": "Mary smiles beside a long-haired brown and white dog",
        "shelter-walk":
          "Walking a black and tan dog on a lead in front of some kennels",
        "event-group": "Group photo of about thirty people at an event",
        "awards-group":
          "Group photo of fourteen badge-wearing people in front of the Edu-Con España 2026 Digital Educators Awards backdrop",
        "book-signature":
          "Mary sticks her tongue out and holds up her book «Lo que la ciencia sabe de tu gato» at a bookstall",
        "wellbeing-conference":
          "Mary seated at a laptop and microphone during an outdoor talk, with her book cover projected behind her",
        "with-cat":
          "Close-up of a tabby and white cat with amber eyes, with Mary peeking out behind it",
      },
    },
    paragraphs: [
      "My passion for science led me to a degree in biology at the University of Murcia. There I found my true calling, **animal behaviour**, which led me to a Master’s in Applied Ethology and Animal-Assisted Intervention.",
      "It was during the master’s that I realised I didn’t want to work with animals, but for them. So I specialised in animal welfare, and during my master’s placement I helped implement environmental enrichment plans at a wildlife recovery centre to improve the animals’ quality of life.",
      "My first job was at a dog boarding centre, improving the welfare of the dogs there and treating behaviour problems in people’s homes. Through this experience I came into contact with the world of pets: I trained as a veterinary technician and began working with an animal shelter, treating behaviour problems in dogs and cats to make their adoption easier and improve their quality of life.",
      "At the same time I began sharing science about animal behaviour in general, and later about dogs and cats, in response to the lack of evidence-based information on social media. This gave me the opportunity to publish a book on feline ethology, «Lo que la ciencia sabe de tu gato» (What science knows about your cat).",
      "Today I keep helping multispecies families live better together, and I try to share rigorous science on social media to counter misinformation.",
    ],
  },
  services: {
    title: "Ethology services.",
    note: "Online consultations, and in-person consultations in the Region of Murcia. For special cases I can travel to the Valencia region and Andalusia, and to the rest of Spain at a higher travel cost. Ask about availability and pricing for your location.",
    items: [
      {
        id: "canine" as ServiceId,
        imageAlt: "Three dogs sitting on the grass in a park",
        title: "Dog ethology",
        description:
          "Advice on behaviour problems, welfare and living together.",
        topics: [
          "Fears and insecurity",
          "Problems living together",
          "Separation-related behaviours",
          "Reactivity",
          "Environmental enrichment",
          "Adapting to changes in their environment",
        ],
        tag: "Ask about my dog",
      },
      {
        id: "feline" as ServiceId,
        imageAlt: "Calico cat lying on the arm of a sofa",
        title: "Cat ethology",
        description:
          "Advice on behaviour problems, welfare and living together.",
        topics: [
          "House soiling",
          "Conflicts between cats",
          "Stress and environmental changes",
          "Environmental enrichment",
          "Settling into a new home",
          "Welfare and living-together issues",
        ],
        tag: "Ask about my cat",
      },
      {
        id: "shelters" as ServiceId,
        imageAlt: "Two German shepherds in a kennel",
        title: "Advice for animal shelters",
        description:
          "Experience in environmental enrichment, handling protocols and advice for animal shelters and dog boarding centres.",
        topics: [],
        tag: "For shelters",
      },
    ],
  },
  outreach: {
    title: "Outreach.",
    socialsTitle: "Social media",
    booksTitle: "Book (in Spanish)",
    pressTitle: "Press (in Spanish)",
    bookCta: "Get your copy",
    printEdition: (pages: number) => `${pages} pages · Print edition`,
    coverAlt: (title: string, author: string) =>
      `Cover of ${title}, by ${author}`,
  },
  socials: {
    instagram: "Animal behaviour and welfare with Wild Behavior",
    tiktok: "Science about dogs, cats and other animals",
    youtube: "Videos to explore ethology",
    facebook: "The Wild Behavior community",
    x: "Ethology and conversation about animal behaviour",
  },
  books: {
    "cat-science":
      "A guide to understanding cats through scientific evidence. Mary brings together what we know about feline communication, behaviour and needs to review common myths and help improve their welfare and life together at home.",
  },
  press: {
    "muy-interesante": "Exclusive reading of a chapter from the book",
    "20-minutos": "News on the book’s publication",
    "vanguardia-maullan": "“Cats almost never meow at each other”",
    "national-geographic": "“Ozempic for cats”",
    "vanguardia-reconciliacion": "“Cats have no tools for reconciliation”",
    tvnoticias:
      "“The relationship between humans and cats did not begin with training or selective breeding”",
  },
  collaborations: {
    title: "Good ideas start with a conversation.",
    description:
      "If you represent a media outlet, a publisher, a brand or an organisation and have a proposal, this is where we meet.",
    tags: [
      "Press and podcasts",
      "Talks and events",
      "Publishing projects",
      "Collaborations",
    ],
    cta: "Send a proposal",
  },
  contact: {
    title: "Tell me what you have in mind.",
    description:
      "For an online consultation or an in-person one (in the Region of Murcia), a project, a talk or any idea you may have, get in touch and let’s talk.",
    privacyNote:
      "The draft is prepared on your device. When you send the email, your data will be used to handle your request. See the details in the",
    privacyLink: "privacy policy",
    form: {
      label: "Contact form",
      note: "Fields marked with * are required. We’ll prepare an email for you to send from your own app; you can also copy it.",
      fields: {
        name: "Name",
        email: "Email",
        company: "Company or organisation",
        phone: "Phone",
      },
      optional: "(optional)",
      reason: "Reason for contact",
      reasonPlaceholder: "Choose a reason",
      message: "Your message",
      messageHelp:
        "Between 20 and 4,000 characters. Please don’t include sensitive data.",
      privacyAccept: "I have read and accept the",
      privacyLink: "privacy policy",
      submit: "Prepare email",
      status: {
        invalid:
          "Please check the highlighted fields before preparing the email.",
        ready: "Draft ready. No email has been sent yet.",
        copied:
          "Draft copied. Paste it into your email, review it and send it from there.",
        copyFailed:
          "The draft couldn’t be copied automatically. It is selected so you can copy it manually.",
      },
      draft: {
        title: "Your email is ready",
        text: "Open it in your app, review the content and press send there. If you don’t have an email app set up, copy the draft into your usual email.",
        open: "Open my email app",
        copy: "Copy draft",
        label: "Draft to copy",
      },
      noscript:
        "To use the form, please enable JavaScript. You can also write directly to",
      errors: {
        nameShort: "Please enter your name.",
        emailInvalid: "Please enter a valid email.",
        tooLong: "The text is too long.",
        controlChars: "Control characters are not allowed.",
        reasonRequired: "Please choose a reason for contact.",
        messageShort: "Please write a message of at least 20 characters.",
        messageChars: "The message contains characters that are not allowed.",
        privacyRequired: "Please accept the privacy policy.",
      },
      mail: {
        to: "To",
        subjectLabel: "Subject",
        subject: "Contact with Mary Granero",
        name: "Name",
        email: "Contact email",
        company: "Company or organisation",
        phone: "Phone",
        reason: "Reason",
        reasons: {
          consulta: "Consultation",
          contratacion: "Hiring",
          evento: "Talk or event",
          prensa: "Press or media",
          editorial: "Publishing project",
          colaboracion: "Brand collaboration",
          otro: "Other",
        },
      },
    },
  },
  notFound: {
    eyebrow: "Page not found",
    title: "Let’s find our way back.",
    text: "The address you opened doesn’t exist.",
  },
  llms: {
    contact: "Contact",
    topics: "Topics",
    contactForm: "Contact form",
    email: "Email",
  },
  account: {
    nav: { signIn: "Sign in", account: "My account", pet: "My pet" },
    pages: {
      account: {
        title: "Your account",
        description:
          "Sign in or create an account to adopt your pixel-art virtual pet.",
      },
      verify: {
        title: "Confirm email",
        description: "Confirm your email to activate the account.",
      },
      reset: {
        title: "New password",
        description: "Choose a new password for your account.",
      },
      pet: {
        title: "Your pet",
        description:
          "Look after your pixel-art pet: feed it, play with it and dress it up.",
      },
    },
    intro:
      "Create an account to adopt a pixel-art dog or cat that keeps you company while you browse the site.",
    tabs: { label: "Access", signIn: "Sign in", signUp: "Create account" },
    fields: {
      email: "Email",
      password: "Password",
      newPassword: "New password",
      currentPassword: "Current password",
      displayName: "Your name",
      passwordHint:
        "At least 10 characters. A phrase of a few words is easy to remember and hard to guess.",
    },
    consent: {
      privacyBefore: "I have read the ",
      privacyLink: "privacy policy",
      privacyAfter: ".",
      age: "I am 14 or older.",
    },
    actions: {
      signIn: "Sign in",
      signUp: "Create account",
      forgot: "Forgot your password?",
      sendReset: "Send link",
      backToSignIn: "Back to sign in",
      resend: "Resend confirmation email",
      signOut: "Sign out",
      save: "Save",
      changePassword: "Change password",
      deleteAccount: "Delete my account",
      confirmDelete: "Delete permanently",
      cancel: "Cancel",
      setPassword: "Save password",
      goToAccount: "Go to my account",
    },
    messages: {
      checkEmail:
        "Check your inbox: we sent you a link to confirm your email. It expires in 24 hours and may land in your spam folder.",
      resetSent:
        "If there is an account with that email, we sent you a link to choose a new password. It expires in one hour.",
      resent:
        "If the account is waiting for confirmation, we sent you another link.",
      verifying: "Confirming your email…",
      verified: "Email confirmed. You are now signed in.",
      resetDone: "Password changed. You are signed in with the new one.",
      saved: "Changes saved.",
      passwordChanged:
        "Password changed. Sessions on other devices have been signed out.",
      deleted: "Your account and your pet have been deleted.",
      signedOut: "You have signed out.",
      loading: "Loading…",
      deleteWarning:
        "Your account and your pet will be deleted. This cannot be undone. Type your password to confirm.",
    },
    panel: {
      greeting: "Hi, {name}",
      since: "Account created on {date}",
      profile: "Profile",
      security: "Password",
      danger: "Delete account",
    },
    errors: {
      invalid_field: "Check the highlighted fields.",
      emailInvalid: "Enter a valid email.",
      nameRequired: "Enter your name (up to 40 characters).",
      password_too_short: "The password needs at least 10 characters.",
      privacyRequired:
        "To create the account you must accept the privacy policy.",
      ageRequired: "To create the account you must be 14 or older.",
      bad_credentials: "The email or password is not correct.",
      email_not_verified:
        "You have not confirmed your email yet. Look for our message or ask us to send it again.",
      invalid_token:
        "This link has already been used or has expired. Ask for a new one.",
      too_many_attempts:
        "Too many attempts in a row. Try again in {minutes} min.",
      not_signed_in: "Your session has ended. Sign in again.",
      nothing_to_change: "There is nothing to save.",
      unavailable: "The server cannot be reached right now. Try again later.",
      server_error: "Something went wrong on the server. Try again later.",
      missingToken:
        "The link code is missing. Open the full link we sent you by email.",
    },
  },
  pet: {
    signedOut: "Sign in to adopt and look after your pixel-art pet.",
    signInLink: "Sign in or create an account",
    accountLink: "Account settings",
    loading: "Looking for your pet…",
    pets: {
      label: "Your pets",
      adoptAnother: "Adopt another",
      adoptTitle: "Adopt another pet",
      anotherIntro:
        "You can have a second pet if you like. Each one has its own needs, so you will look after both.",
    },
    species: { dog: "Dog", cat: "Cat" },
    stage: {
      dog: { young: "Puppy", adult: "Adult" },
      cat: { young: "Kitten", adult: "Adult" },
    },
    adopt: {
      intro:
        "Choose a dog or a cat, its breed and its name. It starts as a puppy or kitten and, with your care, grows up in about two weeks. Species and breed cannot be changed later.",
      species: "Dog or cat?",
      breed: "Breed",
      preview: "Preview",
      name: "Name",
      nameHint: "Up to 24 characters. You can change it whenever you like.",
      submit: "Adopt",
      adopted: "{name} is your pet now! With your care, it will grow.",
    },
    mood: {
      happy: "Looking happy.",
      content: "Feeling fine.",
      sad: "Needs your care: looking sad.",
    },
    stats: {
      label: "How it is doing",
      satiety: "Food",
      happiness: "Mood",
      energy: "Energy",
    },
    growth: {
      label: "Growth",
      young: "{points} of {total} points to grow up. Today: {today} of {max}.",
      help: "It grows a point for every hour it is well cared for, up to {max} a day.",
      adult: "Grown up since {date}.",
    },
    actions: {
      label: "Care",
      feed: "Feed",
      play: "Play",
      pet: "Pet",
      rest: "Take a nap",
      wait: "Again in {time}",
    },
    done: {
      feed: "{name} enjoyed that meal.",
      play: "{name} had a great time.",
      pet: "{name} loves being petted.",
      rest: "{name} had a good nap.",
    },
    tricks: {
      pause: "Pause animation",
      resume: "Resume animation",
      touch: "Cuddle {name}",
      hint: "Tap {name} for a cuddle or try a trick.",
      label: "Tricks you can repeat anytime",
      paw: "Shake paws",
      jump: "Jump!",
      chase: "Butterfly",
      brush: "Brush",
      reaction: {
        paw: "{name} gives you a paw!",
        jump: "Great jump, {name}!",
        chase: "{name} follows the butterfly.",
        brush: "{name} has such soft fur!",
        cuddle: "{name} snuggles up to you.",
      },
    },
    wardrobe: {
      preview: "How it looks on {name}",
      title: "Customise",
      places: { neck: "Neck", head: "Head", face: "Face" },
      none: "Nothing",
      colour: "Colour",
      save: "Save changes",
      saved: "Changes saved.",
    },
    walk: {
      label: "Walk around the site",
      hint: "It walks along the bottom of the page while you browse. Point at it (or tap it on a phone) to show the button that hides it.",
      visit: "Visit {name}",
      hide: "Hide {name}",
    },
    errors: {
      cooldown: "{name} doesn't need that yet. Try again in {time}.",
      too_tired: "{name} is too tired to play. Let it take a nap first.",
      name: "Write a name (up to 24 characters).",
      pet_limit: "You already have two pets, which is the most you can have.",
    },
  },
  legal,
};
