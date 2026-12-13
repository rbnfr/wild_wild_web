"use client";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CloseIcon } from "@/components/icon";
import type { Dictionary } from "@/content/dictionaries";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { api } from "@/lib/account/api";
import { useSignedIn } from "@/lib/account/session-store";
import { BREEDS, pixelScale, SPRITE_SIZE, type AnimationName } from "@/lib/pet";
import { announcePet, fill, onPetChange, type ApiPet } from "@/lib/pet/client";
import { PetSprite } from "./pet-sprite";

// Screen pixels per art pixel while walking: small enough to stay out of the
// way, big enough to recognise the breed.
const WALK_SCALE = 1;
const trimSlash = (path: string) => path.replace(/\/+$/, "");

/**
 * The signed-in visitor's pet, strolling along the bottom of every page.
 * Without the session cookie it renders nothing and makes no request. It
 * stays off the pet's own page, and the visitor can hide it from here or
 * from the pet page.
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
  const [pet, setPet] = useState<ApiPet | null>(null);

  useEffect(() => {
    if (!signedIn) return;
    let live = true;
    api<{ pet: ApiPet | null }>("GET", "/api/pet").then((result) => {
      if (live && result.ok) setPet(result.data.pet);
    });
    const stop = onPetChange((next) => live && setPet(next));
    return () => {
      live = false;
      stop();
    };
  }, [signedIn]);

  const onPetPage = trimSlash(pathname) === trimSlash(petHref);
  if (!signedIn || !pet || pet.walkHidden || onPetPage) return null;
  return <Walker pet={pet} t={t} petHref={petHref} />;
}

function Walker({
  pet,
  t,
  petHref,
}: {
  pet: ApiPet;
  t: Dictionary["pet"]["walk"];
  petHref: string;
}) {
  const reduced = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement>(null);
  const holdRef = useRef(false);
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

  useEffect(() => {
    const body = bodyRef.current;
    if (!body) return;
    const maxX = () =>
      Math.max(0, document.documentElement.clientWidth - size - 48);
    // With reduced motion it sits still in the corner.
    let x = reduced ? maxX() : Math.random() * maxX();
    let target = x;
    const place = () => {
      body.style.transform = `translateX(${Math.round(x)}px)`;
    };
    place();
    const onResize = () => {
      x = Math.min(x, maxX());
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
      if (holdRef.current) return rest(1500);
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
      if (holdRef.current) return rest(2500);
      if (Math.abs(target - x) <= distance) {
        x = target;
        place();
        return rest(3000 + Math.random() * 6000);
      }
      x += Math.sign(target - x) * distance;
      place();
      request = requestAnimationFrame(step);
    };
    timer = window.setTimeout(walk, 1200);
    return () => {
      window.removeEventListener("resize", onResize);
      cancelAnimationFrame(request);
      clearTimeout(timer);
    };
  }, [reduced, size, speed, resting]);

  // Pointing at or focusing the pet makes it wait, so it is easy to click.
  const holdOn = () => {
    holdRef.current = true;
  };
  const holdOff = () => {
    holdRef.current = false;
  };

  async function hide() {
    setHiding(true);
    const result = await api<{ pet: ApiPet }>("PATCH", "/api/pet", {
      walkHidden: true,
    });
    setHiding(false);
    if (result.ok) announcePet(result.data.pet);
  }

  const animation = reduced ? (resting ?? "sit") : pose.animation;
  return (
    <div className="pet-walker">
      <div
        ref={bodyRef}
        className="pet-walker-body"
        onPointerEnter={holdOn}
        onPointerLeave={holdOff}
        onFocus={holdOn}
        onBlur={holdOff}
      >
        <a
          className="pet-walker-link"
          href={petHref}
          aria-label={fill(t.visit, { name: pet.name })}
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
      </div>
    </div>
  );
}
