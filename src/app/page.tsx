import Link from "next/link";
import Image from "next/image";
import {
  Mail,
  MapPin,
  ArrowUpRight,
  CodeXml,
  PanelsTopLeft,
  Server,
  Database,
  Brain,
  Cog,
  Layers,
  Workflow,
  ScanSearch,
  Gauge,
} from "lucide-react";
import { Suspense } from "react";
import {
  profile as p,
  resumeRequest,
  github,
  education,
  courses,
  certifications,
  skills,
  services,
  testimonials,
} from "../data";
import { base, meta } from "../site";
import Story from "../story";
import { Burst } from "../marks";
import Hero from "../hero";
import SkillPlayground from "../skill-playground";
import { Work } from "../work";
import Contact from "../contact";
import Activity from "../activity";
import { Articles } from "../articles";
export const metadata = meta(p.role, p.summary, "/");
function Grid({
  items,
  icons,
}: {
  items: string[][];
  icons: (typeof CodeXml)[];
}) {
  return (
    <div className="tiles">
      {items.map(([name, text], i) => {
        const Icon = icons[i] || CodeXml;
        return (
          <div key={name}>
            <Icon />
            <h3>{name}</h3>
            <p>{text}</p>
          </div>
        );
      })}
    </div>
  );
}
export default function Home() {
  return (
    <div className="wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
              { "@type": "WebSite", url: base, name: p.name },
              {
                "@type": "ProfilePage",
                url: base,
                mainEntity: {
                  "@type": "Person",
                  name: p.name,
                  jobTitle: p.role,
                  sameAs: [github, p.linkedin],
                },
              },
            ],
          }),
        }}
      />
      <Hero />
      <section id="about" className="pair">
        <figure className="polaroid">
          <Image
            className="portrait"
            src="/adeel.webp"
            alt={p.name}
            width={480}
            height={480}
          />
          <figcaption>
            <MapPin size={20} />
            {p.city}
          </figcaption>
        </figure>
        <div>
          <small>About me</small>
          <h2>
            Behind the code
            <Burst />
          </h2>
          <p className="intro">
            I’m Adeel, a software engineer at{" "}
            <a href="#experience">Qubit Labs</a>. I build web apps and AI tools.
          </p>
          <p>
            My favourite engineering questions are the ones you can ask in plain
            language. What happens if someone clicks “Pay” twice? How can a
            reviewer see why a model flagged a retinal scan?
          </p>
          <p>
            Before working in Lahore, I studied computer science at Namal
            University, led the Computing Society and worked with the IEEE
            student branch. I placed third in competitive programming at PSIFI
            Hack and Visio Spark.
          </p>
          {p.availability && <p>{p.availability}</p>}
          <div className="social">
            <a href={github}>
              GitHub <ArrowUpRight />
            </a>
            <a href={p.linkedin}>
              LinkedIn <ArrowUpRight />
            </a>
            <a href={resumeRequest}>
              Request résumé <Mail />
            </a>
          </div>
        </div>
      </section>
      <Story />
      <section id="projects">
        <small>Projects</small>
        <h2>
          Selected work
          <Burst />
        </h2>
        <Work />
        <Link href="/projects" className="btn dark">
          All projects <ArrowUpRight size={18} />
        </Link>
      </section>
      <section id="skills">
        <small>Skills</small>
        <h2>
          My toolkit
          <Burst />
        </h2>
        <SkillPlayground />
        <Grid
          items={skills}
          icons={[CodeXml, PanelsTopLeft, Server, Database, Brain, Cog]}
        />
      </section>
      <section>
        <small>GitHub</small>
        <h2>Public activity</h2>
        <Suspense
          fallback={<div className="skeleton">Loading repositories…</div>}
        >
          <Activity />
        </Suspense>
      </section>
      <section>
        <small>Engineering</small>
        <h2>What I build</h2>
        <Grid items={services} icons={[Layers, Workflow, ScanSearch, Gauge]} />
      </section>
      <section>
        <small>Education</small>
        <h2>Study & training</h2>
        {[education, certifications, courses].map((items, i) =>
          items.length ? (
            <div key={i}>
              <h3>
                {["Education", "Certifications", "Course completions"][i]}
              </h3>
              {items.map(([name, issuer, date, url]) => (
                <div className="row" key={name}>
                  <strong>{url ? <a href={url}>{name} ↗</a> : name}</strong>
                  <span>{issuer}</span>
                  <small>{date}</small>
                </div>
              ))}
            </div>
          ) : null,
        )}
        <a href={p.linkedin}>View credentials on LinkedIn ↗</a>
      </section>
      <section id="blog">
        <small>Blog</small>
        <h2>Engineering notes</h2>
        <Articles limit={3} />
        <Link className="btn" href="/blog">
          Visit blog →
        </Link>
      </section>
      {!!testimonials.length && (
        <section>
          <h2>Colleagues’ words</h2>
          {testimonials.map((t) => (
            <blockquote key={t.name}>
              {t.image && <Image alt="" src={t.image} width={64} height={64} />}
              <p>{t.quote}</p>
              <a href={t.url}>{t.name}</a> · {t.role}, {t.company} {t.context}
            </blockquote>
          ))}
        </section>
      )}
      <section className="pair" id="contact">
        <div>
          <small>Contact</small>
          <h2>
            Let’s talk
            <Burst />
          </h2>
          <p>Have a question about my work or a role you’d like to discuss?</p>
          <a href={"mailto:" + p.email}>{p.email} ↗</a>
          <div className="social">
            <a href={github}>
              GitHub <ArrowUpRight />
            </a>
            <a href={p.linkedin}>
              LinkedIn <ArrowUpRight />
            </a>
            <a href={resumeRequest}>
              Request résumé <Mail />
            </a>
          </div>
        </div>
        <Contact
          canDeliver={Boolean(
            process.env.RESEND_API_KEY &&
            process.env.CONTACT_EMAIL &&
            process.env.CONTACT_FROM_EMAIL &&
            (process.env.NODE_ENV !== "production" ||
              (process.env.UPSTASH_REDIS_REST_URL &&
                process.env.UPSTASH_REDIS_REST_TOKEN)),
          )}
          address={p.email}
        />
      </section>
    </div>
  );
}
