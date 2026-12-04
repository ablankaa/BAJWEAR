import { useEffect, useState } from 'react'
import type { Dispatch, DragEvent, FormEvent, SetStateAction } from 'react'
import {
  CalendarDays, ChevronRight, CloudSun, Heart, Home, Layers3, Plus,
  Search, ShoppingBag, Sparkles, Upload, UserRound, WandSparkles,
  X, Check, Shirt, ArrowLeft, Trash2,
  Camera, ExternalLink, Droplets, Wind, Umbrella,
} from 'lucide-react'
import { migrateSavedOutfits, migrateWardrobe, wardrobe as sampleWardrobe } from './data/wardrobe'
import { dominantColors, inspirationShoppingQuery, matchInspiration, pickItems, recommendOutfits, shoppingAlternatives, wardrobeShoppingQuery } from './data/styling'
import type { InspirationMatch, WeatherCondition } from './data/styling'
import type { Outfit, WardrobeItem } from './types'
import './App.css'

type Page = 'home' | 'wardrobe' | 'create' | 'recreate' | 'discover' | 'saved' | 'planner' | 'profile' | 'shopping'
type InspirationShoppingContext = { description: string; palette: string[]; aesthetic: string }

const pageLabels: Record<Page, string> = {
  home: 'Home', wardrobe: 'My Wardrobe', create: 'Create My Outfit',
  recreate: 'Recreate This Look', discover: 'Discover', saved: 'Saved Outfits',
  planner: 'Outfit Planner', profile: 'My Profile', shopping: 'Complete the Look',
}

const navItems: { id: Page; icon: typeof Home }[] = [
  { id: 'home', icon: Home }, { id: 'wardrobe', icon: Shirt },
  { id: 'create', icon: WandSparkles }, { id: 'recreate', icon: Layers3 },
  { id: 'discover', icon: Sparkles }, { id: 'saved', icon: Heart },
  { id: 'planner', icon: CalendarDays }, { id: 'profile', icon: UserRound },
]

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) as T : fallback
  } catch {
    return fallback
  }
}

function WardrobePhoto({ item, decorative = false }: { item: WardrobeItem; decorative?: boolean }) {
  const [unavailable, setUnavailable] = useState(!item.image)
  if (unavailable) {
    return <span className="photo-unavailable" role="img" aria-label={`${item.name}: photo unavailable`}>Photo unavailable</span>
  }
  return <img src={item.image} alt={decorative ? '' : item.name} onError={() => setUnavailable(true)} />
}

function ShoppingLinks({ query, preferredPrice }: { query: string; preferredPrice?: string }) {
  const alternatives = [...shoppingAlternatives(query)].sort((left, right) =>
    Number(right.priceTier === preferredPrice) - Number(left.priceTier === preferredPrice))
  return <div className="shopping-links">
    {alternatives.map(({ retailer, priceTier, url }) => <a key={retailer} href={url} target="_blank" rel="noopener noreferrer">{retailer} · {priceTier} <ExternalLink size={14} /></a>)}
    <small>Retailer search results · Confirm product details with the retailer</small>
  </div>
}

function App() {
  const [page, setPage] = useState<Page>('home')
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(() => migrateWardrobe(readStorage<WardrobeItem[] | null>('baj-wardrobe', null), sampleWardrobe))
  const [saved, setSaved] = useState<Outfit[]>(() => migrateSavedOutfits(
    readStorage<Outfit[]>('baj-saved', []),
    wardrobe,
    readStorage<WardrobeItem[] | null>('baj-wardrobe', null),
  ))
  const [planner, setPlanner] = useState<Record<string, string>>(() => readStorage('baj-planner', {}))
  const [inspirationShopping, setInspirationShopping] = useState<InspirationShoppingContext | null>(null)
  const [toast, setToast] = useState('')

  useEffect(() => localStorage.setItem('baj-wardrobe', JSON.stringify(wardrobe)), [wardrobe])
  useEffect(() => localStorage.setItem('baj-saved', JSON.stringify(saved)), [saved])
  useEffect(() => localStorage.setItem('baj-planner', JSON.stringify(planner)), [planner])

  const navigate = (next: Page) => {
    setPage(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const showToast = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2600)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => navigate('home')} aria-label="BAJ WEAR home">
          <span>BAJ</span><strong>WEAR</strong>
        </button>
        <nav>
          {navItems.map(({ id, icon: Icon }) => (
            <button key={id} className={page === id ? 'nav-item active' : 'nav-item'} onClick={() => navigate(id)}>
              <Icon size={19} strokeWidth={1.7} /><span>{pageLabels[id]}</span>
            </button>
          ))}
        </nav>
        <button className="shopping-link" onClick={() => navigate('shopping')}>
          <ShoppingBag size={18} /><span>Complete the Look</span>
        </button>
      </aside>

      <main>
        {page === 'home' && <HomePage wardrobe={wardrobe} saved={saved} navigate={navigate} />}
        {page === 'wardrobe' && <WardrobePage wardrobe={wardrobe} setWardrobe={setWardrobe} showToast={showToast} />}
        {page === 'create' && <CreatePage wardrobe={wardrobe} saved={saved} setSaved={setSaved} showToast={showToast} setPlanner={setPlanner} />}
        {page === 'recreate' && <RecreatePage wardrobe={wardrobe} saved={saved} setSaved={setSaved} showToast={showToast} setInspirationShopping={setInspirationShopping} />}
        {page === 'discover' && <DiscoverPage wardrobe={wardrobe} saved={saved} setSaved={setSaved} showToast={showToast} />}
        {page === 'saved' && <SavedPage wardrobe={wardrobe} saved={saved} setSaved={setSaved} setPlanner={setPlanner} showToast={showToast} />}
        {page === 'planner' && <PlannerPage saved={saved} planner={planner} setPlanner={setPlanner} />}
        {page === 'profile' && <ProfilePage />}
        {page === 'shopping' && <ShoppingPage wardrobe={wardrobe} inspiration={inspirationShopping} navigate={navigate} />}
      </main>

      <nav className="mobile-nav">
        {navItems.slice(0, 5).map(({ id, icon: Icon }) => (
          <button key={id} className={page === id ? 'active' : ''} onClick={() => navigate(id)}>
            <Icon size={20} strokeWidth={1.8} /><span>{id === 'wardrobe' ? 'Wardrobe' : id === 'create' ? 'Outfit' : id === 'recreate' ? 'Recreate' : pageLabels[id]}</span>
          </button>
        ))}
      </nav>
      {toast && <div className="toast"><Check size={16} />{toast}</div>}
    </div>
  )
}

function HomePage({ wardrobe, saved, navigate }: { wardrobe: WardrobeItem[]; saved: Outfit[]; navigate: (page: Page) => void }) {
  const [weather, setWeather] = useState({ city: 'London', temp: 16, feels: 15, humidity: 72, wind: 14, rain: 35, condition: 'Partly cloudy' })
  const [weatherState, setWeatherState] = useState<'loading' | 'live' | 'manual'>('loading')
  useEffect(() => {
    navigator.geolocation?.getCurrentPosition(async (position) => {
      try {
        const { latitude, longitude } = position.coords
        const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,rain&timezone=auto`)
        const data = await response.json()
        setWeather({
          city: 'Your location', temp: Math.round(data.current.temperature_2m), feels: Math.round(data.current.apparent_temperature),
          humidity: data.current.relative_humidity_2m, wind: Math.round(data.current.wind_speed_10m),
          rain: data.current.rain > 0 ? 80 : 20, condition: data.current.rain > 0 ? 'Light rain' : 'Clear',
        })
        setWeatherState('live')
      } catch { setWeatherState('manual') }
    }, () => setWeatherState('manual'))
  }, [])

  const favoriteItems = wardrobe.filter((item) => item.favorite).slice(0, 4)
  const [outfitIndex, setOutfitIndex] = useState(0)
  const outfits = [
    ['Chocolate brown wool coat', 'White cotton T-shirt', 'Blue straight-leg jeans', 'White Adidas sneakers'],
    ['Black oversized blazer', 'Beige tailored trousers', 'Black leather loafers', 'Brown leather shoulder bag'],
  ]
  const outfitNames = outfits[outfitIndex].map((name) => wardrobe.find((item) => item.name === name)).filter(Boolean) as WardrobeItem[]

  return (
    <div className="page home-page">
      <header className="topbar">
        <div><p className="eyebrow">Your personal wardrobe stylist</p><h1>Good morning.</h1><p className="subheading">What are we wearing today?</p></div>
        <div className={`weather-card ${weatherState}`}>
          <div className="weather-main"><CloudSun size={34} strokeWidth={1.4} /><div><b>{weather.temp}°</b><span>{weather.city}</span></div></div>
          <div className="weather-details">
            <span>Feels {weather.feels}°</span><span><Droplets size={13} /> {weather.humidity}%</span><span><Wind size={13} /> {weather.wind} km/h</span><span><Umbrella size={13} /> {weather.rain}%</span>
          </div>
          <small>{weatherState === 'live' ? 'Live weather · Open-Meteo' : weatherState === 'loading' ? 'Requesting location…' : 'Location not shared · manual view'}</small>
        </div>
      </header>

      <section className="hero-editorial">
        <img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=88" alt="Premium fashion wardrobe" />
        <div className="hero-overlay"><p>THE DAILY EDIT</p><h2>Quiet confidence,<br />beautifully worn.</h2><button onClick={() => navigate('create')}>Create today's outfit <ChevronRight size={17} /></button></div>
      </section>

      <section className="action-grid">
        {[
          ['create', 'Create My Outfit', 'Wear more of what you already own.', WandSparkles],
          ['recreate', 'Recreate This Look', 'From Pinterest or TikTok to your wardrobe.', Layers3],
          ['wardrobe', 'My Wardrobe', 'Explore 104 photo-backed pieces across every category.', Shirt],
          ['shopping', 'Complete the Look', 'Find only what your outfit is missing.', ShoppingBag],
        ].map(([id, title, copy, Icon]) => (
          <button key={title as string} className="action-card" onClick={() => navigate(id as Page)}>
            <div className="action-icon"><Icon size={21} strokeWidth={1.5} /></div><div><h3>{title as string}</h3><p>{copy as string}</p></div><ChevronRight size={17} />
          </button>
        ))}
      </section>

      <section className="content-section">
        <div className="section-heading"><div><p className="eyebrow">CURATED FOR YOU</p><h2>Today's recommended outfit</h2></div><button className="text-button" onClick={() => setOutfitIndex((outfitIndex + 1) % outfits.length)}>View another <ChevronRight size={15} /></button></div>
        <div className="recommendation-board">
          <div className="board-images">{outfitNames.slice(0, 4).map((item) => <div key={item.id}><WardrobePhoto item={item} /><span>{item.category}</span></div>)}</div>
          <div className="board-copy"><p className="eyebrow">MONDAY · 16°C</p><h2>{outfitIndex === 0 ? 'Effortless City Dressing' : 'Modern Business Ease'}</h2><p>{outfitIndex === 0 ? 'A relaxed denim foundation, softened with an immaculate white tee and warm winter layers.' : 'Tailored geometry and a dark neutral palette create a polished, understated meeting look.'}</p><button onClick={() => navigate('create')}>Explore this outfit</button></div>
        </div>
      </section>

      <section className="content-section two-column">
        <div><div className="section-heading"><h2>Recently added</h2><button className="text-button" onClick={() => navigate('wardrobe')}>View wardrobe</button></div><div className="mini-grid">{favoriteItems.map((item) => <WardrobeCard key={item.id} item={item} compact />)}</div></div>
        <div><div className="section-heading"><h2>Saved looks</h2><button className="text-button" onClick={() => navigate('saved')}>View all</button></div>{saved.length ? <div className="saved-preview">{saved.slice(0, 2).map((outfit) => <div className="saved-mini" key={outfit.id}><Layers3 /><b>{outfit.title}</b><span>{outfit.occasion}</span></div>)}</div> : <EmptyState title="Your collection is waiting" copy="Save a styled outfit and it will appear here." />}</div>
      </section>

      <section className="social-callout">
        <div><p className="eyebrow">INSPIRATION, MADE PERSONAL</p><h2>Found it on Pinterest or TikTok?</h2><p>Bring the screenshot. We'll recreate the look with your wardrobe.</p></div>
        <div className="social-actions"><button onClick={() => navigate('recreate')}><span>P</span> Pinterest</button><button onClick={() => navigate('recreate')}><Camera size={18} /> TikTok</button></div>
      </section>
    </div>
  )
}

function WardrobeCard({ item, compact = false, onFavorite, onToggleOwned }: { item: WardrobeItem; compact?: boolean; onFavorite?: () => void; onToggleOwned?: () => void }) {
  return (
    <article className={compact ? 'wardrobe-card compact' : 'wardrobe-card'}>
      <div className="wardrobe-image">
        <WardrobePhoto item={item} />
        {onFavorite && <button className={item.favorite ? 'heart favorite' : 'heart'} onClick={onFavorite} aria-label="Favorite item"><Heart size={17} fill={item.favorite ? 'currentColor' : 'none'} /></button>}
      </div>
      <div className="wardrobe-info"><p>{item.brand || 'Photographic sample'}</p><h3>{item.name}</h3>{!compact && <><div><span>{item.color}</span><span>{item.category}</span></div>{onToggleOwned && <button className={item.owned ? 'ownership-toggle owned' : 'ownership-toggle needed'} onClick={onToggleOwned} aria-pressed={item.owned}>{item.owned ? <><Check size={13} /> In my wardrobe</> : <><ShoppingBag size={13} /> Need this</>}</button>}</>}</div>
    </article>
  )
}

function EmptyState({ title, copy }: { title: string; copy: string }) {
  return <div className="empty-state"><Shirt size={28} strokeWidth={1.3} /><h3>{title}</h3><p>{copy}</p></div>
}

function WardrobePage({ wardrobe, setWardrobe, showToast }: { wardrobe: WardrobeItem[]; setWardrobe: Dispatch<SetStateAction<WardrobeItem[]>>; showToast: (message: string) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All')
  const [addOpen, setAddOpen] = useState(false)
  const categories = ['All', 'Need to buy', 'Tops', 'Bottoms', 'Dresses', 'Knitwear', 'Outerwear', 'Shoes', 'Bags', 'Jewelry', 'Accessories']
  const filtered = wardrobe.filter((item) =>
    (category === 'All' || category === 'Need to buy' || item.category === category) &&
    (category !== 'Need to buy' || !item.owned) &&
    (`${item.name} ${item.brand} ${item.color}`.toLowerCase().includes(query.toLowerCase())),
  )

  const toggleFavorite = (id: string) => setWardrobe((items) => items.map((item) => item.id === id ? { ...item, favorite: !item.favorite } : item))
  const addItem = (form: FormEvent<HTMLFormElement>) => {
    form.preventDefault()
    const data = new FormData(form.currentTarget)
    const itemCategory = String(data.get('category')) as WardrobeItem['category']
    const name = String(data.get('name')).trim()
    if (!name) return
    const item: WardrobeItem = {
      id: `custom-${Date.now()}`, name, brand: String(data.get('brand')) || 'My collection',
      category: itemCategory, subcategory: name, color: String(data.get('color')) || 'Neutral',
      material: 'Not specified', fit: 'Classic', style: 'Personal', occasions: ['Casual'],
      seasons: ['All season'], minTemp: 10, maxTemp: 30, image: '',
      owned: true, favorite: false,
    }
    setWardrobe((items) => [item, ...items])
    setAddOpen(false)
    showToast('Added to your wardrobe')
  }

  return (
    <div className="page">
      <header className="page-header"><div><p className="eyebrow">YOUR COLLECTION</p><h1>My Wardrobe</h1><p>{wardrobe.length} pieces · Photographic samples across every category</p><p className="catalog-note">104 unbranded sample pieces photographed by Shopify Burst and Unsplash; no brand or retailer affiliation is implied.</p></div><button className="primary-button" onClick={() => setAddOpen(true)}><Plus size={17} /> Add to Wardrobe</button></header>
      <div className="wardrobe-toolbar">
        <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search brand, piece or color" /></label>
        <div className="category-pills">{categories.map((name) => <button key={name} className={category === name ? 'active' : ''} onClick={() => setCategory(name)}>{name}</button>)}</div>
      </div>
      {filtered.length ? <div className="wardrobe-grid">{filtered.map((item) => <WardrobeCard key={item.id} item={item} onFavorite={() => toggleFavorite(item.id)} onToggleOwned={() => {
        setWardrobe((items) => items.map((piece) => piece.id === item.id ? { ...piece, owned: !piece.owned } : piece))
        showToast(item.owned ? 'Moved to your shopping list' : 'Marked as owned')
      }} />)}</div> : <EmptyState title={category === 'Need to buy' ? 'No items on your shopping list' : 'No pieces found'} copy={category === 'Need to buy' ? 'Mark any piece as “Need this” to add it to your shopping list.' : 'Try another search or category.'} />}
      {addOpen && <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setAddOpen(false)}><form className="modal" onSubmit={addItem}>
        <div className="modal-heading"><div><p className="eyebrow">NEW PIECE</p><h2>Add to your wardrobe</h2></div><button type="button" onClick={() => setAddOpen(false)}><X size={20} /></button></div>
        <label>Clothing name<input name="name" required placeholder="Cream wool cardigan" /></label>
        <div className="form-grid"><label>Brand<input name="brand" placeholder="Your brand" /></label><label>Color<input name="color" placeholder="Cream" /></label></div>
        <label>Category<select name="category">{categories.slice(1).map((name) => <option key={name}>{name}</option>)}</select></label>
        <button className="primary-button wide" type="submit">Add piece</button>
      </form></div>}
    </div>
  )
}

function CreatePage({ wardrobe, saved: _saved, setSaved, showToast, setPlanner }: { wardrobe: WardrobeItem[]; saved: Outfit[]; setSaved: Dispatch<SetStateAction<Outfit[]>>; showToast: (message: string) => void; setPlanner: Dispatch<SetStateAction<Record<string, string>>> }) {
  const [occasion, setOccasion] = useState('University')
  const [style, setStyle] = useState('Quiet luxury')
  const [temp, setTemp] = useState(18)
  const [weather, setWeather] = useState<WeatherCondition>('Clear')
  const [request, setRequest] = useState('')
  const [generated, setGenerated] = useState<Outfit[]>([])
  const [loading, setLoading] = useState(false)
  const occasions = ['University','Work','Business meeting','Casual day','Shopping','Coffee date','Dinner','Romantic date','Party','Wedding','Formal event','Airport','Holiday','Beach','City sightseeing','Weekend']
  const styles = ['Streetwear','Old Money','Clean Girl','Y2K','Scandinavian','Casual','Elegant','Luxury','Smart casual','Minimalist','Quiet luxury','Business chic','Feminine','Classic','Trendy','Sporty','Evening glamour','Parisian chic','Surprise me']

  const generate = () => {
    setLoading(true)
    window.setTimeout(() => {
      const styleTitles: Record<string, string[]> = {
        Streetwear: ['City Streetwear Edit', 'Relaxed Urban Layers', 'Off-Duty Street Style'],
        'Old Money': ['Modern Heritage Dressing', 'Quietly Polished Classics', 'The Refined Weekend Edit'],
        'Clean Girl': ['Fresh Minimal Layers', 'The Clean Essentials Edit', 'Softly Polished Simplicity'],
        Y2K: ['A Playful Y2K Remix', 'Nineties Revival Edit', 'Y2K After Hours'],
        Scandinavian: ['Scandi Everyday Ease', 'The Nordic Neutral Edit', 'Minimal Layers, Maximum Ease'],
        Casual: ['Easy Everyday Dressing', 'The Relaxed Daily Edit', 'Comfort, Considered'],
        Elegant: ['A Modern Elegant Edit', 'Refined Occasion Dressing', 'Polished Evening Ease'],
        Luxury: ['The Elevated Wardrobe Edit', 'Considered Luxury Layers', 'An Elevated Everyday Look'],
      }
      const titles = styleTitles[style] ?? ['Effortless Everyday Elegance','Modern Personal Edit','Polished Wardrobe Edit']
      const options = recommendOutfits(wardrobe, occasion, style, temp, weather, request).map((items, index) => {
        return {
          id: `outfit-${Date.now()}-${index}`, title: titles[index] ?? `Personal Style Edit ${index + 1}`, occasion, style,
          itemIds: items.map((item) => item.id),
          explanation: `${items.map((item) => item.name).join(', ')} create a ${style.toLowerCase()} outfit for ${occasion.toLowerCase()}${request.trim() ? `, guided by your note: “${request.trim()}”` : ''}.`,
          weather: `${weather === 'Clear' ? 'Dry conditions' : `${weather} conditions`} at ${temp}°C: ${weather === 'Snowy' || temp < 5 ? 'prioritize warm layers and boots.' : weather === 'Rainy' ? 'favor outer layers and practical shoes.' : weather === 'Windy' ? 'add a protective outer layer.' : temp > 25 ? 'favor light, breathable pieces.' : temp < 12 ? 'use adaptable warm layers.' : 'a comfortable mid-season combination.'}`,
          createdAt: new Date().toISOString(),
        }
      })
      setGenerated(options)
      setLoading(false)
    }, 650)
  }

  const save = (outfit: Outfit) => {
    setSaved((items) => [outfit, ...items.filter((item) => item.id !== outfit.id)])
    showToast('Outfit saved')
  }

  return (
    <div className="page create-page">
      <header className="page-header"><div><p className="eyebrow">PERSONAL STYLING</p><h1>Let's create your perfect outfit.</h1></div><span className="mode-badge"><Sparkles size={15} /> Rule-based styling mode</span></header>
      <div className="styling-layout">
        <aside className="styling-form">
          <label>Where are you going?<select value={occasion} onChange={(event) => setOccasion(event.target.value)}>{occasions.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label>Preferred style<select value={style} onChange={(event) => setStyle(event.target.value)}>{styles.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label>Temperature <b>{temp}°C</b><input type="range" min="-5" max="35" value={temp} onChange={(event) => setTemp(Number(event.target.value))} /></label>
          <label>Weather conditions<select value={weather} onChange={(event) => setWeather(event.target.value as WeatherCondition)}>{(['Clear', 'Rainy', 'Windy', 'Snowy'] as const).map((condition) => <option key={condition}>{condition}</option>)}</select></label>
          <label>Tell us more<textarea value={request} onChange={(event) => setRequest(event.target.value)} placeholder="I want something elegant but comfortable…" /></label>
          <button className="primary-button wide" onClick={generate} disabled={loading}>{loading ? 'Curating your edit…' : 'Generate 3 outfits'}<WandSparkles size={17} /></button>
        </aside>
        <section className="generated-results">
          {!generated.length && <div className="generate-empty"><div className="empty-collage">{wardrobe.slice(0, 4).map((item) => <WardrobePhoto key={item.id} item={item} decorative />)}</div><h2>Your outfit, reimagined</h2><p>Choose an occasion and style. Your edit will be built entirely from your current wardrobe.</p></div>}
          {loading && <div className="loading-board"><span /><span /><span /></div>}
          {generated.map((outfit) => <article className="outfit-result" key={outfit.id}>
            <div className="result-images">{outfit.itemIds.map((id) => wardrobe.find((item) => item.id === id)).filter((item): item is WardrobeItem => Boolean(item)).map((item) => <div key={item.id}><WardrobePhoto item={item} /><span>OWNED</span></div>)}</div>
            <div className="result-copy"><p className="eyebrow">{outfit.occasion.toUpperCase()} · {outfit.style.toUpperCase()}</p><h2>{outfit.title}</h2><p>{outfit.explanation}</p><div className="weather-note"><CloudSun size={17} /><span>{outfit.weather}</span></div><div className="result-actions"><button onClick={() => save(outfit)}><Heart size={16} /> Save outfit</button><button onClick={() => setPlanner((plan) => ({ ...plan, Monday: outfit.id }))}><CalendarDays size={16} /> Add to planner</button></div></div>
          </article>)}
        </section>
      </div>
    </div>
  )
}

function RecreatePage({ wardrobe, saved: _saved, setSaved, showToast, setInspirationShopping }: { wardrobe: WardrobeItem[]; saved: Outfit[]; setSaved: Dispatch<SetStateAction<Outfit[]>>; showToast: (message: string) => void; setInspirationShopping: Dispatch<SetStateAction<InspirationShoppingContext | null>> }) {
  const [preview, setPreview] = useState('')
  const [mode, setMode] = useState('Pinterest')
  const [sourceUrl, setSourceUrl] = useState('')
  const [description, setDescription] = useState('')
  const [palette, setPalette] = useState<string[]>([])
  const [imageAnalyzing, setImageAnalyzing] = useState(false)
  const [imageStyle, setImageStyle] = useState('Quiet luxury')
  const [occasion, setOccasion] = useState('Casual day')
  const [temperature, setTemperature] = useState(18)
  const [weather, setWeather] = useState<WeatherCondition>('Clear')
  const [recreated, setRecreated] = useState(false)
  const [recommendations, setRecommendations] = useState<Outfit[]>([])
  const { matches, hasTargets } = matchInspiration(description, wardrobe, palette, imageStyle)
  const owned = matches.flatMap((match) => match.closeMatch && match.best ? [match.best] : [])
  const missing = matches.filter((match) => !match.closeMatch)
  const styleOptions = ['Streetwear', 'Old Money', 'Clean Girl', 'Y2K', 'Scandinavian', 'Casual', 'Elegant', 'Luxury', 'Smart casual', 'Minimalist', 'Quiet luxury', 'Business chic', 'Feminine', 'Classic', 'Sporty', 'Evening glamour', 'Parisian chic']
  const occasionOptions = ['Casual day', 'University', 'Work', 'Business meeting', 'Shopping', 'Coffee date', 'Dinner', 'Romantic date', 'Party', 'Wedding', 'Formal event', 'Airport', 'Holiday', 'Beach', 'City sightseeing', 'Weekend']

  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview)
  }, [preview])

  const analyzePalette = async (file: File) => {
    const bitmap = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    canvas.width = 48
    canvas.height = 48
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) {
      bitmap.close()
      throw new Error('This browser could not read image pixels.')
    }
    try {
      const scale = Math.max(canvas.width / bitmap.width, canvas.height / bitmap.height)
      const drawWidth = bitmap.width * scale
      const drawHeight = bitmap.height * scale
      context.drawImage(bitmap, (canvas.width - drawWidth) / 2, (canvas.height - drawHeight) / 2, drawWidth, drawHeight)
      const { data } = context.getImageData(6, 4, 36, 40)
      const samples: Array<[number, number, number]> = []
      for (let index = 0; index < data.length; index += 4) {
        if (data[index + 3] >= 128) samples.push([data[index], data[index + 1], data[index + 2]])
      }
      return dominantColors(samples)
    } finally {
      bitmap.close()
    }
  }

  const upload = async (file?: File) => {
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      showToast('Use a JPG, PNG or WebP image under 8 MB')
      return
    }
    const nextPreview = URL.createObjectURL(file)
    setPreview(nextPreview)
    setPalette([])
    setRecreated(false)
    setImageAnalyzing(true)
    try {
      const colors = await analyzePalette(file)
      setPalette(colors)
      showToast(colors.length ? `Image palette detected: ${colors.join(', ')}` : 'No clear palette found; describe the colors you see.')
    } catch (error) {
      showToast(error instanceof Error ? `Image color analysis failed: ${error.message}` : 'Image color analysis failed; describe the colors you see.')
    } finally {
      setImageAnalyzing(false)
    }
  }

  const loadImageFromUrl = async () => {
    let url: URL
    try {
      url = new URL(sourceUrl)
      if (!['http:', 'https:'].includes(url.protocol)) throw new Error('Use an HTTP or HTTPS image URL.')
    } catch (error) {
      showToast(error instanceof Error ? error.message : 'Enter a valid image URL.')
      return
    }

    setImageAnalyzing(true)
    try {
      const response = await fetch(url)
      if (!response.ok) throw new Error(`The image host returned HTTP ${response.status}.`)
      const contentType = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() ?? ''
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(contentType)) {
        throw new Error('That is not a direct JPG, PNG or WebP image. Download the screenshot and upload it instead.')
      }
      const contentLength = response.headers.get('content-length')
      if (contentLength && Number(contentLength) > 8 * 1024 * 1024) throw new Error('Use an image under 8 MB.')
      const blob = await response.blob()
      if (blob.size > 8 * 1024 * 1024) throw new Error('Use an image under 8 MB.')
      const filename = decodeURIComponent(url.pathname.split('/').pop() || 'inspiration-image')
      await upload(new File([blob], filename, { type: contentType }))
    } catch (error) {
      showToast(error instanceof TypeError
        ? 'This image host blocks browser access. Download the screenshot and upload it instead.'
        : error instanceof Error ? error.message : 'Could not load this image. Upload the screenshot instead.')
    } finally {
      setImageAnalyzing(false)
    }
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    void upload(event.dataTransfer.files[0])
  }

  const recreate = () => {
    setInspirationShopping({ description, palette, aesthetic: imageStyle })
    const generatedAt = new Date().toISOString()
    const options = recommendOutfits(wardrobe, occasion, imageStyle, temperature, weather, description, palette)
      .map((items, index): Outfit => ({
        id: `inspiration-${Date.now()}-${index}`,
        title: ['Inspired Palette Edit', 'A Fresh Take on the Look', 'The Personal Remix'][index],
        occasion,
        style: imageStyle,
        itemIds: items.map((item) => item.id),
        explanation: `${items.map((item) => item.name).join(', ')} styled for ${occasion.toLowerCase()}${palette.length ? ` in the ${palette.join(' and ')} palette` : ''}${description.trim() ? `, guided by “${description.trim()}”` : ''}.`,
        weather: `${weather} conditions at ${temperature}°C.`,
        createdAt: generatedAt,
      }))
    setRecommendations(options)
    setRecreated(true)
  }

  const saveRecommendations = () => {
    setSaved((items) => [...recommendations, ...items.filter((item) => !recommendations.some((recommendation) => recommendation.id === item.id))])
    showToast('Three inspired outfits saved')
  }

  return (
    <div className="page recreate-page">
      <header className="page-header centered"><div><p className="eyebrow">PINTEREST & TIKTOK</p><h1>Recreate this look.</h1><p>From your favorite inspiration to your own wardrobe.</p></div></header>
      <div className="recreate-layout">
        <section className="inspiration-upload">
          <div className="source-toggle"><button className={mode === 'Pinterest' ? 'active' : ''} onClick={() => setMode('Pinterest')}>Pinterest</button><button className={mode === 'TikTok' ? 'active' : ''} onClick={() => setMode('TikTok')}>TikTok</button></div>
          <label className={preview ? 'dropzone has-preview' : 'dropzone'} onDragOver={(event) => event.preventDefault()} onDrop={handleDrop}>
            {preview ? <img src={preview} alt="Uploaded inspiration" /> : <><Upload size={28} strokeWidth={1.4} /><h3>Upload an inspiration screenshot</h3><p>Drag and drop or choose a file</p><span>JPG, PNG or WebP · 8 MB max</span></>}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => { void upload(event.target.files?.[0]); event.target.value = '' }} />
          </label>
          {palette.length > 0 && <div className="inspiration-palette"><b>Colors sampled from your image</b><div>{palette.map((color) => <span key={color}>{color}</span>)}</div></div>}
          <label className="link-input">Direct image URL<input type="url" value={sourceUrl} onChange={(event) => setSourceUrl(event.target.value)} placeholder="Paste a direct JPG, PNG or WebP link" /></label>
          <button type="button" className="text-button" onClick={() => void loadImageFromUrl()} disabled={imageAnalyzing || !sourceUrl.trim()}>{imageAnalyzing ? 'Loading image…' : 'Load image from link'}<ExternalLink size={14} /></button>
          <p className="assistive-disclaimer">Social media post links are not direct images. Download the screenshot and upload it above; direct image links are read in this browser and never sent to BAJ WEAR.</p>
          <label className="link-input">Describe the garments you see<textarea value={description} onChange={(event) => { setDescription(event.target.value); setRecreated(false) }} placeholder="Beige blazer, white trousers, brown loafers…" /></label>
          <div className="inspiration-controls">
            <label>Aesthetic<select value={imageStyle} onChange={(event) => { setImageStyle(event.target.value); setRecreated(false) }}>{styleOptions.map((style) => <option key={style}>{style}</option>)}</select></label>
            <label>Occasion<select value={occasion} onChange={(event) => { setOccasion(event.target.value); setRecreated(false) }}>{occasionOptions.map((name) => <option key={name}>{name}</option>)}</select></label>
            <label>Temperature <b>{temperature}°C</b><input type="range" min="-5" max="35" value={temperature} onChange={(event) => { setTemperature(Number(event.target.value)); setRecreated(false) }} /></label>
            <label>Weather<select value={weather} onChange={(event) => { setWeather(event.target.value as WeatherCondition); setRecreated(false) }}>{(['Clear', 'Rainy', 'Windy', 'Snowy'] as const).map((condition) => <option key={condition}>{condition}</option>)}</select></label>
          </div>
          <p className="assistive-disclaimer">The image is analyzed on your device for a whole-image color palette only; colors cannot be assigned to specific garments, and garments, cuts, proportions and accessories are not identified. Describe those details for matching. Your image is not uploaded to a service.</p>
          <button className="primary-button wide" onClick={recreate} disabled={imageAnalyzing}>{imageAnalyzing ? 'Reading image colors…' : 'Create 3 inspired outfits'} <WandSparkles size={17} /></button>
        </section>
        {recreated ? <section className="comparison">
          <div className="comparison-grid">
            <article><p className="eyebrow">YOUR INSPIRATION</p>{preview ? <img className="original-preview" src={preview} alt="Original inspiration" /> : <div className="inspiration-placeholder"><Layers3 size={32} /><span>Assisted matching</span></div>}<b>{mode} inspiration</b>{palette.length > 0 && <div className="inspiration-palette compact"><div>{palette.map((color) => <span key={color}>{color}</span>)}</div></div>}</article>
            <article className="inspiration-outfits"><p className="eyebrow">THREE WARDROBE RECOMMENDATIONS</p>{recommendations.map((outfit) => {
              const pieces = outfit.itemIds.map((id) => wardrobe.find((item) => item.id === id)).filter((item): item is WardrobeItem => Boolean(item))
              return <div className="inspiration-outfit" key={outfit.id}><h3>{outfit.title}</h3><div>{pieces.map((item) => <figure key={item.id}><WardrobePhoto item={item} decorative /><figcaption>{item.name}</figcaption></figure>)}</div><p>{outfit.explanation}</p></div>
            })}</article>
          </div>
          <div className="match-sections">
            <div><h3>Closest pieces you own</h3>{matches.filter((match) => match.closeMatch && match.best).map((match) => <p key={match.category}><Check size={14} /> {match.best?.name}</p>)}{!owned.length && <p>No exact garment match identified. Add garment details for closer matching.</p>}</div>
            <div><h3>Your best alternatives</h3>{matches.flatMap((match) => (match.closeMatch ? match.alternatives.slice(0, 1) : match.alternatives.slice(0, 2)).map((item) => <p key={`${match.category}-${item.id}`}><ArrowLeft size={14} /> {item.name}</p>))}{!matches.some((match) => match.alternatives.length) && <p>Describe a garment or accessory to find wardrobe alternatives.</p>}</div>
            <div><h3>Missing from your wardrobe</h3>{missing.length ? missing.map((match) => {
              const query = match.query.length > 2 ? match.query : match.category
              const shoppingQuery = inspirationShoppingQuery(match, imageStyle)
              return <article className="missing-recommendation" key={`${match.category}-${query}`}>
                <div className="missing-reference">{preview ? <img src={preview} alt={`Inspiration reference for ${query}`} /> : <div className="inspiration-reference-placeholder"><Layers3 size={22} />Describe your inspiration to see matches</div>}<span>Inspiration reference</span></div>
                <b>{query}</b>
                <small>Searches include the selected {imageStyle} aesthetic and the item's described color, cut and material. Confirm the results with each retailer.</small>
                <ShoppingLinks query={shoppingQuery} />
              </article>
            }) : <p>{hasTargets ? 'Your wardrobe has a close match for each described category.' : 'Add a garment description to check exact wardrobe matches.'}</p>}</div>
          </div>
          <button className="primary-button" onClick={saveRecommendations}><Heart size={16} /> Save all 3 outfits</button>
        </section> : <aside className="recreate-guide"><p className="eyebrow">HOW IT WORKS</p><h2>Inspired is one thing.<br />Personal is everything.</h2><ol><li><span>01</span><div><b>Upload or describe</b><p>Add a screenshot or explain the outfit you love.</p></div></li><li><span>02</span><div><b>Match the colors and pieces</b><p>Image colors are sampled locally; your garment notes and style guide the wardrobe matches.</p></div></li><li><span>03</span><div><b>Make it yours</b><p>Compare three distinct edits, then save them to your collection.</p></div></li></ol></aside>}
      </div>
    </div>
  )
}

        const discoveries = [
          ['Quiet Luxury','The art of considered restraint','photo-1496747611176-843222e1e57c'],
          ['Old Money','Timeless tailoring, inherited ease','photo-1558769132-cb1aea458c5e'],
          ['Clean Girl','Fresh essentials with polish','photo-1483985988355-763728e1935b'],
          ['Parisian Chic','Effortless after a long lunch','photo-1539109136881-3be0616acf4b'],
          ['Airport Style','Comfort at a first-class pace','photo-1529139574466-a303027c1d8b'],
          ['Winter Elegance','Beautiful layers for cold days','photo-1548624149-f4e38d3bce6b'],
        ]

        function DiscoverPage({ wardrobe, saved: _saved, setSaved, showToast }: { wardrobe: WardrobeItem[]; saved: Outfit[]; setSaved: Dispatch<SetStateAction<Outfit[]>>; showToast: (message: string) => void }) {
          const recreate = (title: string) => {
            const items = pickItems(wardrobe, 'Casual day', title, 18, title.length)
            const outfit: Outfit = { id: `discover-${Date.now()}`, title, occasion: 'Editorial discovery', style: title, itemIds: items.map((item) => item.id), explanation: `A wardrobe-led interpretation of ${title}, refined for personal everyday wear.`, weather: 'Suitable as a balanced mid-season edit.', createdAt: new Date().toISOString() }
            setSaved((values) => [outfit, ...values])
            showToast(`${title} outfit saved`)
          }
          return (
            <div className="page">
              <header className="page-header centered"><div><p className="eyebrow">THE EDITORIAL WARDROBE</p><h1>Discover your next favorite look.</h1></div></header>
              <div className="discover-grid">{discoveries.map(([title, copy, image]) => <article className="discover-card" key={title}><img src={`https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=85`} alt={title} /><div><p>{copy}</p><h2>{title}</h2><button onClick={() => recreate(title)}>Recreate this aesthetic <ChevronRight size={16} /></button></div></article>)}</div>
            </div>
          )
        }

        function SavedPage({ wardrobe, saved, setSaved, setPlanner, showToast }: { wardrobe: WardrobeItem[]; saved: Outfit[]; setSaved: Dispatch<SetStateAction<Outfit[]>>; setPlanner: Dispatch<SetStateAction<Record<string, string>>>; showToast: (message: string) => void }) {
          const [filter, setFilter] = useState('All')
          const filtered = saved.filter((outfit) => filter === 'All' || outfit.occasion === filter)
          return (
            <div className="page">
              <header className="page-header"><div><p className="eyebrow">YOUR COLLECTION</p><h1>Saved Outfits</h1><p>{saved.length} looks in your wardrobe archive</p></div></header>
              <div className="saved-filter"><button className={filter === 'All' ? 'active' : ''} onClick={() => setFilter('All')}>All looks</button>{['University','Work','Evening','Holiday','Everyday','Editorial discovery'].map((name) => <button key={name} className={filter === name ? 'active' : ''} onClick={() => setFilter(name)}>{name}</button>)}</div>
              {filtered.length ? <div className="saved-grid">{filtered.map((outfit) => {
                const pieces = outfit.itemIds.map((id) => wardrobe.find((item) => item.id === id)).filter((item): item is WardrobeItem => Boolean(item))
                return <article className="saved-card" key={outfit.id}><div className="saved-card-photos">{pieces.slice(0, 4).map((item) => <WardrobePhoto key={item.id} item={item} decorative />)}<span>{pieces.length} pieces</span></div><div><p className="eyebrow">{outfit.occasion}</p><h2>{outfit.title}</h2><p>{outfit.style}</p><div className="saved-card-actions"><button onClick={() => setPlanner((plan) => ({ ...plan, Friday: outfit.id }))}><CalendarDays size={15} /> Plan</button><button onClick={() => { setSaved((items) => items.filter((item) => item.id !== outfit.id)); showToast('Outfit deleted') }}><Trash2 size={15} /> Delete</button></div></div></article>
              })}</div> : <EmptyState title="No saved outfits yet" copy="Create or recreate a look, then save it to your collection." />}
            </div>
          )
        }

        function PlannerPage({ saved, planner, setPlanner }: { saved: Outfit[]; planner: Record<string, string>; setPlanner: Dispatch<SetStateAction<Record<string, string>>> }) {
          const days = ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']
          return (
            <div className="page">
              <header className="page-header"><div><p className="eyebrow">WEEKLY EDIT</p><h1>Outfit Planner</h1><p>Dress with intention, all week long.</p></div></header>
              <div className="planner-grid">{days.map((day) => {
                const outfit = saved.find((item) => item.id === planner[day])
                return <article className="planner-day" key={day}><header><b>{day}</b><span>{day === 'Saturday' || day === 'Sunday' ? 'Weekend' : 'Weekday'}</span></header>{outfit ? <div className="planned-look"><Layers3 size={28} /><h3>{outfit.title}</h3><p>{outfit.occasion}</p><button onClick={() => setPlanner((plan) => { const next = { ...plan }; delete next[day]; return next })}>Remove</button></div> : <button className="add-plan" onClick={() => {
                  if (saved[0]) setPlanner((plan) => ({ ...plan, [day]: saved[0].id }))
                }}><Plus size={18} /> Add outfit</button>}</article>
              })}</div>
              {!saved.length && <div className="planner-tip">Save an outfit first to add it to your weekly plan.</div>}
            </div>
          )
        }

        function ProfilePage() {
          const [profile, setProfile] = useState(() => readStorage('baj-profile', {
            firstName: '', city: '', favoriteColors: 'Chocolate, cream, black',
            avoidColors: '', brands: 'COS, Arket, Massimo Dutti', aesthetics: 'Quiet luxury',
            fit: 'Relaxed', budget: 'Mid-range',
          }))
          useEffect(() => localStorage.setItem('baj-profile', JSON.stringify(profile)), [profile])
          const field = (key: keyof typeof profile, label: string, type = 'text') => (
            <label>{label}<input type={type} value={profile[key]} onChange={(event) => setProfile({ ...profile, [key]: event.target.value })} /></label>
          )
          return (
            <div className="page profile-page">
              <header className="page-header"><div><p className="eyebrow">PERSONAL STYLE</p><h1>My Profile</h1></div></header>
              <div className="profile-layout"><aside><div className="profile-avatar">{profile.firstName ? profile.firstName[0].toUpperCase() : 'B'}</div><h2>{profile.firstName || 'BAJ Wear Member'}</h2><p>{profile.city || 'City not set'}</p></aside><form onSubmit={(event) => event.preventDefault()} className="profile-form">
                <div className="form-grid">{field('firstName','First name')}{field('city','Preferred city')}</div>
                {field('favoriteColors','Favorite colors')}{field('avoidColors','Colors to avoid')}{field('brands','Favorite brands')}
                <div className="form-grid"><label>Favorite aesthetic<select value={profile.aesthetics} onChange={(event) => setProfile({ ...profile, aesthetics: event.target.value })}>{['Streetwear','Old Money','Clean Girl','Y2K','Scandinavian','Casual','Elegant','Luxury','Quiet luxury','Parisian chic','Minimalist','Classic'].map((style) => <option key={style}>{style}</option>)}</select></label><label>Preferred fit<select value={profile.fit} onChange={(event) => setProfile({ ...profile, fit: event.target.value })}><option>Relaxed</option><option>Classic</option><option>Oversized</option><option>Tailored</option></select></label></div>
                <label>Budget preference<select value={profile.budget} onChange={(event) => setProfile({ ...profile, budget: event.target.value })}><option>Affordable</option><option>Mid-range</option><option>Premium</option><option>Luxury</option></select></label>
                <button type="button" className="primary-button" onClick={() => localStorage.setItem('baj-profile', JSON.stringify(profile))}>Save preferences <Check size={16} /></button>
              </form></div>
            </div>
          )
        }

        function ShoppingPage({ wardrobe, inspiration, navigate }: { wardrobe: WardrobeItem[]; inspiration: InspirationShoppingContext | null; navigate: (page: Page) => void }) {
          const [budget, setBudget] = useState('Mid-range')
          const missing = wardrobe.filter((item) => !item.owned)
          const inspirationMatches: InspirationMatch[] = inspiration
            ? matchInspiration(inspiration.description, wardrobe, inspiration.palette, inspiration.aesthetic).matches.filter((match) => !match.closeMatch)
            : []
          return (
            <div className="page">
              <header className="page-header"><div><p className="eyebrow">ONLY WHAT'S MISSING</p><h1>Complete the Look</h1><p>Search specific retailer results for items not in your wardrobe.</p></div><label className="budget-select">Preferred price<select value={budget} onChange={(event) => setBudget(event.target.value)}><option>Affordable</option><option>Mid-range</option><option>Premium</option></select></label></header>
              <section className="content-section">
                <div className="section-heading"><div><p className="eyebrow">LATEST INSPIRATION</p><h2>Items missing from your look</h2></div></div>
                {inspirationMatches.length ? <div className="shopping-grid">{inspirationMatches.map((match, index) => {
                  const query = inspirationShoppingQuery(match, inspiration?.aesthetic ?? '')
                  return <article className="shopping-card" key={`${match.category}-${match.query}-${index}`}><p className="eyebrow">{match.category} · {inspiration?.aesthetic}</p><h2>{match.query}</h2><p>Based on your described inspiration; no close owned match was found.</p><ShoppingLinks query={query} preferredPrice={budget} /></article>
                })}</div> : <div className="shopping-owned"><Check size={16} /><span>{inspiration ? 'No described missing garments right now. If the inspiration has clothing gaps, describe each garment on Recreate This Look and generate again.' : 'Generate an inspiration match first to see shopping suggestions tailored to its missing garments.'}</span></div>}
              </section>
              <div className="shopping-owned"><Check size={16} /><span><b>Recommendations follow your inspiration.</b> Describe an item on the recreation screen to see three color- and style-specific retailer searches.</span></div>
              <p className="shopping-disclaimer">Links open retailer search results, not verified product pages. BAJ WEAR does not have live product feeds, so product photos, stock and prices are provided by the retailer and should be confirmed there.</p>
              <section className="content-section">
              <div className="section-heading"><div><p className="eyebrow">WARDROBE WISHLIST</p><h2>Pieces marked “Need this”</h2></div></div>
              {missing.length ? <div className="shopping-grid">{missing.map((item) => {
                const query = wardrobeShoppingQuery(item)
                return <article className="shopping-card" key={item.id}><div><WardrobePhoto item={item} decorative /><span>Wardrobe photo reference</span></div><p className="eyebrow">{item.category}</p><h2>{item.name}</h2><p>{item.color} · {item.material} · {item.fit}</p><ShoppingLinks query={query} preferredPrice={budget} /></article>
              })}</div>
                : <div className="shopping-empty"><h2>No unowned wardrobe items yet</h2><p>Mark pieces you want in your wardrobe, or match an inspiration to find specific gaps.</p><div className="shopping-empty-actions"><button className="primary-button" onClick={() => navigate('wardrobe')}>Update ownership <ChevronRight size={16} /></button><button className="primary-button" onClick={() => navigate('recreate')}>Match an inspiration <ChevronRight size={16} /></button></div></div>}
              </section>
            </div>
          )
        }

export default App
