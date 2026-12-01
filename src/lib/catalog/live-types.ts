export type RatingSummary={count:number;average:number|null};
export type Series = {id:string;slug:string;title:string;synopsis:string|null;format:"manga"|"light_novel";genres:string[];cover_url:string|null;external_creator?:string|null;import_source_url?:string|null;import_rights?:string|null;published_at:string|null;rating?:RatingSummary|null};
export type ChapterSummary={id:string;title:string;chapter_number:number;published_at:string|null;series:Series};
export type CatalogResult<T>={items:T[];total:number;offset:number;limit:number};
export function formatLabel(format:string,externalCreator?:string|null){return format==="manga"?"Manga":externalCreator?"Classic Novel":"Light Novel";}
export function safeCover(url:string|null|undefined){if(!url)return null;try{const u=new URL(url);return u.protocol==="https:"?u.href:null;}catch{return null;}}
