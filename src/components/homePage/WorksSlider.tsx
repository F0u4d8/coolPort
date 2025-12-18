"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import SliderItem from "./SliderItem";
import gsap from "gsap";

const projects = [
  {
    id: 1,
    name: "Digital Experience",
    image: "/img1.webp",
  },
  {
    id: 2,
    name: "Brand Identity",
    image: "/img2.webp",
  },
  {
    id: 3,
    name: "Web Development",
    image: "/img3.webp",
  },
  {
    id: 4,
    name: "UI/UX Design",
    image: "/img5.jpg",
  },
  {
    id: 5,
    name: "Motion Design",
    image: "/img7.jpg",
  },
  {
    id: 6,
    name: "Experience",
    image: "/img1.webp",
  },
  {
    id: 7,
    name: "Brand",
    image: "/img2.webp",
  },
  {
    id: 8,
    name: "Web",
    image: "/img3.webp",
  },
  {
    id: 9,
    name: "UI/UX",
    image: "/img5.jpg",
  },
  {
    id: 10,
    name: "Design",
    image: "/img7.jpg",
  },
];

const WorksSlider = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [maxScroll, setMaxScroll] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [startY, setStartY] = useState(0);
  const [isHorizontalDrag, setIsHorizontalDrag] = useState(false);
  const [totalWidth, setTotalWidth] = useState(0);
  const dragThreshold = 5;
  const animationRef = useRef<number>(0);
  const isInitialized = useRef(false);
  const isAnimating = useRef(false);

  // Adjust scroll sensitivity and animation parameters
  const SCROLL_MULTIPLIER = 2; // Adjusted for new progress-based scrolling
  const DRAG_MULTIPLIER = 1.5; // Adjusted for new progress-based scrolling
  const SMOOTHNESS = 0.08;

  // Clone items for infinite scroll
  const allItems = [...projects, ...projects, ...projects];

  const handleInfiniteScroll = useCallback(
    (newProgress: number) => {
      if (isAnimating.current) return;

      const originalWidth = totalWidth / 3;
      if (newProgress < 0) {
        setProgress((prev) => prev + originalWidth);
      } else if (newProgress > maxScroll) {
        setProgress((prev) => prev - originalWidth);
      }
    },
    [totalWidth, maxScroll],
  );

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      if (
        e.target instanceof Element &&
        e.target.closest("button, input, textarea, select")
      )
        return;

      const isHomePage = document.querySelector(".home") !== null;
      if (!isHomePage) return;

      e.preventDefault();
      const delta = e.deltaY * SCROLL_MULTIPLIER;

      // Use progress-based scrolling with bounds
      setProgress((prev) => {
        const newProgress = Math.max(0, Math.min(prev + delta, maxScroll));
        handleInfiniteScroll(newProgress);
        return newProgress;
      });
    },
    [handleInfiniteScroll, maxScroll],
  );

  useEffect(() => {
    const container = containerRef.current;
    const wrapper = wrapperRef.current;
    if (!container || !wrapper) return;

    // Calculate dimensions
    const calculateDimensions = () => {
      const items = Array.from(wrapper.children) as HTMLElement[];
      let width = 0;
      items.forEach((item) => {
        const rect = item.getBoundingClientRect();
        const marginRight = parseFloat(getComputedStyle(item).marginRight);
        width += rect.width + marginRight;
      });
      setTotalWidth(width);

      // Calculate maxScroll based on container width
      if (items.length > 0) {
        // Safe to assert type since we've checked length
        const lastItem = items.at(-1)!;
        const lastItemRight = lastItem.offsetLeft + lastItem.offsetWidth;
        const newMaxScroll = Math.max(0, lastItemRight - container.clientWidth);
        setMaxScroll(newMaxScroll);
      }

      if (!isInitialized.current) {
        const originalWidth = width / 3;
        setProgress(originalWidth);
        isInitialized.current = true;
      }
    };

    // Initial dimensions
    calculateDimensions();

    // Animation loop with progress-based movement
    const animate = () => {
      if (!isAnimating.current) {
        const currentX = (gsap.getProperty(wrapper, "x") as number) || 0;
        const targetX = -progress;
        const newX = currentX + (targetX - currentX) * SMOOTHNESS;

        gsap.set(wrapper, {
          x: newX,
          force3D: true,
        });
      }
      animationRef.current = requestAnimationFrame(animate);
    };
    animate();

    // Handle touch/mouse events with progress-based dragging
    const handleStart = (e: TouchEvent | MouseEvent) => {
      const touch = "touches" in e ? e.touches[0] : null;
      const clientX = touch ? touch.clientX : (e as MouseEvent).clientX;
      const clientY = touch ? touch.clientY : (e as MouseEvent).clientY;

      setIsDragging(true);
      setStartX(clientX);
      setStartY(clientY);
      setIsHorizontalDrag(false);

      if (!("touches" in e)) {
        container.style.cursor = "grabbing";
      }
    };

    const handleMove = (e: TouchEvent | MouseEvent) => {
      if (!isDragging) return;

      const touch = "touches" in e ? e.touches[0] : null;
      const clientX = touch ? touch.clientX : (e as MouseEvent).clientX;
      const clientY = touch ? touch.clientY : (e as MouseEvent).clientY;

      const deltaX = clientX - startX;
      const deltaY = clientY - startY;

      if (!isHorizontalDrag) {
        if (
          Math.abs(deltaX) > Math.abs(deltaY) &&
          Math.abs(deltaX) > dragThreshold
        ) {
          setIsHorizontalDrag(true);
        } else {
          return;
        }
      }

      e.preventDefault();

      // Use progress-based dragging
      setProgress((prev) => {
        const newProgress = Math.max(
          0,
          Math.min(prev - deltaX * DRAG_MULTIPLIER, maxScroll),
        );
        handleInfiniteScroll(newProgress);
        return newProgress;
      });

      setStartX(clientX);
    };

    const handleEnd = (e: TouchEvent | MouseEvent) => {
      setIsDragging(false);
      container.style.cursor = "grab";

      // Add momentum effect with progress-based movement
      if (isHorizontalDrag) {
        let endX: number;

        if ("touches" in e) {
          endX = e.changedTouches?.[0]?.clientX ?? startX;
        } else {
          endX = (e as MouseEvent).clientX;
        }

        const velocity = (startX - endX) * DRAG_MULTIPLIER;
        const targetProgress = Math.max(
          0,
          Math.min(progress + velocity * 20, maxScroll),
        );

        gsap.to(null, {
          duration: 1,
          ease: "power4.out",
          onUpdate: () => {
            setProgress((prev) => {
              const newProgress = gsap.utils.interpolate(
                prev,
                targetProgress,
                0.1,
              );
              handleInfiniteScroll(newProgress);
              return newProgress;
            });
          },
        });
      }
    };

    // Add event listeners
    document.addEventListener("wheel", handleWheel, { passive: false });
    container.addEventListener("touchstart", handleStart as EventListener);
    container.addEventListener("touchmove", handleMove as EventListener, {
      passive: false,
    });
    container.addEventListener("touchend", handleEnd as EventListener);
    container.addEventListener("mousedown", handleStart as EventListener);
    window.addEventListener("mousemove", handleMove as EventListener);
    window.addEventListener("mouseup", handleEnd as EventListener);
    window.addEventListener("resize", calculateDimensions);

    // Cleanup
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      document.removeEventListener("wheel", handleWheel);
      container.removeEventListener("touchstart", handleStart as EventListener);
      container.removeEventListener("touchmove", handleMove as EventListener);
      container.removeEventListener("touchend", handleEnd as EventListener);
      container.removeEventListener("mousedown", handleStart as EventListener);
      window.removeEventListener("mousemove", handleMove as EventListener);
      window.removeEventListener("mouseup", handleEnd as EventListener);
      window.removeEventListener("resize", calculateDimensions);
    };
  }, [
    progress,
    isDragging,
    startX,
    startY,
    isHorizontalDrag,
    totalWidth,
    maxScroll,
    handleInfiniteScroll,
    handleWheel,
  ]);

  return (
    <div ref={containerRef} className="works-slider w-dyn-list">
      <div ref={wrapperRef} className="works-container w-dyn-items">
        {allItems.map((project, index) => (
          <SliderItem key={`${project.id}-${index}`} project={project} />
        ))}
      </div>
    </div>
  );
};

export default WorksSlider;
