import "./globals.css"
export const metadata = {
 title:"Commit Reel · GitHub 年度回顾",
 description:"将你的 GitHub 公开贡献变成带音乐的 3D 年度短片。Create your own GitHub year in motion.",
 icons: {icon:"/favicon.svg"}
}
export default function Layout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>}
