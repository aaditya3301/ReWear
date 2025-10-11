import { Statistics } from "./Statistics";
import pilot from "../../public/pilot.png";

export const About = () => {
  return (
    <section
      id="about"
      className="container py-24 sm:py-32"
    >
      <div className="bg-muted/50 border rounded-lg py-12">
        <div className="px-6 flex flex-col-reverse md:flex-row gap-8 md:gap-12 items-center">
          <div className="flex-shrink-0">
            <img
              src={pilot.src}
              alt=""
              className="w-[300px] object-contain rounded-lg"
            />
          </div>
          <div className="flex-1 flex flex-col justify-center px-4">
            <div className="pb-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                <span className="bg-gradient-to-b from-primary/60 to-primary text-transparent bg-clip-text">
                  About{" "}
                </span>
                Company
              </h2>
              <p className="text-xl text-muted-foreground mt-4">
                  It is a web-based platform that enables users to exchange unused clothing 
                  through direct swaps or a point-based redemption system. The goal is to promote sustainable 
                  fashion and reduce textile waste by encouraging users to reuse wearable garments instead of 
                  discarding them.
              </p>
            </div>

            <Statistics />
          </div>
        </div>
      </div>
    </section>
  );
};
