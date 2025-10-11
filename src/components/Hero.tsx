"use client"

import { Button } from "./ui/button";
import Link from "next/link";
//import { HeroCards } from "./HeroCards";

export const Hero = () => {
  return (
    <section className="container grid lg:grid-cols-2 place-items-center py-20 md:pt-32 md:pb-16 gap-10">
      <div className="text-center lg:text-start space-y-6">
        <main className="text-5xl md:text-6xl font-bold">
          <h1 className="inline">
            <span className="inline bg-gradient-to-r from-[#F596D3]  to-[#D247BF] text-transparent bg-clip-text">
              ReWear
            </span>{" "}
          </h1>{" "}
          <h2 className="inline">
            <span className="inline bg-gradient-to-r from-[#61DAFB] via-[#1fc0f1] to-[#03a3d7] text-transparent bg-clip-text">
              Community
            </span>{" "}
            Clothing Exchange
          </h2>
        </main>
        <br />
        <div className="space-y-4 md:space-y-0 md:space-x-4">
          <Button className="w-full md:w-1/2 px-8 py-7">
          <Link href='/login'>Get Started</Link></Button>
        </div>
      </div>

      {/* Hero cards sections */}
      <div className="z-10 flex justify-center items-center">
        <img
          src="/HeroFace.png"
          alt="ReWear Hero"
          className="w-[250px] sm:w-[300px] md:w-[350px] lg:w-[400px] xl:w-[450px] h-auto rounded-xl shadow-lg"
        />
      </div>

      {/* Shadow effect */}
      <div className="shadow"></div>
    </section>
  );
};
