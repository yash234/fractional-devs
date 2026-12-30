import {data,type Key,type Page,type Article,type Block} from '@fd/content'
function entry(routeKey:Key,title:string,summary:string,cta='Discuss your project',method:string[]=[],question='',answer='',pairs:string[][]=[]):Page{
return {routeKey,title,summary,cta,method,body:[],related:[],faq:question?[{question,answer}]:[],comparison:pairs.map(([item,detail])=>({item,detail}))}
}
export const pages=[
entry('home','Enterprise website modernization','Senior Sanity and Next.js engineering for teams modernizing complex digital platforms.'),
entry('capabilities','Engineering capabilities','Choose the decision in front of you. We can assess an existing platform, migrate its content, build a new frontend or join the team that runs it.'),
entry('advisory','Headless CMS consulting','Choose a platform by testing the editorial work that slows your team down.','Discuss an assessment',[
'Watch an editor take a change from brief to publication. Record each approval, handoff and workaround.',
'Prototype the hardest workflow against two candidate architectures. Test translation, preview and rollback with the people who use them.',
'Take a scored decision record, dependency map and phased delivery plan into budget review.'],'Do we need to commit to Sanity first?','No. Start with your current CMS as the baseline. Keeping it can be the right outcome if a smaller workflow change removes the bottleneck.'),
entry('modernize','Enterprise CMS migration','Move a section at a time while preserving search traffic, publishing access and a path back.','Discuss a migration',[
'Inventory indexable pages, assets, redirects and integrations. Give every URL an owner and a destination.',
'Rehearse content imports on a representative section. Compare metadata, links and rendered pages before switching traffic.',
'Route the section to the new frontend and monitor errors. Keep the old origin available until rollback checks pass.'],'Can editors keep publishing?','Yes, when we can replay changes. Otherwise we agree on a short freeze for the section moving and leave other sections open.'),
entry('migration','Migrate to Sanity','Turn page-shaped content into reusable documents without losing the relationships editors rely on.','Plan a Sanity migration',[
'Map source records to document types. Separate reusable entities from page-specific copy.',
'Assign deterministic IDs, import shared assets first and check for unresolved references in each locale.',
'Have editors preview a complete journey in Studio and sign off on a delta import before cutover.'],'What happens to existing IDs?','Keep a source-to-document ledger so repeated imports update the same records and external systems can resolve old identifiers.',[['Embedded author','Reference a shared author document'],['Localized page','Connect translations with stable identifiers'],['Content fragment','Reuse a typed object or document']]),
entry('aem','AEM to Sanity migration','Replace AEM components and asset dependencies in stages, with a testable mapping for every template.','Scope an AEM migration',[
'Group resource types by actual usage. Inspect dialogs, inherited properties and experience fragments on real pages.',
'Resolve DAM paths, renditions, rights and alternative text before transforming rich text links.',
'Compare canonical URLs, hreflang and redirects on both origins. Rehearse reversing one route before changing the next.'],'Can we migrate AEM content to Sanity?','Yes. We start with a template family, reconcile its assets and references, then use a repeatable import to migrate the rest.',[['AEM dialog','Studio fields and required rules'],['DAM path','Asset reference and contextual alt text'],['Dispatcher rule','Tested rewrite or permanent redirect']]),
entry('build','Composable web development','Give editors a flexible publishing system and engineers a frontend they can release independently.','Discuss a platform build',[
'Define the contracts between content, commerce and presentation. Agree on empty states and ownership.',
'Build a complete route from schema to responsive components. Review it with keyboard users and editors.',
'Extend the design system with typed variants. Add release checks for performance, accessibility and preview parity.'],'Can we keep our design system?','Yes. We map its tokens and component variants to editorial choices, then test long copy, missing media and translated labels.'),
entry('sanity','Sanity CMS development','Build structured content, custom Studio workflows and visual editing around your publishing team.','Discuss Sanity implementation',[
'Model shared entities, local overrides and references with the editors responsible for each field.',
'Organize Studio by editorial task. Add validation at the point of entry and give drafts an authenticated preview.',
'Test downstream queries against schema changes before retiring fields. Document ownership and integration boundaries.'],'How do we prevent broken pages?','Validate critical fields in Studio and check representative documents against every consuming frontend before release.',[['Shared data','Reference one source of truth'],['Page-specific copy','Embed a typed object'],['Draft preview','Use an authenticated server read']]),
entry('next','Next.js development','Choose rendering and cache policies route by route so frequently edited pages stay fresh.','Discuss a Next.js project',[
'Measure the slowest user journey and identify which requests block the first useful render.',
'Keep data access on the server. Isolate interactive controls and stream slow, independent sections.',
'Instrument deploys and verify cache invalidation, redirects and fallback behavior under load.'],'Does every page need server rendering on request?','No. Stable pages can be cached until publication. Personalized content needs a separate request boundary.',[['Marketing page','Cache by publication event'],['Account view','Isolate private request data'],['Interactive filter','Keep state in the URL']]),
entry('operate','Fractional engineering team','Add senior delivery capacity for maintenance, platform decisions and the roadmap your team already owns.','Discuss ongoing support',[
'Review release history, recurring incidents and ownership gaps. Agree on a small backlog with measurable acceptance criteria.',
'Pair on delivery inside your existing repository. Record decisions and keep operating instructions close to the code.',
'Sanity support includes schema reviews, dependency upgrades and regression checks across consuming sites.'],'How do engagements start?','Pick one bounded release and a technical owner. Review the shipped change together before committing to the next cycle.'),
entry('insights','Insights','Technical guides for teams planning migrations, building with Sanity and running Next.js in production.'),
entry('about','About Fractional Devs','Yash Bajaj is a California-based frontend and CMS consultant working with teams on Sanity, Next.js and enterprise website modernization.','Discuss your project',['We work directly with editors and engineering leads to understand where publishing breaks down.','We deliver small changes in your repository and leave the architectural decisions, tests and release notes with your team.']),
entry('contact','Tell us about your project','Describe the platform you have today and what you want to change.')]
