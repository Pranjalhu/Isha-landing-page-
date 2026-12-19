import type { Metadata, Viewport } from 'next';
import type { CSSProperties } from 'react';
import { getSettings } from '@/lib/settings';
import { safeUrl, safeColor } from '@/lib/safe';
import type { Btn, Settings } from '@/lib/types';
import { Icon } from '@/components/Icon';
import { Photo } from '@/components/Photo';

// Static page, rebuilt instantly whenever the admin saves (revalidatePath('/'))
export const dynamic = 'force-static';

const SITE = process.env.SITE_URL || '';
const abs = (u: string) => (u.startsWith('/') && SITE ? SITE.replace(/\/$/, '') + u : u);

export async function generateMetadata(): Promise<Metadata> {
  const s = getSettings();
  const og = s.brand.logo || s.top.photos[0];
  return {
    title: s.brand.pageTitle,
    description: s.brand.metaDescription,
    ...(SITE ? { metadataBase: new URL(SITE) } : {}),
    openGraph: { type: 'website', title: s.brand.pageTitle, description: s.brand.metaDescription, ...(og ? { images: [abs(safeUrl(og))] } : {}) },
    icons: { icon: "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="#0c0a1d" stroke="#ff2e93" stroke-width="4"/><text x="32" y="43" text-anchor="middle" font-family="Georgia,serif" font-size="30" font-style="italic" fill="#ffffff">I</text></svg>') },
  };
}
export async function generateViewport(): Promise<Viewport> {
  return { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: safeColor(getSettings().theme.background, '#0c0a1d') };
}

// Visit counter + live ping (every 25 s while visible, stops after ~17 min)
const BEACON = "(function(){var s;try{s=sessionStorage.getItem('isha_sid');if(!s){s=Math.random().toString(36).slice(2,12);sessionStorage.setItem('isha_sid',s)}}catch(e){s=Math.random().toString(36).slice(2,12)}function p(u){try{navigator.sendBeacon?navigator.sendBeacon(u):fetch(u,{method:'POST',keepalive:true})}catch(e){}}p('/api/hit?s='+s);var n=0,t=setInterval(function(){if(document.visibilityState==='visible'){p('/api/ping?s='+s);if(++n>40)clearInterval(t)}},25000);document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'&&n<=40)p('/api/ping?s='+s)})})();";

const d = (n: number) => ({ '--d': `${n}s` }) as CSSProperties;

function Buttons({ list, still }: { list: Btn[]; still?: boolean }) {
  return (
    <div className="btns">
      {list.filter((b) => b.enabled).map((b, i) => (
        <a key={b.id} className={`xb ${b.style}${still ? ' nofu' : ''}`} href={`/go/${encodeURIComponent(b.id)}`} rel="nofollow noopener" style={d(0.3 + i * 0.08)}>
          <span>{b.label}</span>
          {b.icon && <i><Icon name={b.icon} /></i>}
        </a>
      ))}
    </div>
  );
}

function Avatar({ s }: { s: Settings }) {
  return (
    <div className="av">
      <div className="av-in">{s.brand.logo ? <Photo src={s.brand.logo} alt={s.brand.name} sizes="72px" w={240} priority /> : <Icon name="fas fa-camera" />}</div>
    </div>
  );
}

export default function Page() {
  const s = getSettings();
  const t = s.theme;
  const photos = s.top.photos.filter(Boolean).slice(0, 3);
  const stats = s.brand.stats.filter((x) => x.value || x.label);
  const albums = s.collages.items;
  const stories = albums.filter((a) => a.category && a.images.some(Boolean));
  const vars = {
    '--bg': safeColor(t.background, '#0c0a1d'), '--card': safeColor(t.card, '#17142e'), '--pk': safeColor(t.pink, '#ff2e93'),
    '--vi': safeColor(t.violet, '#7b3cff'), '--or': safeColor(t.orange, '#ff7a45'), '--tx': safeColor(t.text, '#ffffff'), '--mu': safeColor(t.muted, '#b9b4d6'),
  } as CSSProperties;
  const f = s.footer;

  return (
    <div className="ip" style={vars}>
      {s.top.enabled && (
        <header className="top">
          <div className="blob b1" aria-hidden="true" /><div className="blob b2" aria-hidden="true" /><div className="blob b3" aria-hidden="true" />
          <div className="wrap">
            <div className="prof fu">
              <Avatar s={s} />
              <div className="nm">
                <h1>{s.brand.name}{s.brand.verified && <Icon name="fas fa-circle-check" className="ic tick" />}</h1>
                {s.brand.tagline && <p>{s.brand.tagline}</p>}
              </div>
            </div>
            {stats.length > 0 && <div className="stats fu" style={d(0.08)}>{stats.map((x, i) => <div key={i}><b>{x.value}</b><span>{x.label}</span></div>)}</div>}
            {photos.length > 0 && (
              <div className={`bento fu n${photos.length}`} style={d(0.15)}>
                {photos.map((p, i) => <div key={i}><Photo src={p} alt={`${s.brand.name} photo ${i + 1}`} sizes={i === 0 ? '(max-width:520px) 55vw, 260px' : '(max-width:520px) 42vw, 200px'} priority /></div>)}
              </div>
            )}
            <nav aria-label="Contact"><Buttons list={s.buttons} /></nav>
          </div>
        </header>
      )}
      <main>
        {s.collages.enabled && albums.length > 0 && (
          <section className="sec">
            {s.collages.showStories && stories.length > 0 && (
              <div className="stories" aria-label={s.collages.storiesTitle}>
                {stories.map((a) => (
                  <a key={a.id} className="st" href={`#a-${a.id}`}>
                    <span><Photo src={a.images.find(Boolean)!} alt={a.category} sizes="66px" w={240} /></span>
                    <em>{a.category}</em>
                  </a>
                ))}
              </div>
            )}
            <h2>{s.collages.title}</h2>
            <div className="agrid">
              {albums.map((c, n) => {
                const pics = c.images.filter(Boolean).slice(0, 3);
                const href = safeUrl(c.url) !== '#' ? `/album/${encodeURIComponent(c.id)}` : '';
                const inner = (
                  <>
                    <div className={`ag n${pics.length}`}>
                      {pics.map((im, k) => <div className="cf" key={k}><Photo src={im} alt={c.title} sizes={k === 0 ? '(max-width:640px) 62vw, 280px' : '(max-width:640px) 38vw, 180px'} /></div>)}
                      {c.badge && <span className="abadge"><Icon name="fas fa-fire" /> {c.badge}</span>}
                    </div>
                    <div className="afoot">
                      <div className="at"><b>{c.title}</b>{c.text && <small>{c.text}</small>}</div>
                      {href && <span className="go">{s.collages.linkLabel} <Icon name="fas fa-arrow-right" /></span>}
                    </div>
                  </>
                );
                return href
                  ? <a key={c.id} id={`a-${c.id}`} className="acard" href={href} rel="nofollow noopener" aria-label={`${c.title} — ${s.collages.linkLabel}`} style={d(n * 0.08)}>{inner}</a>
                  : <div key={c.id} id={`a-${c.id}`} className="acard" style={d(n * 0.08)}>{inner}</div>;
              })}
            </div>
          </section>
        )}
        {s.hero.enabled && (
          <section className="sec">
            <div className="glass intro">
              {s.hero.badge && <span className="pill">{s.hero.badge}</span>}
              <h3>{s.hero.title} <em>{s.hero.highlight}</em></h3>
              {s.hero.text && <p>{s.hero.text}</p>}
            </div>
          </section>
        )}
        {s.services.enabled && s.services.items.length > 0 && (
          <section className="sec">
            <div className="sh"><h2>{s.services.title}</h2>{s.services.subtitle && <p>{s.services.subtitle}</p>}</div>
            <div className="sgrid">
              {s.services.items.map((x, i) => <div className="glass svc" key={i}><i className="si"><Icon name={x.icon} /></i><h4>{x.title}</h4><p>{x.text}</p></div>)}
            </div>
          </section>
        )}
        {s.bottomCta.enabled && (
          <section className="sec">
            <div className="glass cta"><h3>{s.bottomCta.title}</h3>{s.bottomCta.text && <p>{s.bottomCta.text}</p>}<Buttons list={s.buttons} still /></div>
          </section>
        )}
      </main>
      <footer id="contact">
        <p className="fname">{s.brand.name}</p>
        <p>{f.address}{f.phone && <> | <a href={`tel:${f.phone.replace(/[^+\d]/g, '')}`}>{f.phone}</a></>}</p>
        <div className="fl">
          {f.privacy && <details><summary>Privacy Policy</summary><p>{f.privacy}</p></details>}
          {f.terms && <details><summary>Terms of Service</summary><p>{f.terms}</p></details>}
          {safeUrl(f.supportUrl) !== '#' && <a href={safeUrl(f.supportUrl)} rel="nofollow noopener">Contact Support</a>}
        </div>
        <p>&copy; {new Date().getFullYear()} {s.brand.name}. All Rights Reserved.</p>
        {f.disclaimer && <p className="disc">{f.disclaimer}</p>}
      </footer>
      <script dangerouslySetInnerHTML={{ __html: BEACON }} />
    </div>
  );
}
