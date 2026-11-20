import Link from "next/link";

const navs: {
  name: string;
  path: string;
}[] = [
  { name: "Home", path: "/" },
  { name: "Events", path: "/events" },
  { name: "Blogs", path: "/blogs" },
  { name: "Register", path: "/register" },
  { name: "Login", path: "/login" },
];

const socials = [
  {
    name: "instagram",
    link: "https://www.instagram.com/masc.apsit/",
  },
  {
    name: "linkedin",
    link: "https://www.linkedin.com/company/maths-and-applied-sciences-club-apsit",
  },
  {
    name: "github",
    link: "https://github.com/mascteam",
  },
  {
    name: "whatsapp",
    link: "https://chat.whatsapp.com/DT6ANV9rdsP1888ZCVz47f?s=sw&p=a&mlu=4&ilr=4",
  },
];

const Footer = () => {
  return (
    <footer className="min-h-[40vh] md:min-h-[50vh] w-screen bg-black cursor-auto text-white px-5 md:px-10 flex flex-col md:flex-row justify-between">
      {/* CTA */}
      <div className="pt-5">
        <p className="text-xs uppercase font-mono tracking-widest text-neutral-500 mb-4">The End Of The Line</p>

        <Link
          href={"https://ssb.is-a.dev"}
          target="_blank"
          className="group block w-fit cursor-target"
        >
          <h2 className="text-[10vw] flex flex-col md:text-[5vw] gap-1 leading-[0.8] tracking-[-0.06em] mb-5">
            <span className="cursor-target mb-2">SHREE</span>
            <span>MADE THAT</span>
          </h2>
        </Link>
      </div>

      {/* LINKS */}
      <div className="md:w-[50%] grid grid-cols-2 md:grid-cols-4 gap-10 md:py-16">
        <div>
          <p className="text-xs text-gray-500 md:mb-4">NAVIGATION</p>

          <div className="flex flex-col gap-1">
            {navs.map((nav) => (
              <Link
                key={`${nav.name} footer`}
                href={`${nav.path}`}
                className="cursor-target capitalize text-lg hover:text-gray-400 transition-colors"
              >
                {nav.name}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <p className="text-xs text-gray-500 md:mb-4">SOCIALS</p>

          <div className="flex flex-col gap-1">
            {socials.map((social) => (
              <Link
                key={social.name}
                href={social.link}
                target="_blank"
                rel="noopener noreferrer"
                className="cursor-target capitalize text-lg hover:text-gray-400 transition-colors"
              >
                {social.name}
              </Link>
            ))}
          </div>
        </div>

        <div className="w-full md:col-span-2 md:text-right flex flex-col justify-start items-start mb-10 md:mb-0 gap-3">
          <p
            title="Shree Bavachikar"
            className="md:w-full md:text-nowrap text-gray-400 text-xs w-[90vw] overflow-x-hidden cursor-target"
          >
            Everything here started as a random idea.
          </p>
          <img className="hidden md:flex object-contain cursor-target" src="/banner.png" />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
