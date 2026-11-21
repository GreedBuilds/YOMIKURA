import type { Metadata } from "next";
import { CatalogExperience } from "@/components/catalog-experience";
export const metadata:Metadata={title:"Genres"};
export default function GenresPage(){return <CatalogExperience section="genres"/>;}
