"use client";
import {
  useEffect,
  type ReactNode,
  useId,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";
import type { Dictionary } from "@/content/dictionaries";
import type { Locale } from "@/i18n/config";
import { api } from "@/lib/account/api";
import { notifySessionChange, useSignedIn } from "@/lib/account/session-store";
import {
  FRAME_DURATIONS,
  ACCESSORIES,
  ACCESSORY_COLOURS,
  ACCESSORY_COLOUR_NAMES,
  BREEDS,
  breedsOf,
  pixelScale,
  SPECIES,
  type Accessory,
  type AccessoryColour,
  type AccessoryKind,
  type AccessoryPlace,
  type AnimationName,
  type BreedId,
  type Species,
} from "@/lib/pet";
import {
  ACCESSORY_PLACES,
  announcePets,
  CARE_ACTIONS,
  fill,
  formatWait,
  kindsFor,
  MAX_PETS,
  PET_NAME_MAX,
  petPath,
  STAT_NAMES,
  type ApiPet,
  type CareAction,
} from "@/lib/pet/client";
import {
  errorNotice,
  Field,
  StatusMessage,
  type AccountTexts,
  type Notice,
} from "@/components/account/shared";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { PetSprite } from "./pet-sprite";

type PetTexts = Dictionary["pet"];
/** Each pet with the time it was fetched, which its cooldowns count from. */
type Loaded = { pet: ApiPet; at: number }[];

// Screen pixels per art pixel for a medium breed; small breeds come out a
// step smaller, big ones a step bigger.
const STAGE_SCALE = 4;
const CARD_SCALE = 2;
const REACTIONS: Record<CareAction, AnimationName> = {
  feed: "eat",
  play: "play",
  pet: "cuddle",
  rest: "sleep",
};

const tricks = ["paw", "jump", "chase", "brush"] as const;
type Trick = (typeof tricks)[number] | "cuddle";
function Stage({
  t,
  children,
}: {
  t: PetTexts;
  children: (paused: boolean) => ReactNode;
}) {
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const title = paused ? t.tricks.resume : t.tricks.pause;
  return (
    <div className="pet-stage">
      {children(paused)}
      {!reduced && (
        <button
          type="button"
          className="pet-pause"
          aria-label={title}
          title={title}
          onClick={() => setPaused(!paused)}
        >
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path d={paused ? "M3 1L15 8L3 15Z" : "M3 2h4v12H3zM9 2h4v12H9z"} />
          </svg>
        </button>
      )}
    </div>
  );
}

/**
 * /mascota: adopt a pet, then look after it, and a second one if the reader
 * wants. Like the account page, it is the same static HTML for everyone and
 * loads the pets from /api/pets.
 */
export function PetPage({
  lang,
  t,
  account,
  accountHref,
}: {
  lang: Locale;
  t: PetTexts;
  account: AccountTexts;
  accountHref: string;
}) {
  const hinted = useSignedIn();
  const [loaded, setLoaded] = useState<Loaded | undefined>();
  // The pet on show, or the adoption form for a second one.
  const [chosen, setChosen] = useState<number | "adopt" | null>(null);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    if (!hinted) return;
    let live = true;
    const load = () =>
      api<{ pets: ApiPet[] }>("GET", "/api/pets").then((result) => {
        if (!live) return;
        const at = Date.now();
        if (result.ok) setLoaded(result.data.pets.map((pet) => ({ pet, at })));
        else if (result.error === "not_signed_in") notifySessionChange();
        else setNotice(errorNotice(account, result));
      });
    load();
    // Needs change with time: refresh when the reader comes back to the tab.
    const refresh = () => {
      if (document.visibilityState === "visible") load();
    };
    document.addEventListener("visibilitychange", refresh);
    return () => {
      live = false;
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [hinted, account]);

  const save = (next: Loaded) => {
    setLoaded(next);
    announcePets(next.map((entry) => entry.pet));
  };
  const update = (pet: ApiPet, message?: string) => {
    const at = Date.now();
    save(
      (loaded ?? []).map((entry) =>
        entry.pet.id === pet.id ? { pet, at } : entry,
      ),
    );
    if (message) setNotice({ tone: "info", text: message });
  };
  const adopted = (pet: ApiPet) => {
    save([...(loaded ?? []), { pet, at: Date.now() }]);
    setChosen(pet.id);
    // The form was long: show the new pet from the top.
    window.scrollTo({ top: 0 });
    setNotice({
      tone: "info",
      text: fill(t.adopt.adopted, { name: pet.name }),
    });
  };
  const choose = (next: number | "adopt") => {
    setChosen(next);
    setNotice(null);
  };

  const pets = hinted ? (loaded ?? []) : [];
  const adopting =
    pets.length === 0 || (chosen === "adopt" && pets.length < MAX_PETS);
  const current = adopting
    ? null
    : (pets.find((entry) => entry.pet.id === chosen) ?? pets[0]!);
  const title = current
    ? current.pet.name
    : pets.length > 0
      ? t.pets.adoptTitle
      : account.pages.pet.title;
  return (
    <article className="container pet-page">
      {hinted && pets.length > 0 && (
        <nav className="pet-switcher" aria-label={t.pets.label}>
          <ul>
            {pets.map(({ pet }) => (
              <li key={pet.id}>
                <button
                  type="button"
                  aria-pressed={current?.pet.id === pet.id}
                  onClick={() => choose(pet.id)}
                >
                  <PetSprite
                    look={pet}
                    animation={pet.mood === "sad" ? "sad" : "sit"}
                    still
                    scale={2}
                    width={56}
                    height={56}
                  />
                  <span>{pet.name}</span>
                </button>
              </li>
            ))}
            {pets.length < MAX_PETS && (
              <li>
                <button
                  type="button"
                  className="pet-switcher-adopt"
                  aria-pressed={adopting}
                  onClick={() => choose("adopt")}
                >
                  <span aria-hidden="true" className="pet-switcher-plus">
                    +
                  </span>
                  <span>{t.pets.adoptAnother}</span>
                </button>
              </li>
            )}
          </ul>
        </nav>
      )}
      <h1>{title}</h1>
      {!hinted ? (
        <div className="pet-signed-out">
          <p>{t.signedOut}</p>
          <a className="button" href={accountHref}>
            {t.signInLink}
          </a>
        </div>
      ) : loaded === undefined ? (
        <>
          <p className="account-loading">{t.loading}</p>
          <StatusMessage notice={notice} />
        </>
      ) : current === null ? (
        <AdoptForm
          lang={lang}
          t={t}
          account={account}
          another={pets.length > 0}
          onAdopted={adopted}
        />
      ) : (
        <PetSpace
          key={current.pet.id}
          lang={lang}
          t={t}
          account={account}
          pet={current.pet}
          at={current.at}
          notice={notice}
          onNotice={setNotice}
          onUpdate={update}
        />
      )}
      {hinted && (
        <p className="pet-account-link">
          <a className="text-link" href={accountHref}>
            {t.accountLink}
          </a>
        </p>
      )}
    </article>
  );
}

function AdoptForm({
  lang,
  t,
  account,
  another,
  onAdopted,
}: {
  lang: Locale;
  t: PetTexts;
  account: AccountTexts;
  /** Adopting a second pet next to the first. */
  another: boolean;
  onAdopted: (pet: ApiPet) => void;
}) {
  const [species, setSpecies] = useState<Species>("dog");
  const [breed, setBreed] = useState<BreedId>("labrador");
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [invalidName, setInvalidName] = useState(false);

  const chooseSpecies = (next: Species) => {
    setSpecies(next);
    setBreed(breedsOf(next)[0]!.id);
  };

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "");
    setBusy(true);
    setNotice(null);
    const result = await api<{ pet: ApiPet }>("POST", "/api/pets", {
      species,
      breed,
      name,
    });
    setBusy(false);
    if (result.ok) return onAdopted(result.data.pet);
    const nameError = result.field === "name";
    setInvalidName(nameError);
    if (result.error === "pet_limit")
      setNotice({ tone: "error", text: t.errors.pet_limit });
    else if (nameError) setNotice({ tone: "error", text: t.errors.name });
    else setNotice(errorNotice(account, result));
  }

  const look = { species, breed, stage: "young" } as const;
  return (
    <div className="pet-adopt">
      {another && <p className="account-intro">{t.pets.anotherIntro}</p>}
      <p className="account-intro">{t.adopt.intro}</p>
      <form className="account-form pet-adopt-form" onSubmit={submit}>
        <fieldset className="pet-choice">
          <legend>{t.adopt.species}</legend>
          <div className="pet-choice-grid is-species">
            {SPECIES.map((option) => (
              <label key={option} className="pet-card">
                <input
                  type="radio"
                  name="species"
                  value={option}
                  checked={species === option}
                  onChange={() => chooseSpecies(option)}
                />
                <PetSprite
                  look={{
                    species: option,
                    breed: breedsOf(option)[0]!.id,
                    stage: "young",
                  }}
                  animation="sit"
                  still
                  scale={CARD_SCALE}
                  width={96}
                  height={96}
                />
                <span>{t.species[option]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset className="pet-choice">
          <legend>{t.adopt.breed}</legend>
          <div className="pet-choice-grid">
            {breedsOf(species).map((option) => (
              <label key={option.id} className="pet-card">
                <input
                  type="radio"
                  name="breed"
                  value={option.id}
                  checked={breed === option.id}
                  onChange={() => setBreed(option.id)}
                />
                <PetSprite
                  look={{ species, breed: option.id, stage: "young" }}
                  animation="sit"
                  still
                  scale={CARD_SCALE}
                  width={96}
                  height={96}
                />
                <span>{option.names[lang]}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <figure className="pet-preview">
          <Stage t={t}>
            {(paused) => (
              <PetSprite
                still={paused}
                look={look}
                animation="walk"
                scale={pixelScale(BREEDS[breed], STAGE_SCALE)}
                width={240}
                height={240}
              />
            )}
          </Stage>
          <figcaption>
            {t.adopt.preview}: {BREEDS[breed].names[lang]} ·{" "}
            {t.stage[species].young}
          </figcaption>
        </figure>
        <Field
          label={t.adopt.name}
          hint={t.adopt.nameHint}
          name="name"
          required
          maxLength={PET_NAME_MAX}
          autoComplete="off"
          invalid={invalidName}
        />
        <StatusMessage notice={notice} />
        <button className="button submit-button" disabled={busy}>
          {t.adopt.submit}
        </button>
      </form>
    </div>
  );
}

function PetSpace({
  lang,
  t,
  account,
  pet,
  at,
  notice,
  onNotice,
  onUpdate,
}: {
  lang: Locale;
  t: PetTexts;
  account: AccountTexts;
  pet: ApiPet;
  at: number;
  notice: Notice;
  onNotice: (notice: Notice) => void;
  onUpdate: (pet: ApiPet, message?: string) => void;
}) {
  const [now, setNow] = useState(0);
  const [busy, setBusy] = useState(false);
  const [reaction, setReaction] = useState<{
    animation: AnimationName;
    message?: string;
    id: number;
  } | null>(null);
  function reactTo(animation: AnimationName, message?: string) {
    setReaction((previous) => ({
      animation,
      message,
      id: (previous?.id ?? 0) + 1,
    }));
  }
  function trick(name: Trick) {
    reactTo(name, fill(t.tricks.reaction[name], { name: pet.name }));
  }
  const [wardrobe, setWardrobe] = useState(() => wornByPlace(pet.accessories));
  const breedName = BREEDS[pet.breed].names[lang];
  const stageName = t.stage[pet.species][pet.stage];

  // Cooldowns count down between requests.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 15_000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (!reaction) return;
    const durations: readonly number[] = FRAME_DURATIONS[reaction.animation];
    const loop = durations.reduce((time, ms) => time + ms, 0);
    const timer = setTimeout(
      () => setReaction(null),
      loop < 2000 ? loop * 2 : loop,
    );
    return () => clearTimeout(timer);
  }, [reaction]);

  const waited = Math.max(0, Math.floor((Math.max(now, at) - at) / 1000));
  const remaining = (action: CareAction) =>
    Math.max(0, pet.cooldowns[action] - waited);

  async function act(action: CareAction) {
    setBusy(true);
    const result = await api<{ pet: ApiPet }>(
      "POST",
      `/api/pets/${pet.id}/action`,
      {
        action,
      },
    );
    setBusy(false);
    if (result.ok) {
      reactTo(REACTIONS[action]);
      return onUpdate(
        result.data.pet,
        fill(t.done[action], { name: result.data.pet.name }),
      );
    }
    if (result.error === "cooldown")
      onNotice({
        tone: "error",
        text: fill(t.errors.cooldown, {
          name: pet.name,
          time: formatWait(result.retryAfter ?? 60),
        }),
      });
    else if (result.error === "too_tired")
      onNotice({
        tone: "error",
        text: fill(t.errors.too_tired, { name: pet.name }),
      });
    else {
      if (result.error === "not_signed_in") notifySessionChange();
      onNotice(errorNotice(account, result));
    }
  }

  const idle: AnimationName =
    pet.mood === "sad" ? "sad" : pet.stats.energy < 25 ? "sleep" : "idle";
  const look = {
    species: pet.species,
    breed: pet.breed,
    stage: pet.stage,
    accessories: wornList(wardrobe),
  };

  return (
    <div className="pet-space">
      <section className="pet-hero" aria-label={pet.name}>
        <Stage t={t}>
          {(paused) => (
            <>
              <PetSprite
                key={reaction?.id ?? 0}
                still={paused}
                look={look}
                animation={reaction?.animation ?? idle}
                scale={pixelScale(BREEDS[pet.breed], STAGE_SCALE)}
                width={280}
                height={280}
                label={`${pet.name}: ${breedName}, ${stageName.toLowerCase()}`}
              />
              <button
                type="button"
                className="pet-touch"
                aria-label={fill(t.tricks.touch, { name: pet.name })}
                onClick={() => trick("cuddle")}
              />
            </>
          )}
        </Stage>
        <p className="pet-hint" role="status">
          {reaction?.message ?? fill(t.tricks.hint, { name: pet.name })}
        </p>
        <div className="pet-tricks" role="group" aria-label={t.tricks.label}>
          {tricks.map((name) => (
            <button type="button" key={name} onClick={() => trick(name)}>
              {t.tricks[name]}
            </button>
          ))}
        </div>
        <p className="pet-summary">
          {breedName} · {stageName}
        </p>
        <p className={`pet-mood is-${pet.mood}`}>{t.mood[pet.mood]}</p>
      </section>

      <section aria-labelledby="pet-care" className="pet-panel">
        <h2 id="pet-care">{t.actions.label}</h2>
        <div className="pet-actions">
          {CARE_ACTIONS.map((action) => {
            const wait = remaining(action);
            return (
              <div key={action} className="pet-action">
                <button
                  type="button"
                  className="button button-secondary"
                  disabled={busy || wait > 0}
                  aria-describedby={wait > 0 ? `wait-${action}` : undefined}
                  onClick={() => act(action)}
                >
                  {t.actions[action]}
                </button>
                {wait > 0 && (
                  <span id={`wait-${action}`} className="field-help">
                    {fill(t.actions.wait, { time: formatWait(wait) })}
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <StatusMessage notice={notice} />
      </section>

      <section aria-labelledby="pet-stats" className="pet-panel">
        <h2 id="pet-stats">{t.stats.label}</h2>
        <dl className="pet-stats">
          {STAT_NAMES.map((stat) => (
            <Meter
              key={stat}
              label={t.stats[stat]}
              value={pet.stats[stat]}
              max={100}
              text={`${pet.stats[stat]} %`}
            />
          ))}
        </dl>
        <h2 id="pet-growth">{t.growth.label}</h2>
        {pet.stage === "adult" && pet.adultAt ? (
          <p>
            {fill(t.growth.adult, {
              date: new Intl.DateTimeFormat(lang, { dateStyle: "long" }).format(
                pet.adultAt * 1000,
              ),
            })}
          </p>
        ) : (
          <>
            <dl className="pet-stats">
              <Meter
                label={t.growth.label}
                value={pet.growth.points}
                max={pet.growth.adultAt}
                text={fill(t.growth.young, {
                  points: Math.floor(pet.growth.points),
                  total: pet.growth.adultAt,
                  today: Math.floor(pet.growth.today),
                  max: pet.growth.dailyMax,
                })}
                wide
              />
            </dl>
            <p className="field-help">
              {fill(t.growth.help, { max: pet.growth.dailyMax })}
            </p>
          </>
        )}
      </section>

      <Customise
        lang={lang}
        t={t}
        account={account}
        pet={pet}
        wardrobe={wardrobe}
        onWardrobe={setWardrobe}
        onUpdate={onUpdate}
      />
    </div>
  );
}

/** A labelled native progress bar with its value in words. */
function Meter({
  label,
  value,
  max,
  text,
  wide = false,
}: {
  label: string;
  value: number;
  max: number;
  text: string;
  wide?: boolean;
}) {
  const id = useId();
  return (
    <div className={`pet-meter${wide ? " is-wide" : ""}`}>
      <dt id={`${id}-label`}>{label}</dt>
      <dd>
        <progress
          max={max}
          value={value}
          aria-labelledby={`${id}-label`}
          aria-describedby={`${id}-text`}
        />
        <span id={`${id}-text`}>{text}</span>
      </dd>
    </div>
  );
}

type Wardrobe = Record<AccessoryPlace, Accessory | null>;

const wornByPlace = (accessories: Accessory[]): Wardrobe => {
  const worn: Wardrobe = { neck: null, head: null, face: null };
  for (const item of accessories) worn[ACCESSORIES[item.kind].place] = item;
  return worn;
};
const wornList = (wardrobe: Wardrobe): Accessory[] =>
  ACCESSORY_PLACES.flatMap((place) => wardrobe[place] ?? []);

function Customise({
  lang,
  t,
  account,
  pet,
  wardrobe,
  onWardrobe,
  onUpdate,
}: {
  lang: Locale;
  t: PetTexts;
  account: AccountTexts;
  pet: ApiPet;
  wardrobe: Wardrobe;
  onWardrobe: (next: Wardrobe) => void;
  onUpdate: (pet: ApiPet, message?: string) => void;
}) {
  const [notice, setNotice] = useState<Notice>(null);
  const [busy, setBusy] = useState(false);
  const [invalidName, setInvalidName] = useState(false);
  const walkId = useId();
  // Shown at once; put back if the change cannot be saved.
  const [walking, setWalking] = useState(!pet.walkHidden);

  const wear = (
    place: AccessoryPlace,
    kind: AccessoryKind | "",
    colour?: AccessoryColour,
  ) =>
    onWardrobe({
      ...wardrobe,
      [place]: kind
        ? { kind, colour: colour ?? wardrobe[place]?.colour ?? "red" }
        : null,
    });

  async function save(body: Record<string, unknown>, message: string) {
    setBusy(true);
    setNotice(null);
    const result = await api<{ pet: ApiPet }>("PATCH", petPath(pet), body);
    setBusy(false);
    if (result.ok) {
      onUpdate(result.data.pet);
      setNotice({ tone: "info", text: message });
      return true;
    }
    setInvalidName(result.field === "name");
    setNotice(
      result.field === "name"
        ? { tone: "error", text: t.errors.name }
        : errorNotice(account, result),
    );
    return false;
  }

  async function toggleWalk(on: boolean) {
    setWalking(on);
    if (!(await save({ walkHidden: !on }, t.wardrobe.saved))) setWalking(!on);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name") ?? "");
    save({ name, accessories: wornList(wardrobe) }, t.wardrobe.saved);
  }

  return (
    <section aria-labelledby="pet-customise" className="pet-panel">
      <h2 id="pet-customise">{t.wardrobe.title}</h2>
      <div className="pet-fitting">
        <figure className="pet-mirror">
          <PetSprite
            look={{ ...pet, accessories: wornList(wardrobe) }}
            animation="idle"
            still
            width={168}
            height={168}
            scale={3}
          />
          <figcaption>
            {fill(t.wardrobe.preview, { name: pet.name })}
          </figcaption>
        </figure>
        <form className="account-form" onSubmit={submit}>
          <Field
            label={t.adopt.name}
            name="name"
            defaultValue={pet.name}
            required
            maxLength={PET_NAME_MAX}
            autoComplete="off"
            invalid={invalidName}
          />
          {ACCESSORY_PLACES.map((place) => {
            const worn = wardrobe[place];
            return (
              <fieldset key={place} className="pet-wear">
                <legend>{t.wardrobe.places[place]}</legend>
                <div className="form-field">
                  <select
                    aria-label={t.wardrobe.places[place]}
                    value={worn?.kind ?? ""}
                    onChange={(event) =>
                      wear(place, event.target.value as AccessoryKind | "")
                    }
                  >
                    <option value="">{t.wardrobe.none}</option>
                    {kindsFor(place).map((kind) => (
                      <option key={kind} value={kind}>
                        {ACCESSORIES[kind].names[lang]}
                      </option>
                    ))}
                  </select>
                </div>
                {worn && (
                  <div
                    className="pet-swatches"
                    role="radiogroup"
                    aria-label={`${t.wardrobe.colour}: ${ACCESSORIES[worn.kind].names[lang]}`}
                  >
                    {ACCESSORY_COLOUR_NAMES.map((colour) => (
                      <label
                        key={colour}
                        className="pet-swatch"
                        style={
                          {
                            "--swatch": ACCESSORY_COLOURS[colour].main,
                          } as CSSProperties
                        }
                      >
                        <input
                          type="radio"
                          name={`colour-${place}`}
                          value={colour}
                          checked={worn.colour === colour}
                          onChange={() => wear(place, worn.kind, colour)}
                        />
                        <span className="visually-hidden">
                          {ACCESSORY_COLOURS[colour][lang]}
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </fieldset>
            );
          })}
          <StatusMessage notice={notice} />
          <button className="button submit-button" disabled={busy}>
            {t.wardrobe.save}
          </button>
        </form>
      </div>
      <div className="checkbox-line pet-walk-setting">
        <input
          id={walkId}
          type="checkbox"
          checked={walking}
          disabled={busy}
          aria-describedby={`${walkId}-hint`}
          onChange={(event) => toggleWalk(event.target.checked)}
        />
        <label htmlFor={walkId}>{t.walk.label}</label>
        <span id={`${walkId}-hint`} className="field-help">
          {t.walk.hint}
        </span>
      </div>
    </section>
  );
}
