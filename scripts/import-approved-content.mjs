// Only immutable, reviewed source revisions. No arbitrary URL or user input.
import {readFile} from "node:fs/promises";
import {spawnSync} from "node:child_process";
const manifest=JSON.parse(await readFile(new URL("../docs/content-import-manifest.json",import.meta.url),"utf8"));
function plain(x,expectedId){if(typeof x!=="string"||x.length>300000||!x.includes(`id="${expectedId}"`)||!/<\/body>\s*<\/html>\s*$/.test(x))throw Error("Unexpected or truncated XHTML: "+expectedId);const title=x.match(/<title>([^<]+)<\/title>/)?.[1];let b=x.match(/<body\b[^>]*>([\s\S]*?)<\/body>/)?.[1];if(!title||!b)throw Error("Missing body/title");b=b.replace(/<!--[\s\S]*?-->/g,"").replace(/<hgroup\b[^>]*>[\s\S]*?<\/hgroup>/g,"").replace(/<figure\b[^>]*>[\s\S]*?<\/figure>/g,"");const tags=[...b.matchAll(/<\/?([a-z][a-z0-9]*)\b/g)].map(m=>m[1]);if(tags.some(t=>!["section","p","em","b","i","q","blockquote","span","abbr","br"].includes(t)))throw Error("Unsupported markup");const paragraphs=[...b.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g)].map(m=>m[1].replace(/\s+/g," ").replace(/<br\s*\/?>/g,"\n").replace(/<q(?:\s[^>]*)?>/g,"“").replace(/<\/q>/g,"”").replace(/<[^>]+>/g,"").replace(/[ \t]*\n[ \t]*/g,"\n").trim()).filter(Boolean);const outside=b.replace(/<p(?:\s[^>]*)?>[\s\S]*?<\/p>/g,"").replace(/<[^>]+>/g,"").trim();if(outside||!paragraphs.length||paragraphs.some(t=>/&(?:#\d+|#x[0-9a-f]+|\w+);/i.test(t)))throw Error("Unconverted narrative content");return {title:title.replace(/^[IVXLCDM]+:\s*/,""),body:paragraphs.join("\n\n")}}
function sqlFor(w,rows){if(rows.length!==w.chapterCount||rows.some((c,i)=>c.number!==i+1||c.body.length<1000||c.title.length>180)||rows.reduce((n,c)=>n+c.body.length,0)>500000)throw Error("Incomplete or oversized title");const literal=s=>"'"+String(s).replaceAll("'","''")+"'";const payload=JSON.stringify(rows);if(payload.includes("$ym_import$"))throw Error("Unsafe delimiter");return `begin;
set local standard_conforming_strings=on;
do $ym_import$
declare sid uuid; custodian uuid; prior public.series%rowtype; imported jsonb := ${literal(payload)}::jsonb;
begin
 if (select count(*) from public.profiles where role='admin' and status='active') <> 1 then raise exception 'Exactly one active admin custodian required'; end if;
 select id into custodian from public.profiles where role='admin' and status='active';
 perform pg_advisory_xact_lock(hashtext(${literal(w.slug)}));
 select * into prior from public.series where slug=${literal(w.slug)};
 if found then
   if prior.external_creator is distinct from ${literal(w.creator)} or prior.import_revision is distinct from ${literal(w.revision)} or prior.import_source_url is distinct from ${literal(w.source)} or prior.status <> 'published' or (select count(*) from public.chapters where series_id=prior.id and status='published') <> ${w.chapterCount} or exists(select 1 from jsonb_to_recordset(imported) as j(number integer,title text,body text) left join public.chapters c on c.series_id=prior.id and c.chapter_number=j.number where c.id is null or c.title is distinct from j.title or c.body is distinct from j.body) then raise exception 'Existing title conflict: no overwrite'; end if;
   return;
 end if;
 insert into public.series(author_id,title,slug,synopsis,format,genres,language,status,published_at,external_creator,import_source_url,import_revision,import_rights)
 values(custodian,${literal(w.title)},${literal(w.slug)},${literal(w.synopsis)},'light_novel',array[${w.genres.map(literal).join(",")}],'en','published',now(),${literal(w.creator)},${literal(w.source)},${literal(w.revision)},${literal(w.rights)}) returning id into sid;
 insert into public.chapters(series_id,chapter_number,title,body,status,published_at)
 select sid,j.number,j.title,j.body,'published',now() from jsonb_to_recordset(imported) as j(number integer,title text,body text);
 if (select count(*) from public.chapters where series_id=sid and status='published') <> ${w.chapterCount} then raise exception 'Incomplete import'; end if;
 insert into public.audit_events(actor_id,event_type,metadata) values(custodian,'content_import_published',jsonb_build_object('series_id',sid,'source',${literal(w.source)},'revision',${literal(w.revision)},'chapters',${w.chapterCount}));
end;
$ym_import$;
commit;`}
async function read(w,name){
 const url="https://raw.githubusercontent.com/"+w.repository+"/"+w.revision+"/src/epub/text/"+name;
 const response=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(15000)});
 if(!response.ok||!response.body)throw Error("Source unavailable: "+response.status);
 const reader=response.body.getReader();let size=0;const parts=[];
 try{while(true){const r=await reader.read();if(r.done)break;size+=r.value.byteLength;if(size>300000)throw Error("Source size exceeded");parts.push(Buffer.from(r.value))}}finally{await reader.cancel().catch(()=>{})}
 return plain(new TextDecoder("utf-8",{fatal:true}).decode(Buffer.concat(parts)),name.replace(".xhtml",""));
}
const apply=process.argv.includes("--apply");
if(process.argv.slice(2).some(a=>a!=="--apply"))throw Error("Only --apply is supported");
for(const w of manifest.works){
 if(!/^standardebooks\/[a-z0-9_-]+$/.test(w.repository)||!(/^[0-9a-f]{40}$/).test(w.revision))throw Error("Unapproved source");
 const preface=w.preface?await read(w,w.preface):null;const rows=[];
 for(let i=1;i<=w.chapterCount;i++){const c=await read(w,"chapter-"+i+".xhtml");rows.push({number:i,title:c.title,body:(i===1&&preface?preface.title+"\n\n"+preface.body+"\n\n":"")+c.body})}
 const sql=sqlFor(w,rows);
 if(!apply)process.stdout.write(sql+"\n");else{const result=spawnSync("psql",["-X","-v","ON_ERROR_STOP=1"],{input:sql,encoding:"utf8",stdio:["pipe","inherit","inherit"]});if(result.error||result.status!==0)throw Error("Database import failed");}
}
