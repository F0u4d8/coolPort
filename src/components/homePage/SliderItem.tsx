"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import gsap from "gsap";

interface SliderItemProps {
  project: {
    id: number;
    name: string;
    image: string;
  };
}

const SliderItem = ({ project }: SliderItemProps) => {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const heading = headingRef.current;
    const image = imageRef.current;

    if (!heading || !image) return;

    gsap.set(heading, {
      yPercent: 200,
      rotate: 3,
      clipPath: "inset(0% 0% 100% 0%)",
    });

    gsap.set(image, { scale: 1 });

    const enterAnimation = gsap
      .timeline({ paused: true })
      .to(heading, {
        yPercent: 0,
        rotate: 0,
        clipPath: "inset(0% 0% -8% 0%)",
        duration: 0.8,
        ease: "power4.out",
      })
      .to(
        image,
        {
          scale: 1.3,
          rotate: 2,
          duration: 0.8,
          ease: "power4.out",
        },
        "<",
      );

    const exitAnimation = gsap
      .timeline({ paused: true })
      .to(heading, {
        yPercent: 200,
        rotate: 3,
        clipPath: "inset(0% 0% 100% 0%)",
        duration: 0.8,
        ease: "power4.out",
      })
      .to(
        image,
        {
          scale: 1,
          rotate: 0,
          duration: 0.8,
          ease: "power4.out",
        },
        "<",
      );

    const handleMouseEnter = () => {
      if (exitAnimation.isActive()) exitAnimation.progress(1);
      enterAnimation.restart();
    };

    const handleMouseLeave = () => {
      if (enterAnimation.isActive()) enterAnimation.progress(1);
      exitAnimation.restart();
    };

    const element = image.parentElement;
    if (element) {
      element.addEventListener("mouseenter", handleMouseEnter);
      element.addEventListener("mouseleave", handleMouseLeave);
    }

    return () => {
      if (element) {
        element.removeEventListener("mouseenter", handleMouseEnter);
        element.removeEventListener("mouseleave", handleMouseLeave);
      }
      enterAnimation.kill();
      exitAnimation.kill();
    };
  }, []);

  return (
    <div className="work-slide w-dyn-item">
      <div ref={imageRef} className="image">
        <Image
          src={project.image}
          alt={project.name}
          width={500}
          height={300}
          priority={project.id === 1}
        />
      </div>
      <h5 ref={headingRef}>{project.name}</h5>
    </div>
  );
};

export default SliderItem;
