import type { Dictionary } from "@/content/dictionaries";
import { email, ownerLines } from "./owner";

const owner = ownerLines({
  owner: "Owner",
  taxId: "Tax ID (NIF)",
  address: "Address",
  email: "Email",
  pending: "to be completed",
});
const spanishPrevails =
  "This is a translation for information purposes. In case of discrepancy, the Spanish version prevails.";

export const legal: Dictionary["legal"] = {
  legalNotice: {
    title: "Legal notice",
    description: "Site owner details and terms of use.",
    sections: [
      {
        title: "Site owner",
        paragraphs: [
          "In accordance with article 10 of Spanish Law 34/2002 on information society services and electronic commerce (LSSI-CE), the owner of this website is:",
          ...owner,
        ],
      },
      {
        title: "Terms of use",
        paragraphs: [
          "Access to this site is free of charge and implies acceptance of these terms. Users agree to make appropriate use of the content and not to use it for unlawful purposes.",
          "The information published is for general outreach and does not replace an individual professional assessment.",
        ],
      },
      {
        title: "Intellectual property",
        paragraphs: [
          "The texts, photographs and other content on this site belong to its owner or are used with permission. Reproduction, distribution or public communication without express permission is prohibited, except for uses permitted by law.",
        ],
      },
      {
        title: "External links",
        paragraphs: [
          "This site links to social networks, media outlets and third-party shops. The owner is not responsible for their content or policies, which are governed by their own terms.",
        ],
      },
      {
        title: "User accounts and virtual pet",
        paragraphs: [
          "Accounts are personal, free of charge and for people aged 14 or older. You are responsible for keeping your password safe and for what is done with your account.",
          "The virtual pet is entertainment with no monetary value. The owner may change or withdraw the service, and suspend accounts used abusively or against these terms.",
        ],
      },
      {
        title: "Applicable law",
        paragraphs: [
          "These terms are governed by Spanish law.",
          spanishPrevails,
        ],
      },
    ],
  },
  privacy: {
    title: "Privacy policy",
    description:
      "How the data you send by email, your account data and the visit statistics are handled.",
    sections: [
      { title: "Data controller", paragraphs: owner },
      {
        title: "What data is processed and why",
        paragraphs: [
          "The contact form neither sends nor stores any data: it prepares a draft on your device. Only when you send the email from your own app is the data you include received (name, email, phone, organisation and message).",
          "It is used solely to answer your enquiry or proposal and, where applicable, to provide the service you request. It is never used for advertising.",
        ],
      },
      {
        title: "User account and virtual pet",
        paragraphs: [
          "If you create an account, your email, the name you choose, your password (stored only as an encrypted digest it cannot be recovered from), the sign-up date and your virtual pet's data are processed: species, breed, name, accessories and state. They are used only to give you access, send you the account emails (confirmation and password changes) and keep your pet. They are never used for advertising.",
          "The legal basis is providing the service you ask for when you create the account (art. 6.1.b GDPR). To protect it from unauthorised access, sign-in attempts are counted for a short time, with the IP address or email irreversibly encrypted, and those records are deleted after 24 hours (legitimate interest, art. 6.1.f GDPR).",
          "The data is kept while you keep the account. You can delete it at any time from “Your account”, and your pet is deleted with it. Accounts that are never confirmed are removed after 7 days. Accounts are for people aged 14 or older.",
        ],
      },
      {
        title: "Visit statistics",
        paragraphs: [
          "Umami, a cookieless analytics tool, is used to know how many people visit the site and which pages they read. It records aggregated data: page visited, referring site, country, device type, browser and operating system. It does not keep your IP address, sets no cookies, stores nothing on your device and cannot identify you or follow you across sites.",
          "If your browser has “Do Not Track” enabled, your visit is not recorded. The legal basis is the legitimate interest in knowing how the site is used in order to improve it (art. 6.1.f GDPR).",
        ],
      },
      {
        title: "Legal basis",
        paragraphs: [
          "Taking steps at your request prior to entering into a contract when you ask for a service (art. 6.1.b GDPR) and your consent when you write about anything else (art. 6.1.a GDPR), which you may withdraw at any time.",
        ],
      },
      {
        title: "Retention",
        paragraphs: [
          "Data is kept for as long as needed to handle your request and, afterwards, for the legal periods during which liabilities may arise.",
        ],
      },
      {
        title: "Recipients",
        paragraphs: [
          "No data is shared with third parties unless required by law. The web hosting (Hostinger), email (Google) and visit statistics (Umami) providers act as data processors. Google may process data outside the European Economic Area with the safeguards set out in the GDPR, such as the EU-US Data Privacy Framework.",
        ],
      },
      {
        title: "Your rights",
        paragraphs: [
          `You can exercise your rights of access, rectification, erasure, objection, restriction of processing and portability by writing to ${email}. If you believe they have not been properly addressed, you can lodge a complaint with the Spanish Data Protection Agency (www.aepd.es).`,
          spanishPrevails,
        ],
      },
    ],
  },
  cookies: {
    title: "Cookie policy",
    description: "Information about the use of cookies on this site.",
    sections: [
      {
        title: "Use of cookies",
        paragraphs: [
          "This site does not use its own or third-party cookies for analytics, advertising or personalisation. That is why no cookie banner is shown.",
          "Only technical cookies strictly necessary for the hosting to work might be used, which are exempt from consent under article 22.2 of the LSSI-CE.",
        ],
      },
      {
        title: "Account cookies",
        paragraphs: [
          "Only when you sign in to your account, two first-party technical cookies are set: “__Host-sid”, which keeps you signed in for 30 days or until you sign out, and “pet”, which holds no data and only tells the pages that a session is open so they can show your pet.",
          "They are strictly necessary for the service you ask for and are exempt from consent under article 22.2 of the LSSI-CE. They are deleted when you sign out or delete the account.",
        ],
      },
      {
        title: "Cookieless visit statistics",
        paragraphs: [
          "Visits are counted with Umami, which uses no cookies and stores nothing in your browser. More details in the privacy policy.",
        ],
      },
      {
        title: "Language preference",
        paragraphs: [
          "If you change the language with the selector, your browser stores that choice (local storage, key “lang”) to show you the same language on your next visit. It is a preference you request, it does not identify anyone, it is never sent to any server and it is exempt from consent under article 22.2 of the LSSI-CE. You can delete it from your browser settings.",
        ],
      },
      {
        title: "Links to other sites",
        paragraphs: [
          "When you follow a link to social networks, media outlets or shops, those sites may set their own cookies, governed by their policies.",
          spanishPrevails,
        ],
      },
    ],
  },
};
