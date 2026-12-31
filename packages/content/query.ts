import { defineQuery } from "groq";
export const siteQuery = defineQuery(`{
"settings":*[_type=="siteSettings"][0]{name,cta,locale,profiles,"logo":logo.asset->url,"defaultSocial":defaultSocial{"src":asset->url,alt,hotspot},"nav":coalesce(nav[]->routeKey,[]),"footer":coalesce(footer[]->routeKey,[])},
"pages":*[_type in ["page","service"]]{
"approved":coalesce(approved,false),title,summary,routeKey,cta,"method":coalesce(method,[]),"faq":coalesce(faq,[]),"comparison":coalesce(comparison,[]),
"related":coalesce(related[]->routeKey,[]),
"sections":coalesce(sections[_type!="caseTeaser"][]{
_type,_key,title,
_type=="hero"=>{summary},
_type=="serviceGrid"=>{"services":coalesce(services[]->routeKey,[])},
_type=="action"=>{label,destination{external,"routeKey":internal->routeKey,"slug":internal->slug.current}},
_type=="questions"=>{items},
_type=="textFigure"=>{text,"alt":select(decorative==true=>"",alt),caption,"src":image.asset->url,"width":image.asset->metadata.dimensions.width,"height":image.asset->metadata.dimensions.height},
_type=="readingList"=>{"articles":coalesce(articles[]->slug.current,[])}
},[]),
"seo":coalesce(seo{title,description,"noindex":coalesce(noindex,false),"social":social{"src":asset->url,alt,hotspot}},{}),
"body":coalesce(body[]{..., _type=="figure"=>{"alt":select(decorative==true=>"",alt),"src":image.asset->url,"width":image.asset->metadata.dimensions.width,"height":image.asset->metadata.dimensions.height},_type=="block"=>{markDefs[]{...,"routeKey":internal->routeKey,"slug":internal->slug.current}}},[])
},
"articles":*[_type=="article"]|order(date desc){
"approved":coalesce(approved,false),title,summary,"slug":slug.current,coverTitle,"topics":topics[]->title,"author":author->title,date,updated,
"cover":cover{"src":asset->url,alt,hotspot},"services":coalesce(services[]->routeKey,[]),"related":coalesce(related[]->slug.current,[]),
"seo":coalesce(seo{title,description,"noindex":coalesce(noindex,false),"social":social{"src":asset->url,alt,hotspot}},{}),
body[]{..., _type=="figure"=>{"alt":select(decorative==true=>"",alt),"src":image.asset->url,"width":image.asset->metadata.dimensions.width,"height":image.asset->metadata.dimensions.height},_type=="block"=>{markDefs[]{...,"routeKey":internal->routeKey,"slug":internal->slug.current}}}
}
}`);
