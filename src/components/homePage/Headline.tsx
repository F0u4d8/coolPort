"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

// Register GSAP plugins
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface TextAnimationItem {
  segment: HTMLElement;
  originalIndex: number;
}

const Headline = () => {
  const heroSectionRef = useRef<HTMLElement>(null);
  const animatedIconsRef = useRef<HTMLDivElement>(null);
  const heroHeaderRef = useRef<HTMLDivElement>(null);
  const duplicateIconsRef = useRef<HTMLElement[]>([]);

  useEffect(() => {
    // Initialize Lenis for smooth scrolling with better configuration
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Improved easing
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 1,
    });

    // Connect Lenis to GSAP ScrollTrigger with RAF
    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    // Get DOM elements
    const iconElements =
      document.querySelectorAll<HTMLElement>(".animated-icon");
    const textSegments =
      document.querySelectorAll<HTMLElement>(".text-segment");
    const placeholders =
      document.querySelectorAll<HTMLElement>(".placeholder-icon");
    const heroSection = heroSectionRef.current;
    const heroHeader = heroHeaderRef.current;
    const animatedIcons = animatedIconsRef.current;

    if (!heroSection || !heroHeader || !animatedIcons || !iconElements.length)
      return;

    // Setup text animation order
    const textAnimationOrder: TextAnimationItem[] = Array.from(
      textSegments,
    ).map((segment, index) => ({
      segment,
      originalIndex: index,
    }));

    // Randomize text animation order with type safety
    for (let i = textAnimationOrder.length - 1; i >= 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const temp = textAnimationOrder[i];
      if (temp && textAnimationOrder[j]) {
        textAnimationOrder[i] = textAnimationOrder[j];
        textAnimationOrder[j] = temp;
      }
    }

    // Calculate sizes
    const isMobile = window.innerWidth < 1000;
    const headerIconSize = isMobile ? 30 : 60;
    const currentIconSize =
      iconElements[0]?.getBoundingClientRect().width || headerIconSize;
    const exactScale = headerIconSize / currentIconSize;

    // Create ScrollTrigger animation with improved settings
    ScrollTrigger.create({
      trigger: ".herooo",
      start: "top top",
      end: `+=${window.innerWidth * 8}px`,
      pin: true,
      pinSpacing: true,
      scrub: 1.5, // Increased for smoother scrubbing
      onUpdate: (self) => {
        const progress = self.progress;

        // Reset text segments with smooth transition
        textSegments.forEach((segment) => {
          gsap.to(segment, { opacity: 0, duration: 0.3, ease: "power2.out" });
        });

        // Initial animation phase (0-30%)
        if (progress < 0.3) {
          handleInitialPhase(progress, heroHeader, animatedIcons, iconElements);
        }
        // Scale phase (30-60%)
        else if (progress < 0.6) {
          handleScalePhase(
            progress,
            heroHeader,
            heroSection,
            animatedIcons,
            iconElements,
            exactScale,
          );
        }
        // Icon movement phase (60-75%)
        else if (progress < 0.75) {
          handleIconMovementPhase(
            progress,
            heroHeader,
            heroSection,
            animatedIcons,
            iconElements,
            headerIconSize,
            placeholders,
            exactScale,
          );
        }
        // Final text reveal phase (75-100%)
        else {
          handleFinalPhase(
            progress,
            heroHeader,
            heroSection,
            animatedIcons,
            headerIconSize,
            placeholders,
            textAnimationOrder,
          );
        }
      },
    });

    // Cleanup
    return () => {
      lenis.destroy();
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  // Rest of the component remains the same...
  return (
    <>
      <section
        ref={heroSectionRef}
        className="herooo relative flex h-[100vh] w-[100vw] flex-col items-center justify-center overflow-hidden p-[1.5rem]"
      >
        <div ref={heroHeaderRef} className="herooo-header">
          <h1>Mohammed Fouad</h1>
          <h2>Full Stack Developer</h2>
          <p>
            I am a full stack developer with a passion for creating beautiful
            and functional web applications.
          </p>
        </div>

        <div ref={animatedIconsRef} className="animated-icons">
          <div className="animated-icon icon-1">
            <img
              className="h-full w-full object-cover"
              src="/icons/TypeScript.svg"
              alt="icon-1"
            />
          </div>
          <div className="animated-icon icon-2">
            <img src="/icons/React.svg" alt="icon-2" />
          </div>
          <div className="animated-icon icon-3">
            <img src="/icons/Next.js.svg" alt="icon-3" />
          </div>
          <div className="animated-icon icon-4">
            <img src="/icons/Python.svg" alt="icon-4" />
          </div>
          <div className="animated-icon icon-5">
            <img src="/icons/Stack Overflow.svg" alt="icon-5" />
          </div>
          <div className="animated-icon icon-6">
            <img src="/icons/PyTorch.svg" alt="icon-6" />
          </div>
        </div>

        <h1 className="animated-text">
          <div className="placeholder-icon"></div>
          <span className="text-segment">Mahkouka Mohammed FOUAD</span>
          <div className="placeholder-icon"></div>
          <span className="text-segment">
            Solving Complex Problems with Code & Intelligence
          </span>
          <div className="placeholder-icon"></div>
          <span className="text-segment">
            Full-Stack Developer. AI Researcher. Digital Architect.
          </span>
          <div className="placeholder-icon"></div>
          <span className="text-segment">
            I build scalable, intelligent web platforms that merge cutting-edge
            AI with seamless user experiences.
          </span>
        </h1>
      </section>

      <section className="outro">
        <h1>link in description</h1>
      </section>
    </>
  );
};

// Animation phase handler functions with improved easing
const handleInitialPhase = (
  progress: number,
  heroHeader: HTMLElement,
  animatedIcons: HTMLElement,
  iconElements: NodeListOf<HTMLElement>,
) => {
  const moveProgress = progress / 0.3;
  const containerMoveY = -window.innerHeight * 0.3 * moveProgress;

  if (progress > 0.15) {
    const headerProgress = progress / 0.15;
    const headerMoveY = -50 * headerProgress;
    const headerOpacity = 1 - headerProgress;
    gsap.to(heroHeader, {
      transform: `translate(-50%, calc(-50% + ${headerMoveY}px))`,
      opacity: headerOpacity,
      duration: 0.5,
      ease: "power3.out",
    });
  } else {
    gsap.to(heroHeader, {
      transform: `translate(-50%, calc(-50% + -50px))`,
      opacity: 0,
      duration: 0.5,
      ease: "power3.out",
    });
  }

  gsap.to(animatedIcons, {
    x: 0,
    y: containerMoveY,
    scale: 1,
    opacity: 1,
    duration: 0.5,
    ease: "power3.out",
  });

  iconElements.forEach((icon, index) => {
    const staggerDelay = index * 0.1;
    const iconStart = staggerDelay;
    const iconEnd = staggerDelay + 0.5;
    const iconProgress = gsap.utils.mapRange(
      iconStart,
      iconEnd,
      0,
      1,
      moveProgress,
    );
    const clampedProgress = Math.max(0, Math.min(iconProgress));
    const startOffset = -containerMoveY;
    const individualY = startOffset + (1 - clampedProgress);
    gsap.to(icon, {
      x: 0,
      y: individualY,
      duration: 0.5,
      ease: "power3.out",
    });
  });
};

const handleScalePhase = (
  progress: number,
  heroHeader: HTMLElement,
  heroSection: HTMLElement,
  animatedIcons: HTMLElement,
  iconElements: NodeListOf<HTMLElement>,
  exactScale: number,
) => {
  const scaleProgress = (progress - 0.3) / 0.3;

  gsap.to(heroHeader, {
    transform: `translate(-50%, calc(-50% + -50px))`,
    opacity: 0,
    duration: 0.5,
    ease: "power3.out",
  });

  heroSection.style.backgroundColor =
    scaleProgress > 0.5 ? "#e3e3db" : "#141414";

  const targetCenterY = window.innerHeight / 2;
  const targetCenterX = window.innerWidth / 2;
  const containerRect = animatedIcons.getBoundingClientRect();
  const currentCenterY = containerRect.top + containerRect.height / 2;
  const currentCenterX = containerRect.left + containerRect.width / 2;

  const deltaX = (targetCenterX - currentCenterX) * scaleProgress;
  const deltaY = (targetCenterY - currentCenterY) * scaleProgress;
  const baseY = -window.innerHeight * 0.3;
  const currentScale = 1 + (exactScale - 1) * scaleProgress;

  gsap.to(animatedIcons, {
    x: deltaX,
    y: baseY + deltaY,
    scale: currentScale,
    opacity: 1,
    duration: 0.5,
    ease: "power3.out",
  });

  iconElements.forEach((icon) => {
    gsap.to(icon, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: "power3.out",
    });
  });
};

const handleIconMovementPhase = (
  progress: number,
  heroHeader: HTMLElement,
  heroSection: HTMLElement,
  animatedIcons: HTMLElement,
  iconElements: NodeListOf<HTMLElement>,
  headerIconSize: number,
  placeholders: NodeListOf<HTMLElement>,
  exactScale: number,
) => {
  const moveProgress = (progress - 0.6) / 0.15;

  gsap.to(heroHeader, {
    transform: `translate(-50%, calc(-50% + -50px))`,
    opacity: 0,
    duration: 0.5,
    ease: "power3.out",
  });

  heroSection.style.backgroundColor = "#e3e3db";

  const targetCenterY = window.innerHeight / 2;
  const targetCenterX = window.innerWidth / 2;
  const containerRect = animatedIcons.getBoundingClientRect();
  const currentCenterY = containerRect.top + containerRect.height / 2;
  const currentCenterX = containerRect.left + containerRect.width / 2;

  const deltaX = targetCenterX - currentCenterX;
  const deltaY = targetCenterY - currentCenterY;
  const baseY = -window.innerHeight * 0.3;

  gsap.to(animatedIcons, {
    x: deltaX,
    y: baseY + deltaY,
    scale: exactScale,
    opacity: 0,
    duration: 0.5,
    ease: "power3.out",
  });

  iconElements.forEach((icon) => {
    gsap.to(icon, {
      x: 0,
      y: 0,
      duration: 0.5,
      ease: "power3.out",
    });
  });

  handleDuplicateIcons(
    moveProgress,
    iconElements,
    placeholders,
    headerIconSize,
  );
};

const handleFinalPhase = (
  progress: number,
  heroHeader: HTMLElement,
  heroSection: HTMLElement,
  animatedIcons: HTMLElement,
  headerIconSize: number,
  placeholders: NodeListOf<HTMLElement>,
  textAnimationOrder: TextAnimationItem[],
) => {
  gsap.to(heroHeader, {
    transform: `translate(-50%, calc(-50% + -100px))`,
    opacity: 0,
    duration: 0.5,
    ease: "power3.out",
  });

  heroSection.style.backgroundColor = "#e3e3db";
  gsap.to(animatedIcons, {
    opacity: 0,
    duration: 0.5,
    ease: "power3.out",
  });

  const duplicateIcons =
    document.querySelectorAll<HTMLElement>(".duplicate-icon");
  duplicateIcons.forEach((duplicate, index) => {
    if (index < placeholders.length) {
      const placeholder = placeholders[index];
      if (placeholder) {
        const targetRect = placeholder.getBoundingClientRect();
        const targetCenterX = targetRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top + targetRect.height / 2;
        const targetPageX = targetCenterX + window.pageXOffset;
        const targetPageY = targetCenterY + window.pageYOffset;

        gsap.to(duplicate, {
          left: `${targetPageX - headerIconSize / 2}px`,
          top: `${targetPageY - headerIconSize / 2}px`,
          opacity: 1,
          display: "flex",
          duration: 0.5,
          ease: "power3.out",
        });
      }
    }
  });

  textAnimationOrder.forEach((item, randomIndex) => {
    const segmentStart = randomIndex * 0.3;
    const segmentEnd = segmentStart + 0.15;
    const segmentProgress = gsap.utils.mapRange(
      segmentStart,
      segmentEnd,
      0,
      1,
      progress,
    );
    const clampedProgress = Math.max(0, Math.min(1, segmentProgress));
    gsap.to(item.segment, {
      opacity: clampedProgress,
      duration: 0.5,
      ease: "power3.out",
    });
  });
};

const handleDuplicateIcons = (
  moveProgress: number,
  iconElements: NodeListOf<HTMLElement>,
  placeholders: NodeListOf<HTMLElement>,
  headerIconSize: number,
) => {
  let duplicateIcons =
    document.querySelectorAll<HTMLElement>(".duplicate-icon");

  if (duplicateIcons.length === 0) {
    iconElements.forEach((icon) => {
      const duplicate = icon.cloneNode(true) as HTMLElement;
      duplicate.classList.add("duplicate-icon");
      duplicate.style.position = "absolute";
      duplicate.style.width = `${headerIconSize}px`;
      duplicate.style.height = `${headerIconSize}px`;
      document.body.appendChild(duplicate);
    });
    duplicateIcons = document.querySelectorAll<HTMLElement>(".duplicate-icon");
  }

  duplicateIcons.forEach((duplicate, index) => {
    if (index < placeholders.length) {
      const iconElement = iconElements[index];
      const placeholder = placeholders[index];

      if (iconElement && placeholder) {
        const iconRect = iconElement.getBoundingClientRect();
        const startCenterX = iconRect.left + iconRect.width / 2;
        const startCenterY = iconRect.top + iconRect.height / 2;
        const startPageX = startCenterX + window.pageXOffset;
        const startPageY = startCenterY + window.pageYOffset;

        const targetRect = placeholder.getBoundingClientRect();
        const targetCenterX = targetRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top + targetRect.height / 2;
        const targetPageX = targetCenterX + window.pageXOffset;
        const targetPageY = targetCenterY + window.pageYOffset;

        const moveX = targetPageX - startPageX;
        const moveY = targetPageY - startPageY;

        let currentX = 0;
        let currentY = 0;

        if (moveProgress < 0.5) {
          const verticalProgress = moveProgress / 0.5;
          currentY = moveY * verticalProgress;
        } else {
          const horizontalProgress = (moveProgress - 0.5) / 0.5;
          currentY = moveY;
          currentX = moveX * horizontalProgress;
        }

        const finalPageX = startPageX + currentX;
        const finalPageY = startPageY + currentY;

        gsap.to(duplicate, {
          left: `${finalPageX - headerIconSize / 2}px`,
          top: `${finalPageY - headerIconSize / 2}px`,
          opacity: 1,
          display: "flex",
          duration: 0.5,
          ease: "power3.out",
        });
      }
    }
  });
};

export default Headline;
