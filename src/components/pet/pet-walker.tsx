"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { CloseIcon } from "@/components/icon";
import type { Dictionary } from "@/content/dictionaries";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { api } from "@/lib/account/api";
import { useSignedIn } from "@/lib/account/session-store";
import { BREEDS, pixelScale, SPRITE_SIZE, type AnimationName } from "@/lib/pet";
import {
  announcePets,
  fill,
  onPetsChange,
  petPath,
  replacePet,
  type ApiPet,
} from "@/lib/pet/client";
import { PetSprite } from "./pet-sprite";

// Screen pixels per art pixel while walking: small enough to stay out of the
// way, big enough to recognise the breed.
const WALK_SCALE = 1;
// How long a tap keeps the hide button on screen.
const REVEAL_MS = 5000;
const trimSlash = (path: string) => path.replace(/\/+$/, "");

/**
 * The signed-in visitor's pets, strolling along the bottom of every page,
 * each on its own. Without the session cookie it renders nothing and makes
 * no request. It stays off the pets' own page, and the visitor can hide
 * each pet from here or from the pet page.
 */
export function PetWalker({
  t,
  petHref,
}: {
  t: Dictionary["pet"]["walk"];
  petHref: string;
}) {
  const signedIn = useSignedIn();
  const pathname = usePathname();
  const [pets, setPets] = useState<ApiPet[]>([]);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    api<{ pets: ApiPet[] }>("GET", "/api/pets").then((result) => {
      if (live && result.ok) setPets(result.data.pets);
    });
    const stop = onPetsChange((next) => live && setPets(next));
    return () => {
      live = false;
      stop();
    };
  }, [signedIn]);

  const onPetPage = trimSlash(pathname) === trimSlash(petHref);
  const walking = pets.filter((pet) => !pet.walkHidden);
  if (!signedIn || walking.length === 0 || onPetPage) return null;
  return (
    <div className="pet-walker">
      {walking.map((pet, index) => (
        <Walker
          key={pet.id}
          pet={pet}
          index={index}
          t={t}
          petHref={petHref}
          onHidden={(hidden) => announcePets(replacePet(pets, hidden))}
        />
      ))}
    </div>
  );
}

function Walker({
  pet,
  index,
  t,
  petHref,
  onHidden,
}: {
  pet: ApiPet;
  /** Its place in the line, so pets sitting still do not overlap. */
  index: number;
  t: Dictionary["pet"]["walk"];
  petHref: string;
  onHidden: (pet: ApiPet) => void;
}) {
  const reduced = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement>(null);
  // Pointing at, focusing or tapping the pet makes it wait, so its buttons
  // are easy to hit.
  const hoveredRef = useRef(false);
  const focusedRef = useRef(false);
  const revealedRef = useRef(false);
  const pointerRef = useRef("mouse");
  // After a tap: which side of the pet the link tag hangs from, so it stays
  // on screen near either edge.
  const [revealed, setRevealed] = useState<"start" | "end" | null>(null);
  const [pose, setPose] = useState<{ animation: AnimationName; flip: boolean }>(
    { animation: "idle", flip: false },
  );
  const [hiding, setHiding] = useState(false);
  const scale = pixelScale(BREEDS[pet.breed], WALK_SCALE);
  const size = SPRITE_SIZE[pet.stage] * scale;
  // A sad or worn-out pet shows it when it stops.
  const resting: AnimationName | null =
    pet.mood === "sad" ? "sad" : pet.stats.energy < 25 ? "sleep" : null;
  const speed = pet.stage === "adult" ? 52 : 40; // CSS pixels per second

  // A tap shows the hide button for a few seconds.
  useEffect(() => {
    revealedRef.current = revealed !== null;
    if (!revealed) return;
    const timer = window.setTimeout(() => setRevealed(null), REVEAL_MS);
    return () => clearTimeout(timer);
  }, [revealed]);

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const held = () =>
      hoveredRef.current || focusedRef.current || revealedRef.current;
    const maxX = () =>
      Math.max(0, document.documentElement.clientWidth - size - 48);
    // With reduced motion each pet sits still in the corner, side by side.
    const corner = () => Math.max(0, maxX() - index * (size + 32));
    let x = reduced ? corner() : Math.random() * maxX();
    let target = x;
    const place = () => {
      body.style.transform = `translateX(${Math.round(x)}px)`;
    };
    place();
    const onResize = () => {
      x = reduced ? corner() : Math.min(x, maxX());
      target = Math.min(target, maxX());
      place();
    };
    window.addEventListener("resize", onResize);
    if (reduced) return () => window.removeEventListener("resize", onResize);

    let last = 0;
    let request = 0;
    let timer = 0;
    // Stops for a few seconds, then picks somewhere else to go.
    const rest = (ms: number) => {
      setPose((now) => ({
        animation: resting ?? (Math.random() < 0.5 ? "sit" : ("idle" as const)),
        flip: now.flip,
      }));
      timer = window.setTimeout(walk, ms);
    };
    const walk = () => {
      if (held()) return rest(1500);
      const width = maxX();
      target = Math.random() * width;
      if (Math.abs(target - x) < width / 5) target = x < width / 2 ? width : 0;
      setPose({ animation: "walk", flip: target < x });
      last = performance.now();
      request = requestAnimationFrame(step);
    };
    const step = (now: number) => {
      // Clamp the time step so a throttled tab does not teleport the pet.
      const distance = (speed * Math.min(100, now - last)) / 1000;
      last = now;
      if (held()) return rest(2500);
      if (Math.abs(target - x) <= distance) {
        x = target;
        place();
        return rest(3000 + Math.random() * 6000);
      }
      x += Math.sign(target - x) * distance;
      place();
      request = requestAnimationFrame(step);
    };
    // The second pet sets off a little later, so they do not move as one.
    timer = window.setTimeout(walk, 1200 + index * 1800);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(request);
      clearTimeout(timer);
    };
  }, [reduced, size, speed, resting, index]);

  // With a mouse the pet is a link to its page and the hide button shows on
  // hover. A finger has no hover, so a tap shows the buttons (the hide button
  // and a link to the pet page) and a second tap puts them away.
  function onPetClick(event: MouseEvent<HTMLAnchorElement>) {
    // detail is 0 for a click from the keyboard, which just follows the link.
    const finger =
      pointerRef.current === "touch" || pointerRef.current === "pen";
    if (!finger || event.detail === 0) return;
    event.preventDefault();
    const box = event.currentTarget.getBoundingClientRect();
    const side = box.left > window.innerWidth / 2 ? "end" : "start";
    setRevealed((now) => (now ? null : side));
  }

  async function hide() {
    setHiding(true);
    const result = await api<{ pet: ApiPet }>("PATCH", petPath(pet), {
      walkHidden: true,
    });
    setHiding(false);
    if (result.ok) onHidden(result.data.pet);
  }

  const visit = fill(t.visit, { name: pet.name });
  const animation = reduced ? (resting ?? "sit") : pose.animation;
  return (
    <div
      ref={bodyRef}
      className={`pet-walker-body${revealed ? " is-revealed" : ""}`}
      onPointerDown={(event) => {
        pointerRef.current = event.pointerType;
      }}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
      onFocus={() => {
        focusedRef.current = true;
      }}
      onBlur={() => {
        focusedRef.current = false;
      }}
    >
      <a
        className="pet-walker-link"
        href={petHref}
        aria-label={visit}
        onClick={onPetClick}
      >
        <PetSprite
          look={{
            species: pet.species,
            breed: pet.breed,
            stage: pet.stage,
            accessories: pet.accessories,
          }}
          animation={animation}
          flip={reduced ? true : pose.flip}
          scale={scale}
          width={size}
          height={size}
        />
      </a>
      <button
        type="button"
        className="pet-walker-hide"
        aria-label={fill(t.hide, { name: pet.name })}
        title={fill(t.hide, { name: pet.name })}
        disabled={hiding}
        onClick={hide}
      >
        <CloseIcon size={14} />
      </button>
      {revealed && (
        <a className={`pet-walker-visit is-${revealed}`} href={petHref}>
          {visit}
        </a>
      )}
    </div>
  );
}
