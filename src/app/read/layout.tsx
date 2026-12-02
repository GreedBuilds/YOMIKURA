import type {ReactNode} from "react";
import {ReaderFullscreenProvider} from "./reader-fullscreen";

export default function ReadLayout({children}:{children:ReactNode}){
 return <ReaderFullscreenProvider>{children}</ReaderFullscreenProvider>;
}
