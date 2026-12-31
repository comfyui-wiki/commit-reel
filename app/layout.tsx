import "./globals.css"
export const metadata = {
 title:"Commit Reel · Your GitHub Year in Motion",
 description:"Turn your public GitHub contributions into a 3D film, poster and developer report. Built through vibe coding with AI.",
 icons: {icon:"/favicon.svg"}
}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
