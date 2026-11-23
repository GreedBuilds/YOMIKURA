import { redirect } from "next/navigation";
/** Authentication is not wired yet. Never render an unprotected private library. */
export default function LibraryPage(){redirect("/login");}
