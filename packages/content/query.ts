import { defineQuery } from "groq";
export const siteQuery = defineQuery(`{
"settings":*[_type=="siteSettings"][0]{name,cta,"nav":nav[]->routeKey,"footer":footer[]->routeKey},
"pages":*[_type in ["page","service"]]{
title,summary,routeKey,cta,"method":coalesce(method,[]),"faq":coalesce(faq,[]),"comparison":coalesce(comparison,[]),
"related":coalesce(related[]->routeKey,[]),
"sections":coalesce(sections[_type!="caseTeaser"][]{
_type,_key,title,
_type=="hero"=>{summary},
_type=="serviceGrid"=>{"services":coalesce(services[]->routeKey,[])},
_type=="action"=>{label,destination{external,"routeKey":internal->routeKey,"slug":internal->slug.current}},
_type=="questions"=>{items},
_type=="textFigure"=>{text,alt,caption,"src":image.asset->url,"width":image.asset->metadata.dimensions.width,"height":image.asset->metadata.dimensions.height},
_type=="readingList"=>{"articles":coalesce(articles[]->slug.current,[])}
},[]),
"seo":coalesce(seo{...,"image":social.asset->url},{}),
"body":coalesce(body[]{..., _type=="figure"=>{"src":image.asset->url,"width":image.asset->metadata.dimensions.width,"height":image.asset->metadata.dimensions.height},_type=="block"=>{markDefs[]{...,"routeKey":internal->routeKey,"slug":internal->slug.current}}},[])
},
"articles":*[_type=="article"]|order(date desc){
title,summary,"slug":slug.current,coverTitle,"topics":topics[]->title,"author":author->title,date,updated,
"cover":cover{"src":asset->url,alt},"services":services[]->routeKey,"related":coalesce(related[]->slug.current,[]),
"seo":coalesce(seo{...,"image":social.asset->url},{}),
body[]{..., _type=="figure"=>{"src":image.asset->url,"width":image.asset->metadata.dimensions.width,"height":image.asset->metadata.dimensions.height},_type=="block"=>{markDefs[]{...,"routeKey":internal->routeKey,"slug":internal->slug.current}}}
}
}`);
