import {cp,writeFile} from 'node:fs/promises'
import {build} from 'esbuild'

// Reuse the editor, report and renderer without bundling Next.js server routes.
const {metafile}=await build({
  stdin:{
    contents:`
      import {createRoot} from 'react-dom/client'
      import Page from './app/page'
      import './app/globals.css'
      createRoot(document.getElementById('root')).render(<Page />)
    `,
    resolveDir:process.cwd(),loader:'tsx'
  },
  define:{
    'process.env.NODE_ENV':'"production"',
    'process.env.NEXT_PUBLIC_STATIC_SITE':'"true"'
  },
  bundle:true,jsx:'automatic',target:'es2022',format:'esm',splitting:true,
  minify:true,outdir:'out',entryNames:'reel-[hash]',metafile:true
})
const entry=Object.entries(metafile.outputs).find(([,info])=>info.entryPoint==='<stdin>')
const script=entry[0].slice('out/'.length)
const css=entry[1].cssBundle.slice('out/'.length)
await cp('public','out',{recursive:true})
await writeFile('out/.nojekyll','')
await writeFile('out/index.html',`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Commit Reel · Your GitHub Year in Motion</title>
  <meta name="description" content="Turn your public GitHub contributions into a 3D film, poster and developer report. Built through vibe coding with AI.">
  <link rel="icon" href="./favicon.svg">
  <link rel="stylesheet" href="./${css}">
  <script type="module" src="./${script}"></script>
</head>
<body><div id="root"></div><noscript>Enable JavaScript to create your reel.</noscript></body>
</html>
`)
