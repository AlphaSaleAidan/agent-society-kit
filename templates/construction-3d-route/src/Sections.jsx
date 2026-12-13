import { brand, wordmarkParts } from './brand'

const email = `<a class="email" href="mailto:${brand.email}">Email our team
    <svg viewBox="0 0 24 24"><path d="M5 19 19 5M6 5h13v13" /></svg>
  </a>`

export default function Sections(root) {
  const [name, suffix] = wordmarkParts(brand)
  root.innerHTML = `
    <div class="stage" aria-hidden="true"></div>
    <header>
      <a class="logo" href="#home" aria-label="${brand.name}">
        <svg viewBox="0 0 44 40" stroke-width="8"><path d="M5 38V4l34 32V2M17 38V26M27 14V2"/></svg>
        ${name}<small>${suffix}</small>
      </a>
      <nav><a href="#work">What we do</a><a href="#process">How it works</a><a href="#contact">Contact</a></nav>
    </header>
    <main>
      <section id="home"><div>
        <h1>Water mains,<br/><em>done in a day.</em></h1>
        <p>One crew from the first dig to the final pressure test.</p>
        ${email}
      </div>
      <a class="scroll" href="#work"><svg viewBox="0 0 24 24"><path d="M12 2v19m-7-7 7 7 7-7"/></svg>Explore the site</a>
      </section>
      <section id="work"><div>
        <h2>What we do</h2>
        <p>We replace ageing water mains along paths, streets and riverbanks. We dig a narrow trench and keep access open wherever we can.</p>
      </div></section>
      <section id="process"><div>
        <h2>How a job runs</h2>
        <ol>
          <li>Trace the old main and mark buried services.</li>
          <li>Open the trench and connect the new pipe.</li>
          <li>Pressure-test the line and restore the path.</li>
        </ol>
      </div></section>
      <section id="contact"><div>
        <h2>Contact</h2>
        <p>Send the site location and a photo of the access point. We’ll help you plan the work.</p>
        ${email}
      </div></section>
    </main>
    <button hidden aria-label="Pause animation">
      <svg viewBox="0 0 24 24" stroke-width="3"><path d="M8 5v14M16 5v14"/></svg>
    </button>`
}
