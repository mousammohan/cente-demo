'use client'
import {
  useState as useS,
  useEffect,
  useRef,
  createContext,
  useContext,
  ReactNode,
  TouchEvent,
} from 'react'
import {
  ArrowRight,
  ArrowLeft,
  ChevronRight,
  Plus,
  Minus,
  X,
  Heart,
  ShoppingBag,
  UserRound,
  Search,
  Menu,
  SlidersHorizontal,
  Grid2X2,
  Grid3X3,
  Globe,
  Check,
  ZoomIn,
  Play,
} from 'lucide-react'
import useEmblaCarousel from 'embla-carousel-react'
import { flushSync } from 'react-dom'
import Logo from './Logo'
import {
  P,
  groups,
  cats,
  collections,
  looks,
  colors,
  sizes,
  best,
  markets,
  match,
  combine,
  Item,
} from './catalog'
// A Pages export bundles the media for deployment under any repository path.
declare global {
  interface Window {
    centeMedia?: Record<string, string>
  }
}
const embedded = typeof window === 'undefined' ? undefined : window.centeMedia
const asset = (name: string) => embedded?.[name] ?? '/a/' + name
const ids = P.map((p) => p.id),
  img = (k: string) => asset(k + '.webp'),
  front = (id: number, c = 0) => (c ? 'alt' : 'p') + id
const shop = (s = 'Shop All') => '?shop=' + encodeURIComponent(s),
  product = (id: number, c = 0) => '?product=' + id + '&colour=' + c
const stories = [
  [
    'Behind the scenes',
    'In the hard light',
    'The concrete steps sit in shade until late afternoon. For a few minutes, the sun clears the upper deck and draws a line straight across them. That’s where we put the camera.',
    'We kept the reflector low. You can see the light it throws back in the washed edges of the hood and the folds around the pocket. By the next frame the line had already moved.',
    [1, 5, 9],
  ],
  [
    'Campaign film & lookbook',
    'Drop 01 on film',
    'A roll of film, two changes of clothes and a drive from the city to the coast. Follow the first collection from the concrete terraces to the open road.',
    'The silhouettes stay loose as the day warms up. A zip comes undone, a hood falls back and the last layer ends up on the passenger seat.',
    [0, 2, 4, 10],
  ],
  [
    'Community & collaboration',
    'Between frames',
    'We asked the cast to style each other for the last roll. The trousers stayed. Nearly everything else changed hands.',
    'A borrowed tee hangs differently at the shoulder. A folded cuff brings a wider sleeve back to the wrist. Three ways of wearing the same pieces made it into the lookbook.',
    [8, 2, 3],
  ],
  [
    'Design notes',
    'The blue stitch',
    'On a black shirt, the first thing you see is the shape. Look closer and there’s a small blue mark above the É.',
    'That accent connects the print on the back of the Arc tee to the woven label inside the neck. Even on the smallest embroidery, we keep the mark in colour.',
    [0, 10, 11],
  ],
] as const
const care: Record<string, string> = {
  'Shipping & returns':
    'This preview does not ship products or process returns. Delivery rates and return windows will be available when the store opens.',
  'Order tracking':
    'There are no live orders to track in the demo store. A confirmed order and a carrier tracking link will be required after launch.',
  FAQs: 'How do the pieces fit? Check Size & fit on each piece for measurements. Can I save an outfit? Use the heart next to each piece to keep it on this device. Can I place an order? This preview ends at checkout review.',
  Contact:
    'Customer care is offline during the preview. For questions about sizing, visit the fit guide on the product page.',
  Instagram:
    'The official CÉNTE Instagram account has yet to be linked. Browse the campaign journal here.',
  'Privacy policy':
    'Your bag, saved pieces, regional preference, recent searches, filters and viewed items are stored in this browser. Clear site data to remove them. The demo email form validates input without saving or subscribing your address.',
  'Terms & conditions':
    'This demonstration catalogue uses illustrative photography, sizing, pricing and rankings. No sale, reservation or shipment is created by using the preview.',
}
function useLocal<T>(key: string, init: T) {
  const [v, set] = useS(init),
    [ready, start] = useS(false)
  useEffect(() => {
    try {
      const s = localStorage.getItem('arc.' + key)
      if (s) set(JSON.parse(s))
    } catch {}
    start(true)
  }, [key])
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem('arc.' + key, JSON.stringify(v))
      } catch {}
  }, [v, ready, key])
  return [v, set] as const
}
const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
function useSwipe(move: (d: number) => void) {
  const ref = useRef([0, 0])
  return {
    onTouchStart: (e: TouchEvent) => {
      ref.current = [e.touches[0].clientX, e.touches[0].clientY]
    },
    onTouchEnd: (e: TouchEvent) => {
      const t = e.changedTouches[0],
        x = ref.current[0] - t.clientX
      if (Math.abs(x) > Math.max(36, Math.abs(ref.current[1] - t.clientY)))
        move(x > 0 ? 1 : -1)
    },
  }
}
async function api(
  body: object,
): Promise<{
  demo?: boolean
  url?: string
  error?: string
  subscribed?: boolean
}> {
  if (embedded) {
    const { action, email, lines, consent } = body as {
      action: string
      email: string
      lines: Item[]
      consent: boolean
    }
    const valid =
      action === 'newsletter'
        ? consent && email.length <= 254 && /^\S+@\S+\.\S+$/.test(email)
        : action === 'checkout' && lines?.length && combine(lines)
    return valid
      ? { demo: true }
      : { error: 'Check your selections and try again.' }
  }
  try {
    const res = await fetch('/api/store', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
    return (await res.json()) as any
  } catch {
    return { error: 'Connection interrupted. Please retry.' }
  }
}
function search(id: number, q: string) {
  let p = P[id],
    s = [
      p.name,
      p.type,
      p.collection,
      p.fit,
      ...p.colors,
      p.mat,
      p.fit === 'One size' ? 'accessories' : '',
    ]
      .join(' ')
      .toLowerCase()
      .replaceAll('-', ' ')
  return q
    .toLowerCase()
    .trim()
    .replaceAll('-', ' ')
    .split(/\s+/)
    .every((v) => s.includes(v.replace(/s$/, '')))
}
function useStore(initial: string) {
  const [url, setUrl] = useS(initial ? '?' + initial : '/'),
    [panel, open] = useS(''),
    [menu, mega] = useS(''),
    [bag, setBag] = useLocal<Item[]>('bag', []),
    [wish, setWish] = useLocal<number[]>('wish', []),
    [recent, view] = useLocal<number[]>('seen', []),
    [market, region] = useLocal('region-us', 0),
    [terms, save] = useLocal<string[]>('terms', []),
    [error, warn] = useS('')
  const [country, code, rate] = markets[market] || markets[0]
  const money = (price: number, q = 1) =>
    new Intl.NumberFormat(code === 'USD' ? 'en-US' : 'en-IN', {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 0,
    }).format(Math.round(price * rate) * q)
  const params = new URLSearchParams(url.slice(1)),
    id = Number(params.get('product'))
  const close = () => {
    open('')
    mega('')
    warn('')
  }
  const go = (to: string, el?: HTMLElement) => {
    const old = el?.querySelector('img')
    const change = () => {
      history.replaceState({ ...history.state, y: scrollY }, '')
      history.pushState(
        { from: true },
        '',
        location.protocol === 'file:'
          ? '#' + to
          : to === '/'
            ? location.pathname
            : to,
      )
      flushSync(() => {
        close()
        setUrl(to)
      })
      window.scrollTo(0, 0)
    }
    if (
      old &&
      document.startViewTransition &&
      !reduce() &&
      !panel &&
      to !== url
    ) {
      old.style.viewTransitionName = 'garment'
      document.startViewTransition(change)
    } else change()
  }
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const read = () => {
      let y = history.state?.y || 0
      close()
      setUrl(
        (location.protocol === 'file:'
          ? location.hash.slice(1)
          : location.search) || '/',
      )
      requestAnimationFrame(() => requestAnimationFrame(() => scrollTo(0, y)))
    }
    window.addEventListener('popstate', read)
    return () => window.removeEventListener('popstate', read)
  }, [])
  useEffect(() => {
    document.title =
      (params.has('product')
        ? P[id]?.name
        : params.get('shop') || params.get('page') || 'Beyond the Ordinary') +
      ' — CÉNTE'
    if (params.has('product') && P[id])
      view((v) => [id, ...v.filter((n) => n !== id)].slice(0, 8))
    const observer = new IntersectionObserver(
      (items) =>
        items.forEach((i) => {
          if (i.isIntersecting) {
            i.target.classList.add('shown')
            observer.unobserve(i.target)
          }
        }),
      { rootMargin: '50px' },
    )
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [url])
  const add = (...a: Item[]) => {
    const next = combine([...bag, ...a])
    if (!next) {
      warn('Choose a valid size. The preview allows 10 of each variant.')
      return
    }
    setBag(next)
    warn('')
    open('Bag')
  }
  return {
    url,
    params,
    id,
    go,
    open,
    panel,
    close,
    bag,
    setBag,
    wish,
    setWish,
    recent,
    terms,
    save,
    menu,
    mega,
    money,
    add,
    market,
    region,
    country,
    code,
    error,
    warn,
    rate,
  }
}
const Context = createContext<ReturnType<typeof useStore>>(null!),
  useShop = () => useContext(Context)
function A({
  to,
  children,
  cl = '',
  label,
}: {
  to: string
  children: ReactNode
  cl?: string
  label?: string
}) {
  const { go } = useShop()
  return (
    <a
      href={to === '/' ? (embedded ? location.pathname : '/') : to}
      className={cl}
      aria-label={label}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
          e.preventDefault()
          go(to, to.startsWith('?product') ? e.currentTarget : undefined)
        }
      }}
    >
      {children}
    </a>
  )
}
function Photo({
  src,
  alt = '',
  cl = '',
  eager = false,
}: {
  src: string
  alt?: string
  cl?: string
  eager?: boolean
}) {
  return (
    <img
      className={cl}
      loading={eager ? 'eager' : 'lazy'}
      src={img(src)}
      alt={alt}
      draggable="false"
    />
  )
}
function CTA({ children }: { children: ReactNode }) {
  return (
    <span className="cta">
      {children}
      <ArrowRight size={18} />
    </span>
  )
}
function Arrows({
  on,
  label = 'slide',
}: {
  on: (d: number) => void
  label?: string
}) {
  return (
    <div className="arrows">
      <button aria-label={'Previous ' + label} onClick={() => on(-1)}>
        <ArrowLeft />
      </button>
      <button aria-label={'Next ' + label} onClick={() => on(1)}>
        <ArrowRight />
      </button>
    </div>
  )
}
function Header() {
  const { url, menu, mega, open, bag, wish, panel, go } = useShop(),
    [hide, tuck] = useS(false),
    [solid, fill] = useS(false),
    [pic, show] = useS(0)
  useEffect(() => {
    let y = scrollY
    const scroll = () => {
      let top = scrollY,
        hero = document.getElementById('hero')
      if (Math.abs(top - y) > 3) {
        tuck(
          !url.includes('?shop=') &&
            top > y &&
            top > 110 &&
            matchMedia('(min-width:761px)').matches,
        )
        y = top
      }
      fill(
        !hero ||
          (matchMedia('(min-width:761px)').matches &&
            top > hero.offsetHeight - 80) ||
          top >=
            (document.querySelector('.editions') as HTMLElement)?.offsetTop -
              72,
      )
      if (hero && !reduce() && top < hero.offsetHeight)
        hero.style.setProperty('--shift', Math.max(0, top * 0.16) + 'px')
    }
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') mega('')
    }
    scroll()
    tuck(false)
    window.addEventListener('scroll', scroll)
    window.addEventListener('keydown', esc)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('keydown', esc)
    }
  }, [url])
  return (
    <>
      {menu && <div className="dimmer" onMouseEnter={() => mega('')} />}
      <header
        className={[
          solid || url !== '/' || menu ? 'paper' : '',
          hide && !menu && !panel ? 'up' : '',
        ].join(' ')}
        onMouseLeave={() => mega('')}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) mega('')
        }}
      >
        <div className="bar" tabIndex={0}>
          <div className="marquee">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} aria-hidden={i > 0}>
                <span>Discover the new collection</span>
                <span>CÉNTE — Beyond the Ordinary</span>
                <span>Explore everyday essentials</span>
              </div>
            ))}
          </div>
        </div>
        <nav>
          <button
            className="mobile"
            aria-label="Open menu"
            onClick={() => open('Menu')}
          >
            <Menu />
          </button>
          <div className="links">
            {['Shop', 'New In', 'Collections', 'Universe'].map((t, i) => (
              <button
                className="line"
                key={t}
                onMouseEnter={() => {
                  mega(i % 2 ? '' : t)
                  show(i)
                }}
                aria-expanded={i % 2 ? undefined : menu === t}
                onClick={() =>
                  i % 2
                    ? go(i === 1 ? shop('New Arrivals') : '?page=Universe')
                    : mega(t)
                }
              >
                {t}
              </button>
            ))}
          </div>
          <A cl="brand" to="/" label="CÉNTE home">
            <Logo />
          </A>
          <div className="tools" onMouseEnter={() => mega('')}>
            <button aria-label="Search" onClick={() => open('Search')}>
              <Search />
            </button>
            <button
              className="desktop"
              aria-label="Account"
              onClick={() => open('Account')}
            >
              <UserRound />
            </button>
            <A cl="desktop" label="Wishlist" to="?page=Wishlist">
              <Heart fill={wish.length ? 'currentColor' : 'none'} />
            </A>
            <button aria-label="Shopping bag" onClick={() => open('Bag')}>
              <ShoppingBag />
              <span>({bag.reduce((s, i) => s + i.q, 0)})</span>
            </button>
          </div>
        </nav>
        {menu && (
          <div className="mega">
            {Object.entries(groups).map(([key, items], i) => (
              <div key={key}>
                <b>{key}</b>
                {items.map((s, j) => (
                  <div
                    key={s}
                    style={{ animationDelay: j * 30 + 'ms' }}
                    onMouseEnter={() => show((i + j) % 4)}
                  >
                    <A cl="line" to={shop(s)}>
                      {s}
                    </A>
                  </div>
                ))}
              </div>
            ))}
            {[pic, (pic + 1) % 4].map((n) => (
              <A key={n} to={shop(cats[n])}>
                <Photo src={'cats' + n} />
                {cats[n]}
              </A>
            ))}
          </div>
        )}
      </header>
    </>
  )
}
function Hero() {
  const titles = [
    'Beyond the Ordinary',
    'The First Drop',
    'Core Essentials',
    'Off Duty',
  ]
  const [i, set] = useS(0),
    move = (d: number) => set((n) => (n + d + titles.length) % titles.length)
  return (
    <section id="hero" {...useSwipe(move)} aria-label="Campaign">
      <div className="heroBg">
        <picture className={i === 0 ? 'active' : ''}>
          <source
            media="(max-aspect-ratio: 4/5)"
            srcSet={img('atelier-mobile')}
          />
          <img
            src={img('atelier-wide')}
            fetchPriority="high"
            alt="Chocolate wool, ivory ribbing and a burgundy collar in the CÉNTE autumn campaign"
          />
        </picture>
        {collections.map((t, n) => (
          <picture key={t} className={i === n + 1 ? 'active' : ''}>
            <source
              media="(max-aspect-ratio: 4/5)"
              type="image/avif"
              srcSet={asset('mob' + n + '.avif')}
            />
            <source media="(max-aspect-ratio: 4/5)" srcSet={img('mob' + n)} />
            {!n && <source type="image/avif" srcSet={asset('hero0.avif')} />}
            <img
              src={img('hero' + n)}
              fetchPriority="low"
              alt={
                [
                  'Two models wearing the Arc tee and washed hoodie on sunlit concrete terraces',
                  'Boxy cotton tee on the terrace',
                  'Off Duty on the coastal road',
                ][n]
              }
            />
          </picture>
        ))}
      </div>
      <div className="campaign" key={i} aria-live="polite">
        <span>FW26 · 0{i + 1}</span>
        <h1>{titles[i]}</h1>
        <div className="hero-actions">
          <A to={shop(i ? collections[i - 1] : 'New Arrivals')}>Shop Now</A>
          <A to={shop('View All Collections')}>Collection</A>
        </div>
      </div>
      <div className="controls">
        <div className="ticks">
          {titles.map((t, n) => (
            <button
              key={t}
              aria-label={t}
              aria-pressed={n === i}
              onClick={() => set(n)}
            />
          ))}
        </div>
        <Arrows on={move} />
      </div>
    </section>
  )
}
function HeartBtn({ id }: { id: number }) {
  const { wish, setWish } = useShop(),
    liked = wish.includes(id)
  return (
    <button
      className="heart"
      aria-label={(liked ? 'Unsave ' : 'Save ') + P[id].name}
      aria-pressed={liked}
      onClick={() =>
        setWish(liked ? wish.filter((n) => n !== id) : [id, ...wish])
      }
    >
      <Heart fill={liked ? 'currentColor' : 'none'} />
    </button>
  )
}
type Select<T> = { id: number; value: T; pick: (v: T) => void }
function Swatch({
  id,
  value,
  pick,
  big = false,
}: Select<number> & { big?: boolean }) {
  return (
    <div className={'swatch ' + (big ? 'large' : '')}>
      {P[id].colors.map((s, j) => (
        <button
          key={s}
          title={s}
          aria-label={s}
          aria-pressed={j === value}
          onClick={() => pick(j)}
        >
          {big ? (
            <Photo src={front(id, j)} />
          ) : (
            <i style={{ background: colors[s] }} />
          )}
        </button>
      ))}
    </div>
  )
}
function Sizes({ id, value, pick }: Select<string>) {
  return (
    <div className="sizes">
      {P[id].sizes.map((s) => (
        <button key={s} aria-pressed={s === value} onClick={() => pick(s)}>
          {s}
        </button>
      ))}
    </div>
  )
}
function Card({
  id,
  initial = 0,
  studio = false,
}: {
  id: number
  initial?: number
  studio?: boolean
}) {
  const { money, add, open } = useShop(),
    p = P[id],
    [c, color] = useS(initial),
    [flip, swap] = useS(false),
    url = product(id, c)
  return (
    <article className="card">
      <div
        className={'tile ' + (flip ? 'flip' : '')}
        {...useSwipe(() => swap(!flip))}
      >
        <A to={url} label={p.name + ' in ' + p.colors[c]}>
          <Photo
            src={studio ? (c ? 'life' + id : 'studio' + id) : front(id, c)}
            alt={p.name}
            cl="pack"
          />
          <Photo
            src={studio ? front(id, c) : (c ? 'life' : 'wear') + id}
            cl="model"
          />
        </A>
        {studio && id < 8 && <span className="newtag">New In</span>}
        <HeartBtn id={id} />
        <div className="quick">
          <Sizes id={id} value="" pick={(size) => add({ id, c, size, q: 1 })} />
        </div>
      </div>
      <div className="meta">
        <A to={url}>
          {p.name}
          <span>{money(p.price)}</span>
        </A>
        <button
          aria-label={'Quick add ' + p.name}
          onClick={() => open('Quick:' + id + ':' + c)}
        >
          <Plus size={18} />
        </button>
      </div>
      <Swatch id={id} value={c} pick={color} />
    </article>
  )
}
function Grid({
  items,
  title = '',
  more = false,
  dense = false,
  filter = [],
}: {
  items: readonly number[]
  title?: string
  more?: boolean
  dense?: boolean
  filter?: string[]
}) {
  return (
    <>
      {title && (
        <div className="head">
          <h2>{title}</h2>
          {more && (
            <A to={shop()}>
              <CTA>View all</CTA>
            </A>
          )}
        </div>
      )}
      <div className={'grid ' + (dense ? 'dense' : '')}>
        {items.map((id) => (
          <Card
            key={id}
            id={id}
            initial={Math.max(
              0,
              P[id].colors.findIndex((x) => filter.includes(x)),
            )}
          />
        ))}
      </div>
    </>
  )
}
function Rail() {
  const [ref, api] = useEmblaCarousel({
    align: 'start',
    dragFree: true,
    containScroll: 'trimSnaps',
  })
  const [progress, set] = useS(0)
  useEffect(() => {
    if (api) {
      let fn = () => set(api.scrollProgress())
      api.on('scroll', fn)
      return () => {
        api.off('scroll', fn)
      }
    }
  }, [api])
  return (
    <section>
      <div className="head">
        <h2>
          Best sellers
        </h2>
        <Arrows
          label="products"
          on={(d) => {
            if (api) {
              let n = api.scrollSnapList().length
              api.scrollTo((api.selectedScrollSnap() + d + n) % n)
            }
          }}
        />
      </div>
      <div className="rail" ref={ref}>
        <div>
          {best.slice(0, 8).map((id) => (
            <Card key={id} id={id} />
          ))}
        </div>
      </div>
      <div className="progress">
        <i style={{ transform: 'translateX(' + progress * 100 + '%)' }} />
      </div>
    </section>
  )
}
function Categories() {
  return (
    <div className="categories">
      {cats.map((s, i) => (
        <A key={s} to={shop(s)} cl="editor">
          <Photo src={'cats' + i} alt={s} />
          <span>
            {s}
            <ArrowRight />
          </span>
        </A>
      ))}
    </div>
  )
}
function Lookbook() {
  const [n, change] = useS(0),
    [index, select] = useS(0),
    { money, add, open } = useShop()
  const next = (d: number) => {
      change((n + 3 + d) % 3)
      select(0)
    },
    items = looks[n],
    id = items[index],
    p = P[id]
  const [choices, set] = useS<Record<number, number>>({}),
    c = choices[id] || 0
  const points = [
    [
      [39, 33],
      [61, 65],
      [53, 5],
    ],
    [
      [42, 25],
      [41, 59],
      [57, 42],
    ],
    [
      [36, 32],
      [51, 26],
      [58, 65],
    ],
  ][n]
  const move = (d: number) => select((index + 3 + d) % 3)
  return (
    <section id="looks">
      <div className="head">
        <h2>Shop the look</h2>
        <div className="row">
          LOOK 0{n + 1} / 03
          <Arrows on={next} label="look" />
        </div>
      </div>
      <div className="look">
        <div className="outfit" {...useSwipe(next)}>
          <Photo src={'looks' + n} key={n} alt={'Outfit ' + (n + 1)} />
          {items.map((it, k) => (
            <button
              key={it}
              aria-label={P[it].name}
              aria-pressed={k === index}
              className="spot"
              onClick={() => select(k)}
              style={{ left: points[k][0] + '%', top: points[k][1] + '%' }}
            >
              <Plus size={16} />
            </button>
          ))}
        </div>
        <div className="styling" {...useSwipe(move)}>
          <div className="mini" key={id}>
            <div className="focus">
              <A to={product(id, c)}>
                <Photo src={front(id, c)} alt={p.name} />
              </A>
              <HeartBtn id={id} />
            </div>
            <div className="row">
              <A to={product(id, c)}>{p.name}</A>
              {money(p.price)}
            </div>
            <div className="row">
              <span>{p.colors[c]}</span>
              <Swatch
                id={id}
                value={c}
                pick={(v) => set({ ...choices, [id]: v })}
              />
            </div>
            <Sizes
              id={id}
              value=""
              pick={(size) => add({ id, size, c, q: 1 })}
            />
            <small>Choose a size to add this piece</small>
            <div className="row">
              0{index + 1} / 03
              <Arrows on={move} label="piece" />
            </div>
            <button
              className="black"
              onClick={() =>
                open(
                  'Set:' +
                    n +
                    ':' +
                    items.map((it) => choices[it] || 0).join(''),
                )
              }
            >
              Shop full look ·{' '}
              {money(items.reduce((a, b) => a + P[b].price, 0))}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
function Universe({ full = false }) {
  return (
    <section>
      <div className="head">
        <h2>Inside CÉNTE.</h2>
        {!full && (
          <A to="?page=Universe">
            <CTA>Explore the universe</CTA>
          </A>
        )}
      </div>
      <div className="universe">
        {stories.slice(0, full ? 4 : 2).map(([tag, t], i) => (
          <A key={t} cl="reveal" to={'?story=' + i}>
            <div>
              <Photo src={'stories' + i} alt={t} />
              {i === 1 && <Play color="white" size={52} />}
            </div>
            <small>{tag}</small>
            <h3>{t}</h3>
          </A>
        ))}
      </div>
    </section>
  )
}
function Story({ i }: { i: number }) {
  let [tag, title, p, q, items] = stories[i]
  return (
    <>
      <article className="story">
        <div>
          <A to="?page=Universe">
            <CTA>Inside CÉNTE</CTA>
          </A>
          <h1>{title}</h1>
          <small>{tag}</small>
          <p>{p}</p>
          <p>{q}</p>
        </div>
        {i === 1 ? (
          <video
            poster={img('stories1')}
            playsInline
            controls
            src={asset('roll.mp4')}
            aria-label="Drop 01 photographic montage"
          />
        ) : (
          <Photo src={'stories' + i} alt={title} />
        )}
      </article>
      <Grid items={items} title="Shop the story" />
    </>
  )
}
const campaigns = [
  ['Accessories', 'caps', shop('Accessories')],
  ['Hoodies & Sweatshirts', 'salon', shop(cats[0])],
  ['T-Shirts', 'sofa', shop('T-Shirts')],
  ['Trousers', 'looks2', shop('Trousers')],
  ['Off Duty', 'mob2', shop('Off Duty')],
]
function Runway() {
  return (
    <section className="runway">
      {campaigns.map(([name, shot, to]) => (
        <A key={name} cl="editor fullCampaign" to={to}>
          <Photo src={shot} />
          <div>
            <span>FW2026</span>
            <h2>{name}</h2>
            <b>Shop Now</b>
          </div>
        </A>
      ))}
      <A cl="editor feature" to="?page=Universe">
        <Photo src="stories2" />
        <div>
          <span>Inside CÉNTE</span>
          <h2>The Community</h2>
          <b>Discover More</b>
        </div>
      </A>
      <A cl="editor feature" to="?shop=Matching%20Sets">
        <Photo src="hero0" />
        <div>
          <span>Styled by CÉNTE</span>
          <h2>Shop the Look</h2>
          <b>Explore Looks</b>
        </div>
      </A>
      <div className="editions">
        {[...collections, 'Best Sellers'].map((t, k) => (
          <A key={t} to={shop(t)}>
            <Photo src={['mob0', 'mob1', 'looks1', 'looks0'][k]} />
            <h3>{t}</h3>
            <u>Explore {k === 3 ? 'selection' : 'collection'}</u>
            <p>
              {k === 3
                ? 'The pieces everyone reaches for'
                : P.filter((p) => p.collection === t).length + ' pieces'}
            </p>
          </A>
        ))}
      </div>
    </section>
  )
}
function Home() {
  return (
    <>
      <Hero />
      <Categories />
      <Runway />
      <div className="desktopStory">
        <Grid title="New arrivals" more items={ids.slice(0, 8)} />
        <section className="split">
          {[1, 2].map((i) => (
            <A key={i} to={shop(collections[i])} cl="editor reveal">
              <Photo src={'mob' + i} />
              <div>
                <h2>{i === 1 ? 'The core collection' : 'Off duty'}</h2>
                <CTA>{i === 1 ? 'Shop essentials' : 'Explore the drop'}</CTA>
              </div>
            </A>
          ))}
        </section>
        <Lookbook />
        <Rail />
        <Universe />
      </div>
    </>
  )
}
function Modal({
  title,
  kind = '',
  children,
  close,
}: {
  title: string
  kind?: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!,
      old = document.activeElement as HTMLElement
    d.showModal()
    document.body.style.overflow = 'hidden'
    ;(d.querySelector('input[type=search]') as HTMLElement)?.focus()
    return () => {
      d.close()
      document.body.style.overflow = ''
      old?.focus?.({ preventScroll: true })
    }
  }, [])
  const dismiss = () => {
    const d = ref.current!
    if (reduce()) {
      close()
      return
    }
    d.classList.add('exit')
    setTimeout(() => {
      if (d.open) close()
    }, 240)
  }
  return (
    <dialog
      className={kind}
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault()
        dismiss()
      }}
      onClick={(e) => {
        if (e.target === ref.current) dismiss()
      }}
    >
      <div className="drawer">
        <div className="drawerHead">
          <h3>{title}</h3>
          <button aria-label="Close" onClick={dismiss}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
const sorts = [
  'Featured',
  'Newest',
  'Price low to high',
  'Price high to low',
  'Best selling',
]
type Filters = Record<string, string[]>
function Collection({ group, q }: { group: string; q: string }) {
  const { open, close, panel, money } = useShop(),
    [f, set] = useLocal<Filters>('filter.' + group, {}),
    [sort, order] = useLocal('sort.' + group, group === 'Best Sellers' ? 4 : 0),
    [dense, toggle] = useLocal('density', false)
  const [tab, selectTab] = useS(0)
  const prices = [
    'Under ' + money(75),
    money(75) + ' – ' + money(110),
    'Over ' + money(110),
  ]
  const facets: Filters = {
    Size: [...sizes, 'One size'],
    Colour: Object.keys(colors),
    'Product type': [...new Set(P.map((p) => p.type))],
    Price: ['0', '1', '2'],
    Availability: ['Available to try (demo)'],
    Collection: collections,
    Fit: [...new Set(P.map((p) => p.fit))],
  }
  const update = (k: string, s: string) => {
    let v = f[k] || []
    set({ ...f, [k]: v.includes(s) ? v.filter((i) => i !== s) : [...v, s] })
  }
  const selected = Object.entries(f).flatMap(([k, v]) => v.map((s) => [k, s]))
  const results = ids
    .filter((id) => {
      let p = P[id],
        values: Filters = {
          Size: p.sizes,
          Colour: p.colors,
          'Product type': [p.type],
          Price: [p.price < 75 ? '0' : p.price <= 110 ? '1' : '2'],
          Availability: facets.Availability,
          Collection: [p.collection],
          Fit: [p.fit],
        }
      return (
        match(id, group) &&
        search(id, q) &&
        Object.entries(f).every(
          ([k, list]) =>
            !list.length || list.some((s) => values[k]?.includes(s)),
        )
      )
    })
    .sort(
      (a, b) =>
        [
          0,
          a - b,
          P[a].price - P[b].price,
          P[b].price - P[a].price,
          best.indexOf(a) - best.indexOf(b),
        ][sort],
    )
  const options = (k: string) => (
    <div className="opts">
      {facets[k].map((s) => (
        <button
          key={s}
          aria-pressed={f[k]?.includes(s) || false}
          onClick={() => update(k, s)}
        >
          {k === 'Price' ? prices[+s] : s}
        </button>
      ))}
    </div>
  )
  const heading = q
    ? '“' + q + '”'
    : group === 'View All Collections'
      ? 'CÉNTE Collections'
      : group === 'New Arrivals'
        ? 'CÉNTE New Arrivals'
        : group
  const gallery = group === 'View All Collections'
  const orderIds = [1, 3, 5, 4, 0, 2, 7, 6, 10, 11, 8, 9]
  const shown =
    sort === 0 && group !== 'Best Sellers'
      ? [...results].sort((a, b) => orderIds.indexOf(a) - orderIds.indexOf(b))
      : results
  const collage =
    group === 'Off Duty'
      ? ['mob2', 'looks1']
      : group === 'Core Essentials'
        ? ['looks2', 'sofa']
        : ['salon', 'atelier-mobile', 'sofa']
  return (
    <div className="catalogue">
      <div className="catalogBar">
        <div className="strip">
          {['New Arrivals', ...cats, 'Shorts', 'Shop All', ...collections].map(
            (t) => (
              <A key={t} cl={t === group ? 'current' : ''} to={shop(t)}>
                {t}
              </A>
            ),
          )}
        </div>
        <div className="catalogTitle">
          <h1>
            {heading}
            <sup>{results.length}</sup>
          </h1>
          <button onClick={() => open('Filter & sort')}>
            <SlidersHorizontal size={15} /> Filter | Sort{' '}
            {selected.length ? '(' + selected.length + ')' : ''}
          </button>
        </div>
        <div className="mode">
          {['Products', 'Matching Sets', 'Editorial'].map((label, n) => (
            <button
              key={label}
              aria-pressed={tab === n}
              onClick={() => {
                selectTab(n)
                window.scrollTo(0, 0)
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {tab === 1 ? (
        <Lookbook />
      ) : tab === 2 ? (
        <>
          <div className="editorialTab">
            {collage.map((pic, n) => (
              <A key={pic} to={'?story=' + n} cl="editor">
                <Photo src={pic} />
                <span>{stories[n][1]}</span>
              </A>
            ))}
          </div>
          <Universe full />
        </>
      ) : (
        <>
          {(selected.length > 0 || sort === 4) && (
            <div className="filterbar">
              
              {selected.map(([k, s]) => (
                <button key={k + s} onClick={() => update(k, s)}>
                  {k === 'Price' ? prices[+s] : s}
                  <X size={13} />
                </button>
              ))}
              {!!selected.length && (
                <button className="under" onClick={() => set({})}>
                  Clear filters
                </button>
              )}
            </div>
          )}
          {group === 'Matching Sets' && <Lookbook />}
          {gallery && (
            <div className="collectionShots">
              {collections.map((t, i) => (
                <A key={i} cl="editor" to={shop(t)}>
                  <Photo src={'mob' + i} />
                  <span>{t}</span>
                </A>
              ))}
            </div>
          )}
          {results.length ? (
            <div
              key={JSON.stringify(f) + sort}
              className={'grid feed ' + (dense ? 'dense' : '')}
            >
              {shown.flatMap((id, n) => {
                const cards = [
                  <Card
                    studio
                    key={id}
                    id={id}
                    initial={Math.max(
                      0,
                      P[id].colors.findIndex((x) => f.Colour?.includes(x)),
                    )}
                  />,
                ]
                if (
                  !dense &&
                  !q &&
                  !selected.length &&
                  (n + 1) % 4 === 0 &&
                  shown.length >= 4
                ) {
                  const k = Math.floor(n / 4),
                    pic =
                      shown.length === 4
                        ? shown.includes(1)
                          ? 'salon'
                          : shown.includes(2)
                            ? 'sofa'
                            : shown.includes(7)
                              ? 'looks1'
                              : 'mob1'
                        : collage[k % collage.length]
                  cards.push(
                    <A
                      cl="campaignInsert"
                      key={pic + k}
                      label="Discover the campaign"
                      to={
                        pic === 'salon'
                          ? product(1)
                          : pic === 'sofa'
                            ? product(2)
                            : '?story=' + k
                      }
                    >
                      <Photo src={pic} />
                    </A>,
                  )
                }
                return cards
              })}
            </div>
          ) : (
            <div className="empty">
              <h2>No matching pieces</h2>
              <button
                onClick={() => {
                  set({})
                  if (q) open('Search')
                }}
              >
                {q ? 'Try another search' : 'Clear filters'}
              </button>
              <A to={shop()}>Shop all</A>
            </div>
          )}
        </>
      )}
      {panel === 'Filter & sort' && (
        <Modal title={panel} kind="sheet" close={close}>
          <div className="scroll">
            <button className="row" onClick={() => toggle(!dense)}>
              {dense ? <Grid2X2 /> : <Grid3X3 />} Change grid density
            </button>
            <details open>
              <summary>Sort by</summary>
              <div className="opts">
                {sorts.map((s, n) => (
                  <button
                    key={s}
                    onClick={() => order(n)}
                    aria-pressed={sort === n}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </details>
            {Object.keys(facets).map((k) => (
              <details key={k} open={k === 'Size' || k === 'Colour'}>
                <summary>{k}</summary>
                {options(k)}
              </details>
            ))}
          </div>
          <div className="bottom row">
            <button
              onClick={() => {
                set({})
                order(0)
              }}
            >
              Reset
            </button>
            <button className="black" onClick={close}>
              View {results.length} pieces
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
function Buy({
  id,
  start = 0,
  compact = false,
  onColor,
}: {
  id: number
  start?: number
  compact?: boolean
  onColor?: (c: number) => void
}) {
  const { money, open, add, error, warn } = useShop(),
    p = P[id],
    [c, set] = useS(start),
    [size, pick] = useS(p.sizes.length === 1 ? 'One size' : ''),
    [required, ask] = useS(false)
  function buy() {
    if (!size) {
      ask(true)
      return
    }
    add({ id, c, size, q: 1 })
  }
  const choose = (
    <Sizes
      id={id}
      value={size}
      pick={(s) => {
        pick(s)
        ask(false)
        warn('')
      }}
    />
  )
  return (
    <div className={'buy ' + (compact ? 'compact' : '')}>
      {compact && (
        <A to={product(id, c)}>
          <Photo cl="summaryImg" src={front(id, c)} alt={p.name} />
        </A>
      )}
      <div className="row">
        <h2>{p.name}</h2>
        <HeartBtn id={id} />
      </div>
      {money(p.price)}
      <p>Colour &nbsp; {p.colors[c]}</p>
      <Swatch
        id={id}
        value={c}
        big
        pick={(v) => {
          set(v)
          onColor?.(v)
        }}
      />
      <div className="row sizeHead">
        <span>{required ? 'Select a size to continue' : 'Size'}</span>
        {!compact && (
          <button className="under" onClick={() => open('Size & fit')}>
            Size & fit guide
          </button>
        )}
      </div>
      {choose}
      <div className="action">
        {required && !compact && <div className="mobile">{choose}</div>}
        <button className="black" onClick={buy}>
          {required ? 'Select size' : 'Add to bag'}{' '}
          <span>{money(p.price)}</span>
        </button>
        {error && <p role="alert">{error}</p>}
      </div>
      {compact ? (
        <A cl="under" to={product(id, c)}>
          View details
        </A>
      ) : (
        <>
          <p>{p.desc}</p>
          <small>FW2026 · The First Drop</small>
          {Object.entries({
            'Size & fit':
              p.fit === 'One size'
                ? 'One size. See the guide for dimensions.'
                : p.fit +
                  ' cut. ' +
                  ([0, 2, 7, 8, 11].includes(id)
                    ? 'Model reference 175 cm, size M.'
                    : 'Model reference 186 cm, size L.'),
            'Materials & care':
              p.mat +
              '. ' +
              (p.fit === 'One size'
                ? 'Spot clean and dry flat.'
                : 'Wash inside out with like colours at 30°C. Air dry away from direct sun.'),
            'Shipping & returns': care['Shipping & returns'],
          }).map(([key, v]) => (
            <details key={key}>
              <summary>{key}</summary>
              <p>{v}</p>
            </details>
          ))}
        </>
      )}
    </div>
  )
}
function PDP({ id }: { id: number }) {
  const { params, recent, go, close, panel } = useShop(),
    p = P[id],
    [c, set] = useS(+(params.get('colour') === '1')),
    [index, setIndex] = useS(0),
    [zoom, enlarge] = useS(-1),
    [scale, magnify] = useS(false)
  const group = looks.find((l) => l.includes(id)) || [1, 2, 3]
  const gallery = [
    front(id, c),
    (c ? 'life' : 'wear') + id,
    'back' + id,
    'detail' + id,
    front(id, 1 - c),
    (c ? 'wear' : 'life') + id,
  ]
  const labels = [
    p.colors[c],
    'On model · ' + p.colors[c],
    'Back · ' + p.colors[0],
    'Detail · ' + p.colors[0],
    p.colors[1 - c],
    'On model · ' + p.colors[1 - c],
  ]
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Product',
            name: p.name,
            description: p.desc,
            brand: { '@type': 'Brand', name: 'CÉNTE' },
            image: img(front(id, c)),
            color: p.colors[c],
          }),
        }}
      />
      <div className="detailPage">
        <div>
          <div
            className="gallery"
            key={c}
            onScroll={(e) => {
              let el = e.currentTarget
              setIndex(Math.round(el.scrollLeft / el.clientWidth))
            }}
          >
            {gallery.map((src, n) => (
              <button
                aria-label={'Zoom ' + labels[n]}
                key={src}
                className={/^(alt|p|back)/.test(src) ? 'flat' : ''}
                onClick={() => {
                  enlarge(n)
                  magnify(false)
                }}
              >
                <Photo
                  eager={n < 2}
                  src={src}
                  alt={p.name + ' · ' + labels[n]}
                />
                {n === 0 && <ZoomIn />}
              </button>
            ))}
          </div>
          <div className="mobile galleryProgress">
            <i style={{ transform: 'translateX(' + index * 100 + '%)' }} />
            {labels[index]}
          </div>
        </div>
        <aside>
          <button
            onClick={() => (history.state?.from ? history.back() : go(shop()))}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <Buy
            id={id}
            start={c}
            onColor={(v) => {
              set(v)
              setIndex(0)
              history.replaceState(history.state, '', product(id, v))
            }}
          />
        </aside>
      </div>
      <Grid items={group.filter((x) => x !== id)} title="Complete the look" />
      <Grid
        title="You may also like"
        items={best.filter((x) => x !== id && !group.includes(x)).slice(0, 4)}
      />
      {recent.some((x) => x !== id) && (
        <Grid
          title="Recently viewed"
          items={recent.filter((x) => x !== id).slice(0, 4)}
        />
      )}
      {zoom >= 0 && (
        <Modal title={labels[zoom]} kind="zoom" close={() => enlarge(-1)}>
          <div
            className={scale ? 'magnified' : 'fit'}
            onClick={() => magnify(!scale)}
          >
            <Photo src={gallery[zoom]} alt={labels[zoom]} />
          </div>
          <Arrows
            on={(d) => {
              magnify(false)
              enlarge((zoom + d + 6) % 6)
            }}
          />
        </Modal>
      )}
      {panel === 'Size & fit' && (
        <Modal title={panel} kind="sheet" close={close}>
          <div className="scroll">
            <h3>{p.name}</h3>
            <p>Measurements in centimetres</p>
            {p.fit === 'One size' ? (
              <p>
                {id === 7
                  ? 'Bag dimensions 25 × 16 × 7 cm. Adjustable strap.'
                  : 'Fits a head circumference of 54–60 cm.'}
              </p>
            ) : (
              <>
                <p>
                  Measure around your chest and natural waist. Choose your usual
                  size for the intended {p.fit.toLowerCase()} fit.
                </p>
                <table>
                  <thead>
                    <tr>
                      <th>Size</th>
                      <th>Chest</th>
                      <th>Waist</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sizes.map((s, i) => (
                      <tr key={s}>
                        <td>{s}</td>
                        <td>
                          {80 + i * 6}–{86 + i * 6}
                        </td>
                        <td>
                          {64 + i * 6}–{70 + i * 6}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )}
          </div>
        </Modal>
      )}
    </>
  )
}
function SearchPanel() {
  const { money, terms, save, go } = useShop(),
    [q, set] = useS(''),
    [sel, point] = useS(-1)
  const found = ids.filter((id) => search(id, q)),
    options = found.slice(0, 6)
  const remember = () => {
    if (q.trim())
      save([q.trim(), ...terms.filter((t) => t !== q.trim())].slice(0, 5))
  }
  function submit() {
    remember()
    go(
      sel >= 0
        ? product(options[sel])
        : shop() + '&q=' + encodeURIComponent(q.trim()),
    )
  }
  return (
    <div className="scroll searching">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <input
          type="search"
          aria-label="Search pieces"
          placeholder="What are you looking for?"
          maxLength={80}
          value={q}
          onChange={(e) => {
            set(e.target.value)
            point(-1)
          }}
          onKeyDown={(e) => {
            if (options.length && ['ArrowDown', 'ArrowUp'].includes(e.key)) {
              e.preventDefault()
              point(
                (sel + (e.key === 'ArrowUp' ? -1 : 1) + options.length) %
                  options.length,
              )
            }
          }}
        />
        <button aria-label="View results">
          <ArrowRight />
        </button>
      </form>
      <div>
        <div>
          {terms.length > 0 && (
            <>
              <div className="row">
                Recent searches
                <button className="under" onClick={() => save([])}>
                  Clear
                </button>
              </div>
              {terms.map((t) => (
                <button
                  key={t}
                  onClick={() => {
                    set(t)
                    point(-1)
                  }}
                >
                  {t}
                </button>
              ))}
            </>
          )}
          <small>Popular searches</small>
          {['Hoodie', 'T-shirt', 'Trousers'].map((t) => (
            <button
              key={t}
              onClick={() => {
                set(t)
                point(-1)
              }}
            >
              {t}
            </button>
          ))}
          <small>Recommended categories</small>
          {cats.map((t) => (
            <A key={t} to={shop(t)}>
              {t}
            </A>
          ))}
        </div>
        <div>
          {options.map((id, i) => (
            <button
              className={'suggest ' + (sel === i ? 'chosen' : '')}
              key={id}
              onClick={() => {
                remember()
                go(product(id))
              }}
            >
              <Photo src={front(id)} />
              {P[id].name}
              <span>{money(P[id].price)}</span>
            </button>
          ))}
          {found.length ? (
            <button
              className="under"
              onClick={() => {
                remember()
                go(shop() + '&q=' + encodeURIComponent(q.trim()))
              }}
            >
              View all {found.length} results
            </button>
          ) : (
            <p>No results for “{q}”. Try a colour or category.</p>
          )}
        </div>
      </div>
    </div>
  )
}
function Outfit({ n, cs }: { n: number; cs: string }) {
  const { add, money } = useShop(),
    [pieces, set] = useS<Item[]>(
      looks[n].map((id, i) => ({
        id,
        c: +cs[i],
        q: 1,
        size: P[id].sizes.length === 1 ? 'One size' : '',
      })),
    ),
    [ask, show] = useS(false)
  return (
    <>
      <div className="scroll">
        {pieces.map((p) => (
          <div className="setPiece" key={p.id}>
            <div className="row">
              <Photo src={front(p.id, p.c)} />
              {P[p.id].name}
              <Swatch
                id={p.id}
                value={p.c}
                pick={(c) =>
                  set(pieces.map((it) => (it === p ? { ...p, c } : it)))
                }
              />
            </div>
            <Sizes
              id={p.id}
              value={p.size}
              pick={(size) =>
                set(pieces.map((it) => (it === p ? { ...p, size } : it)))
              }
            />
          </div>
        ))}
      </div>
      <div className="bottom">
        {ask && pieces.some((it) => !it.size) && (
          <p role="alert">Choose a size for every piece</p>
        )}
        <button
          className="black"
          onClick={() => (combine(pieces) ? add(...pieces) : show(true))}
        >
          Add full look · {money(pieces.reduce((s, i) => s + P[i.id].price, 0))}
        </button>
      </div>
    </>
  )
}
function Bag({ checkout = false }: { checkout?: boolean }) {
  const {
      bag,
      setBag,
      money,
      wish,
      setWish,
      open,
      market,
      country,
      close,
      rate,
    } = useShop(),
    [busy, set] = useS(false),
    [msg, display] = useS('')
  const update = (a: Item, q: number) =>
    setBag(
      q
        ? bag.map((b) => (b === a ? { ...b, q } : b))
        : bag.filter((b) => b !== a),
    )
  const review = async () => {
    set(true)
    const res = await api({ action: 'checkout', lines: bag, market })
    set(false)
    if (res.url) location.assign(res.url)
    else
      display(
        res.demo
          ? 'Demo review complete. Your selections are valid. No payment was taken and no order was placed.'
          : res.error || 'Please try again.',
      )
  }
  const subtotal =
    bag.reduce((s, i) => s + Math.round(P[i.id].price * rate) * i.q, 0) / rate
  if (!bag.length)
    return (
      <div className="empty">
        <ShoppingBag size={60} />
        <h2>Your bag is empty</h2>
        <A cl="black" to={shop('New Arrivals')}>
          Shop new arrivals
        </A>
        <button onClick={close}>Continue browsing</button>
      </div>
    )
  return (
    <>
      <div className="scroll">
        {bag.map((a) => {
          let { id, c, q, size } = a,
            p = P[id]
          return (
            <div className="bagLine" key={id + '-' + c + size}>
              <A to={product(id, c)}>
                <Photo src={front(id, c)} alt={p.name} />
              </A>
              <div>
                <div className="row">
                  <A to={product(id, c)}>{p.name}</A>
                  {money(p.price, q)}
                </div>
                <p>
                  {p.colors[c]} / {size}
                  {checkout && ' × ' + q}
                </p>
                {!checkout && (
                  <>
                    <div className="row">
                      <div className="counter">
                        <button
                          aria-label="Decrease quantity"
                          disabled={q <= 1}
                          onClick={() => update(a, q - 1)}
                        >
                          <Minus size={14} />
                        </button>
                        <span key={q}>{q}</span>
                        <button
                          aria-label="Increase quantity"
                          disabled={q >= 10}
                          onClick={() => update(a, q + 1)}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <button className="under" onClick={() => update(a, 0)}>
                        Remove
                      </button>
                    </div>
                    <button
                      className="under"
                      onClick={() => {
                        if (!wish.includes(id)) setWish([id, ...wish])
                        update(a, 0)
                      }}
                    >
                      Move to wishlist
                    </button>
                  </>
                )}
              </div>
            </div>
          )
        })}
        {!checkout ? (
          <>
            <p>Pairs well with</p>
            {best
              .filter((n) => !bag.some((i) => i.id === n))
              .slice(0, 2)
              .map((n) => (
                <button
                  className="suggest"
                  key={n}
                  onClick={() => open('Quick:' + n + ':0')}
                >
                  <Photo src={front(n)} />
                  {P[n].name}
                  <span>{money(P[n].price)}</span>
                  <Plus size={16} />
                </button>
              ))}
          </>
        ) : (
          <>
            <p>Delivery region · {country}</p>
            <button className="under" onClick={() => open('Bag')}>
              Edit bag
            </button>
          </>
        )}
      </div>
      <div className="bottom">
        <div className="row">
          Subtotal <b>{money(subtotal)}</b>
        </div>
        <p>Demo store · Shipping and payments are offline.</p>
        {msg && <p role="status">{msg}</p>}
        <button
          disabled={busy}
          className="black"
          onClick={() =>
            checkout
              ? msg.startsWith('Demo')
                ? close()
                : review()
              : open('Checkout')
          }
        >
          {checkout
            ? busy
              ? 'Checking…'
              : msg.startsWith('Demo')
                ? 'Continue exploring'
                : 'Review demo checkout'
            : 'Checkout'}
        </button>
      </div>
    </>
  )
}
function Navigation() {
  const [group, pick] = useS(''),
    { open } = useShop()
  return (
    <div className="scroll mobileNav" key={group}>
      {group ? (
        <>
          <button onClick={() => pick('')}>
            <ArrowLeft /> Menu
          </button>
          <h2>{group}</h2>
          {groups[group].map((t) => (
            <A key={t} to={shop(t)}>
              {t}
            </A>
          ))}
        </>
      ) : (
        <>
          <button onClick={() => open('Search')}>
            <Search />
            Search
          </button>
          <A to={shop('New Arrivals')}>New in</A>
          {Object.keys(groups).map((k) => (
            <button key={k} onClick={() => pick(k)}>
              {k}
              <ChevronRight />
            </button>
          ))}
          <A to="?page=Universe">Universe</A>
          <hr />
          <A to="?page=Wishlist">
            Wishlist <Heart />
          </A>
          <button onClick={() => open('Account')}>
            Account <UserRound />
          </button>
        </>
      )}
      <A to={shop(group === 'Accessories' ? group : 'Shop All')}>
        <Photo src={'hero' + (group === 'Accessories' ? 2 : 1)} />
      </A>
    </div>
  )
}
function Panels() {
  const { panel, close, open, region, market, recent, wish, error } = useShop(),
    [name, a, b] = panel.split(':')
  if (!panel || name === 'Filter & sort' || name === 'Size & fit') return null
  const kind = ['Quick', 'Set', 'Region'].includes(name)
    ? 'sheet'
    : name === 'Search'
      ? 'searchModal'
      : ''
  return (
    <Modal
      key={panel}
      title={
        name === 'Quick'
          ? 'Quick add'
          : name === 'Set'
            ? 'Look 0' + (+a + 1)
            : name === 'Bag'
              ? 'Shopping bag'
              : name
      }
      kind={kind}
      close={close}
    >
      {name === 'Bag' || name === 'Checkout' ? (
        <Bag checkout={name === 'Checkout'} />
      ) : name === 'Quick' ? (
        <div className="scroll">
          <Buy compact id={+a} start={+b} />
        </div>
      ) : name === 'Set' ? (
        <Outfit n={+a} cs={b} />
      ) : name === 'Menu' ? (
        <Navigation />
      ) : name === 'Search' ? (
        <SearchPanel />
      ) : (
        <div className="scroll info">
          {name === 'Account' ? (
            <>
              <h2>Guest account</h2>
              <p>Demo store · Your pieces stay in this browser.</p>
              <A to="?page=Wishlist">
                Wishlist ({wish.length})<Heart />
              </A>
              <button onClick={() => open('Order tracking')}>
                Orders & tracking <ChevronRight />
              </button>
              <button onClick={() => open('Region')}>
                Country & currency <Globe />
              </button>
              {!!recent.length && (
                <Grid title="Recently viewed" items={recent.slice(0, 4)} />
              )}
            </>
          ) : name === 'Region' ? (
            <>
              {markets.map(([country, code], i) => (
                <button
                  key={code}
                  onClick={() => {
                    region(i)
                    close()
                  }}
                >
                  {country} · {code}
                  {market === i && <Check />}
                </button>
              ))}
              <p>Prices use illustrative exchange rates.</p>
            </>
          ) : (
            <>
              <p>{care[name]}</p>
              <A to={name === 'Instagram' ? '?page=Universe' : shop()}>
                <CTA>
                  {name === 'Instagram' ? 'Explore the universe' : 'Shop all'}
                </CTA>
              </A>
            </>
          )}
        </div>
      )}
      {error && name !== 'Quick' && <p role="alert">{error}</p>}
    </Modal>
  )
}
function Footer() {
  const { open, country, code } = useShop(),
    [status, notify] = useS(''),
    [wide, set] = useS(false)
  useEffect(() => {
    const m = matchMedia('(min-width:761px)'),
      f = () => set(m.matches)
    f()
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  const links: Record<string, string[]> = {
    Shop: groups.Shop,
    'Customer care': [
      'Shipping & returns',
      'Order tracking',
      'FAQs',
      'Contact',
    ],
    Brand: ['Universe', 'Instagram'],
    Legal: ['Privacy policy', 'Terms & conditions'],
  }
  return (
    <footer>
      <div className="newsletter" id="newsletter">
        <div>
          <h2>Stay in the loop.</h2>
          <p>
            Early access to new drops, exclusive releases and the world of
            CÉNTE.
          </p>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            let form = e.currentTarget,
              email = new FormData(form).get('email')
            notify('Checking…')
            let data = await api({ action: 'newsletter', email, consent: true })
            notify(
              data.subscribed
                ? 'You’re subscribed.'
                : data.demo
                  ? 'Email validated. Demo only, no address saved or subscription created.'
                  : data.error || 'Try again.',
            )
            if (!data.error) form.reset()
          }}
        >
          <div>
            <input
              name="email"
              aria-label="Email address"
              required
              type="email"
              placeholder="Your email address"
            />
            <button aria-label="Subscribe" disabled={status === 'Checking…'}>
              SUBSCRIBE
            </button>
          </div>
          <fieldset>
            <legend>Preferences</legend>
            {['Men', 'Women', 'Both'].map((v) => (
              <label key={v}>
                <input
                  name="preference"
                  type="radio"
                  value={v}
                  defaultChecked={v === 'Both'}
                />
                {v}
              </label>
            ))}
          </fieldset>
          <label>
            <input required type="checkbox" /> I agree to receive CÉNTE updates.
            Demo form.
          </label>
          <small role="status">{status}</small>
        </form>
      </div>
      <div className="footerLinks">
        {Object.entries(links).map(([title, items]) => (
          <details open={wide} key={title}>
            <summary>{title}</summary>
            <div>
              {items.map((t) =>
                title === 'Shop' || t === 'Universe' ? (
                  <A key={t} to={title === 'Shop' ? shop(t) : '?page=Universe'}>
                    {t}
                  </A>
                ) : (
                  <button key={t} onClick={() => open(t)}>
                    {t}
                  </button>
                ),
              )}
            </div>
          </details>
        ))}
        <button onClick={() => open('Region')}>
          <Globe size={17} />
          {country} / {code}
        </button>
      </div>
      <A to="/" label="Return home">
        <Logo />
      </A>
      <div className="row">
        <span>© CÉNTE 2026</span>Demonstration store
      </div>
    </footer>
  )
}
function Wishlist() {
  const { wish } = useShop()
  return (
    <>
      <div className="head">
        <h2>My wishlist ({wish.length})</h2>
        <A to={shop()}>Back to shop</A>
      </div>
      {wish.length ? (
        <Grid items={wish} />
      ) : (
        <div className="empty">
          <h2>Your wishlist is empty</h2>
          <p>Tap the heart on a piece to save it here.</p>
          <A to={shop('New Arrivals')}>
            <CTA>Shop new arrivals</CTA>
          </A>
        </div>
      )}
      <Categories />
    </>
  )
}
export default function Store({ initial }: { initial: string }) {
  const store = useStore(initial),
    { params, url, id, error, panel, warn } = store,
    story = Number(params.get('story'))
  return (
    <Context.Provider value={store}>
      <Header />
      <main key={url} className={url === '/' ? 'home' : 'sub'}>
        {params.has('product') && P[id] ? (
          <PDP id={id} />
        ) : params.has('shop') ? (
          <Collection group={params.get('shop')!} q={params.get('q') || ''} />
        ) : params.has('story') && stories[story] ? (
          <Story i={story} />
        ) : params.get('page') === 'Universe' ? (
          <Universe full />
        ) : params.get('page') === 'Wishlist' ? (
          <Wishlist />
        ) : (
          <Home />
        )}
      </main>
      <Footer />
      <Panels />
      {error && !panel && (
        <button className="toast" onClick={() => warn('')}>
          {error}
          <X />
        </button>
      )}
    </Context.Provider>
  )
}
