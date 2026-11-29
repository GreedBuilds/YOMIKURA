export type Series = {id:string;slug:string;title:string;synopsis:string|null;format:"manga"|"light_novel";genres:string[];cover_url:string|null;published_at:string|null};
export type ChapterSummary={id:string;title:string;chapter_number:number;published_at:string|null;series:Series};
export type CatalogResult<T>={items:T[];total:number;offset:number;limit:number};
export function formatLabel(format:string){return format==="manga"?"Manga":"Light Novel";}
export function safeCover(url:string|null|undefined){if(!url)return null;try{const u=new URL(url);return u.protocol==="https:"?u.href:null;}catch{return null;}}
