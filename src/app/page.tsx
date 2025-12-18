"use client";

import Headline from "@/components/homePage/Headline";
import WorksSlider from "@/components/homePage/WorksSlider";

export default function HomePage() {
  return (
    <div id="wrapper" className="page-wrapper home">
      <section className="hero">
        <div className="grid">
          <WorksSlider />
          <Headline />
          <div className="scroll">
            <h6>Scroll</h6>
          </div>
        </div>
      </section>
    </div>
  );
}
