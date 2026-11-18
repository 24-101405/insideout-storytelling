"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const orbs = document.querySelectorAll(".memory-orb");
  const heroContent = document.querySelector(".hero-content");

  let ticking = false;

  function updateParallax() {
    const scrollY = window.scrollY;

    orbs.forEach((orb, index) => {
      const speed = 0.12 + index * 0.07;
      orb.style.translate = `0 ${scrollY * speed}px`;
    });

    if (heroContent) {
      const progress = Math.min(scrollY / 650, 1);
      heroContent.style.opacity = 1 - progress;
      heroContent.style.translate = `0 ${scrollY * 0.25}px`;
    }

    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });

  updateParallax();






const emotionPanels = document.querySelectorAll(".emotion-panel");

let emotionTicking = false;

function updateEmotionParallax() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    emotionTicking = false;
    return;
  }

  emotionPanels.forEach(panel => {
    const rect = panel.getBoundingClientRect();
    const character = panel.querySelector(".emotion-character");

    if (rect.bottom < 0 || rect.top > window.innerHeight) return;

    const progress =
      (window.innerHeight - rect.top) /
      (window.innerHeight + rect.height);

    const offset = (progress - 0.5) * 100;

    if (character) {
      character.style.translate = `0 ${offset}px`;
    }
  });

  emotionTicking = false;
}

window.addEventListener("scroll", () => {
  if (!emotionTicking) {
    requestAnimationFrame(updateEmotionParallax);
    emotionTicking = true;
  }
}, { passive: true });

updateEmotionParallax();






const panels = [...document.querySelectorAll(".emotion-panel")];
const emotionBg = document.getElementById("emotion-background");

const emotionColors = [
  [255, 212, 71],   // Joy
  [117, 189, 245],  // Sadness
  [244, 91, 82],    // Anger
  [167, 139, 235],  // Fear
  [139, 216, 125]   // Disgust
];

const reduceMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
);

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function interpolateColor(colorA, colorB, amount) {
  return colorA.map((channel, index) =>
    Math.round(
      channel + (colorB[index] - channel) * amount
    )
  );
}

function updateEmotionJourney() {
  if (!emotionBg || panels.length === 0) return;

  const viewportCenter = window.innerHeight / 2;

  const centers = panels.map(panel => {
    const rect = panel.getBoundingClientRect();
    return rect.top + rect.height / 2;
  });

  let activeIndex = 0;

  while (
    activeIndex < centers.length - 2 &&
    viewportCenter > centers[activeIndex + 1]
  ) {
    activeIndex++;
  }

  const start = centers[activeIndex];
  const end = centers[activeIndex + 1];

  const progress = clamp(
  (start - viewportCenter) / (start - end),
  0,
  1
);

  const color = interpolateColor(
    emotionColors[activeIndex],
    emotionColors[activeIndex + 1],
    progress
  );

  emotionBg.style.backgroundColor =
    `rgb(${color.join(",")})`;

  const journey = document.getElementById("worlds");
  const journeyRect = journey.getBoundingClientRect();

  const isJourneyVisible =
    journeyRect.bottom > 0 &&
    journeyRect.top < window.innerHeight;

  emotionBg.style.visibility =
    isJourneyVisible ? "visible" : "hidden";

  panels.forEach(panel => {
    const character = panel.querySelector(".emotion-character");
    if (!character) return;

    if (reduceMotion.matches) {
      character.style.transform = "";
      return;
    }

    const rect = panel.getBoundingClientRect();

    if (rect.bottom < 0 || rect.top > window.innerHeight) {
      return;
    }

    const distanceFromCenter =
      rect.top + rect.height / 2 - viewportCenter;

    character.style.transform =
      `translateY(${-distanceFromCenter * 0.12}px)`;
  });
}

let animationScheduled = false;

function scheduleEmotionUpdate() {
  if (animationScheduled) return;

  animationScheduled = true;

  requestAnimationFrame(() => {
    updateEmotionJourney();
    animationScheduled = false;
  });
}

window.addEventListener("scroll", scheduleEmotionUpdate, {
  passive: true
});

window.addEventListener("resize", scheduleEmotionUpdate);

updateEmotionJourney();





const languageBtn = document.getElementById("languageBtn");
let currentLanguage = "en";

function updateLanguage() {
  const isArabic = currentLanguage === "ar";

  document.documentElement.lang = currentLanguage;

  document.querySelectorAll("[data-en][data-ar]")
    .forEach(element => {
      element.textContent = element.dataset[currentLanguage];
    });

  document.querySelectorAll(
    ".hero-content, .emotion-text"
  ).forEach(element => {
    element.dir = isArabic ? "rtl" : "ltr";
  });

  languageBtn.textContent = isArabic ? "🌐 AR" : "🌐 EN";

  languageBtn.setAttribute(
    "aria-label",
    isArabic ? "Switch to English" : "Switch to Arabic"
  );
}

if (languageBtn) {
  languageBtn.addEventListener("click", () => {
    currentLanguage = currentLanguage === "en" ? "ar" : "en";
    updateLanguage();
  });
}



const musicBtn = document.getElementById("musicBtn");

const backgroundMusic = new Audio("assets/ambient.mp3");

backgroundMusic.loop = true;
backgroundMusic.volume = 0.3;

function updateMusicButton(playing) {
  if (!musicBtn) return;

  musicBtn.textContent = playing ? "Ⅱ" : "♫";
  musicBtn.setAttribute("aria-pressed", String(playing));
  musicBtn.setAttribute(
    "aria-label",
    playing ? "Pause background music" : "Play background music"
  );
}

if (musicBtn) {
  musicBtn.addEventListener("click", async () => {
    if (!backgroundMusic.paused) {
      backgroundMusic.pause();
      updateMusicButton(false);
      return;
    }

    try {
      await backgroundMusic.play();
      updateMusicButton(true);
    } catch (error) {
      console.error("Audio playback failed:", error);
      alert(
        "Could not play the music. Check that " +
        "assets/ambient.mp3 exists and is a valid audio file."
      );
      updateMusicButton(false);
    }
  });
}

backgroundMusic.addEventListener("ended", () => {
  updateMusicButton(false);
});

backgroundMusic.addEventListener("error", () => {
  console.error(
    "Audio file could not be loaded:",
    backgroundMusic.error
  );
});



});
