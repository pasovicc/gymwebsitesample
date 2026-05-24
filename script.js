const loader = document.getElementById("loader");
const header = document.getElementById("siteHeader");
const nav = document.getElementById("siteNav");
const navToggle = document.getElementById("navToggle");
const counters = document.querySelectorAll(".counter");
const revealItems = document.querySelectorAll(".reveal");
const bmiForm = document.getElementById("bmiForm");
const bookingForm = document.getElementById("bookingForm");
const billingButtons = document.querySelectorAll("[data-billing]");
const priceValues = document.querySelectorAll(".price span");
const priceLabels = document.querySelectorAll(".price small");
const lucernaLogo = document.getElementById("lucernaLogo");
const heroImage = document.querySelector(".hero__visual img");
const parallaxPhotos = document.querySelectorAll(".photo-slide img");
const photosTrack = document.getElementById("photosTrack");
const photoSlides = document.querySelectorAll(".photo-slide");
const photoDots = document.getElementById("photoDots");
const photoPrev = document.getElementById("photoPrev");
const photoNext = document.getElementById("photoNext");
const brandNameHtml = '<span class="brand-wordmark brand-wordmark--inline"><span>Elite</span><span>Gym</span></span>';

window.addEventListener("load", () => {
  setTimeout(() => {
    loader.classList.add("is-hidden");
  }, 1400);
});

const setHeaderState = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 28);
};

setHeaderState();
window.addEventListener("scroll", setHeaderState);

let ticking = false;
const updateParallax = () => {
  const scrollY = window.scrollY;

  if (heroImage) {
    heroImage.style.setProperty("--hero-shift", `${Math.min(scrollY * 0.035, 18)}px`);
  }

  parallaxPhotos.forEach((image) => {
    const rect = image.getBoundingClientRect();
    const viewport = window.innerHeight || 1;
    const progress = (rect.top - viewport / 2) / viewport;
    image.style.setProperty("--photo-shift", `${Math.max(-10, Math.min(10, progress * -12))}px`);
  });

  ticking = false;
};

window.addEventListener("scroll", () => {
  if (!ticking) {
    requestAnimationFrame(updateParallax);
    ticking = true;
  }
});
updateParallax();

navToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("is-open");
  navToggle.classList.toggle("is-active", isOpen);
  header.classList.toggle("is-open", isOpen);
  navToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    nav.classList.remove("is-open");
    navToggle.classList.remove("is-active");
    header.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const animateCounter = (counter) => {
  const target = Number(counter.dataset.target);
  const duration = 1400;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = Math.floor(eased * target).toLocaleString();

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      counter.textContent = target.toLocaleString();
    }
  };

  requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.8 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const bmiProfiles = [
  {
    max: 18.5,
    category: "Underweight",
    message:
      `Your BMI is below the healthy range. Join ${brandNameHtml} and let our coaches help you build strength, muscle, and confidence.`,
    coach: "David Stone",
    spec: "Muscle Gain & Strength Coach",
    reason: "David specializes in progressive overload, clean technique, and lean muscle gain plans."
  },
  {
    max: 25,
    category: "Normal Weight",
    message:
      `Great shape. Come to ${brandNameHtml} to maintain your fit form, improve performance, and stay consistent.`,
    coach: "Mark Reynolds",
    spec: "Performance & Conditioning Coach",
    reason: "Mark is ideal for turning a solid baseline into better speed, stamina, and performance."
  },
  {
    max: 30,
    category: "Overweight",
    message:
      `Your BMI is above the recommended range. ${brandNameHtml} can help you burn fat, build endurance, and create a healthier routine.`,
    coach: "Sarah Miller",
    spec: "Weight Loss Specialist",
    reason: "Sarah builds realistic fat-loss programs with conditioning, strength work, and weekly accountability."
  },
  {
    max: Infinity,
    category: "Obese",
    message:
      `Your BMI is in a high-risk range. Start your transformation at ${brandNameHtml} with guided training, support, and a realistic fitness plan.`,
    coach: "John Carter",
    spec: "Weight Loss & Lifestyle Coach",
    reason: "John focuses on sustainable habits, low-barrier training plans, and supportive lifestyle change."
  }
];

bmiForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const height = Number(document.getElementById("height").value);
  const weight = Number(document.getElementById("weight").value);
  const bmiValue = weight / Math.pow(height / 100, 2);

  if (!Number.isFinite(bmiValue) || bmiValue <= 0) {
    return;
  }

  const profile = bmiProfiles.find((item) => bmiValue < item.max);
  const rounded = bmiValue.toFixed(1);
  const progress = Math.min((bmiValue / 40) * 314, 314);

  document.getElementById("bmiValue").textContent = rounded;
  document.getElementById("bmiCategory").textContent = profile.category;
  document.getElementById("bmiMessage").innerHTML = profile.message;
  document.getElementById("coachName").textContent = profile.coach;
  document.getElementById("coachSpec").textContent = profile.spec;
  document.getElementById("coachReason").textContent = profile.reason;
  document.getElementById("bmiCircle").style.strokeDashoffset = 314 - progress;
});

billingButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const billing = button.dataset.billing;

    billingButtons.forEach((item) => item.classList.toggle("active", item === button));
    priceValues.forEach((price) => {
      price.textContent = `$${price.dataset[billing]}`;
    });
    priceLabels.forEach((label) => {
      label.textContent = billing === "yearly" ? "/year" : "/month";
    });
  });
});

let activePhoto = 0;
let photoTimer;
const canAutoPlayPhotos = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const setActivePhoto = (index) => {
  if (!photosTrack || !photoSlides.length) {
    return;
  }

  activePhoto = (index + photoSlides.length) % photoSlides.length;
  photosTrack.style.setProperty("--slide-index", activePhoto);

  photoSlides.forEach((slide, slideIndex) => {
    slide.classList.toggle("is-active", slideIndex === activePhoto);
  });

  photoDots?.querySelectorAll("button").forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === activePhoto);
    dot.setAttribute("aria-current", dotIndex === activePhoto ? "true" : "false");
  });
};

const stopPhotoAutoplay = () => {
  if (photoTimer) {
    clearInterval(photoTimer);
  }
};

const startPhotoAutoplay = () => {
  if (!canAutoPlayPhotos || !photoSlides.length) {
    return;
  }

  stopPhotoAutoplay();
  photoTimer = setInterval(() => setActivePhoto(activePhoto + 1), 4200);
};

if (photosTrack && photoSlides.length && photoDots) {
  photoSlides.forEach((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show photo ${index + 1}`);
    dot.addEventListener("click", () => {
      setActivePhoto(index);
      startPhotoAutoplay();
    });
    photoDots.appendChild(dot);
  });

  photoPrev?.addEventListener("click", () => {
    setActivePhoto(activePhoto - 1);
    startPhotoAutoplay();
  });

  photoNext?.addEventListener("click", () => {
    setActivePhoto(activePhoto + 1);
    startPhotoAutoplay();
  });

  photosTrack.closest(".photos-slider")?.addEventListener("mouseenter", stopPhotoAutoplay);
  photosTrack.closest(".photos-slider")?.addEventListener("mouseleave", startPhotoAutoplay);

  setActivePhoto(0);
  startPhotoAutoplay();
}

bookingForm.addEventListener("submit", (event) => {
  event.preventDefault();
  bookingForm.reset();
  document.getElementById("successMessage").classList.add("is-visible");
});

if (lucernaLogo) {
  lucernaLogo.src = "assets/lucernapng.png";
  lucernaLogo.addEventListener("error", () => lucernaLogo.classList.add("is-missing"));
}

document.getElementById("year").textContent = new Date().getFullYear();
