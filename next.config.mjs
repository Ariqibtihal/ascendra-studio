// The inline scripts and styles are Next's own: our public pages are files, so they cannot carry a new secret for every visit.
const policy=["default-src 'self'",`script-src 'self' 'unsafe-inline'${process.env.NODE_ENV==='development'?" 'unsafe-eval'":''}`,"style-src 'self' 'unsafe-inline'","img-src 'self' data: blob:","font-src 'self' data:",
  "object-src 'none'","base-uri 'self'","form-action 'self'","frame-ancestors 'self'"].join('; ');
export default {
  devIndicators:false,poweredByHeader:false,serverExternalPackages:['@electric-sql/pglite','pg'],experimental:{cpus:2},
  outputFileTracingIncludes:{'/detector':['./spikes/001-ranked/AutoRank.html']},
  headers:async()=>[
    // The detector sets its own policy. Live apps add things of their own to an overlay, so it goes without one.
    {source:'/((?!overlay/|overlay$|detector|api/|_next/).*)',headers:[{key:'Content-Security-Policy',value:policy},{key:'X-Frame-Options',value:'SAMEORIGIN'},{key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'}]},
    {source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'same-origin'}]},
    // Give the picture a new name when it changes. The original is spikes/001-ranked/ranks.png, used to build the detector.
    {source:'/ranks.webp',headers:[{key:'Cache-Control',value:'public, max-age=31536000, immutable'}]},
    {source:'/overlay/:path*',headers:[{key:'Referrer-Policy',value:'no-referrer'}]},
  ],
};
