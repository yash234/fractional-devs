import { type Brand, children, routes, type Block } from "@fd/content";
import { fixtures } from "@fd/fixtures";
import { Inquiry, Button, Logo, Panel, Grid } from "@fd/ui";
import { Cards, Rich } from "@fd/editorial";
import { Hero, Services, FAQ, Work, CTA } from "@fd/marketing";
const samples: Block[] = ["h2", "h3", "h4", "h5", "h6"].map((style) => ({
  _type: "block",
  _key: style,
  style,
  children: [
    {
      _type: "span",
      text: style.toUpperCase() + " · Engineering with clarity",
      marks: [],
    },
  ],
}));
samples.push({
  _type: "block",
  _key: "marks",
  markDefs: [
    { _type: "link", _key: "internal", routeKey: "build" },
    { _type: "link", _key: "external", external: "https://www.sanity.io/" },
  ],
  children: ["strong", "em", "code", "internal", "external"].map((mark) => ({
    _type: "span",
    text: mark + " ",
    marks: [mark],
  })),
});
samples.push({
  ...samples[0],
  _key: "bullet",
  style: "normal",
  listItem: "bullet",
  level: 1,
  children: [{ _type: "span", text: "Preview every route", marks: [] }],
});
export function Showcase({ brand }: { brand: Brand }) {
  const volt = brand === "volt";
  return (
    <>
      <h1>Component showcase</h1>
      <Grid>
        <Panel>
          <Logo volt={volt} />
          <div>
            <Logo volt={volt} mono />
          </div>
          <strong
            className="bg-primary p-2 text-paper"
            style={{ color: "var(--on)" }}
          >
            {volt ? "FD." : "f/d"}
          </strong>
        </Panel>
        <Panel featured>
          <Logo volt={volt} mono />
        </Panel>
      </Grid>
      <div className="flex flex-wrap gap-4">
        <Button href="/contact">Primary</Button>
        <Button href="/about" secondary>
          Secondary
        </Button>
        <button className="btn" disabled>
          Disabled
        </button>
      </div>
      <Hero sample brand={brand} page={fixtures.pages[0]} />
      <Services pages={fixtures.pages} />
      <Work />
      <FAQ items={fixtures.pages[2].faq} />
      <Inquiry options={children("capabilities").map((k) => routes[k].label)} />
      <Cards items={fixtures.articles} />
      <Rich
        body={[
          ...samples,
          ...fixtures.articles.flatMap((a, i) =>
            a.body.map((b) => ({ ...b, _key: i + "-" + b._key })),
          ),
        ]}
      />
      <CTA label="Discuss your project" />
    </>
  );
}
