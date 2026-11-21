import type { Metadata } from "next";
import { CatalogExperience } from "@/components/catalog-experience";
export const metadata:Metadata={title:"Latest Chapters"};
export default function LatestPage(){return <CatalogExperience section="latest"/>;}
