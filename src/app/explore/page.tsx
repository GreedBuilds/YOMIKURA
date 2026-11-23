import type { Metadata } from "next";
import { CatalogExperience } from "@/components/catalog-experience";
export const metadata:Metadata={title:"Explore Stories"};
export default function ExplorePage(){return <CatalogExperience section="explore"/>;}
