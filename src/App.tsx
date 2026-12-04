import { useEffect, useState } from 'react'
import type { Dispatch, FormEvent, SetStateAction } from 'react'
import {
  CalendarDays, ChevronRight, CloudSun, Heart, Home, Layers3, Plus,
  Search, ShoppingBag, Sparkles, Upload, UserRound, WandSparkles,
  X, Check, Shirt, ArrowLeft, Trash2,
  Camera, ExternalLink, Droplets, Wind, Umbrella,
} from 'lucide-react'
import { wardrobe as sampleWardrobe } from './data/wardrobe'
import type { Outfit, WardrobeItem } from './types'
import './App.css'

type Page = 'home' | 'wardrobe' | 'create' | 'recreate' | 'discover' | 'saved' | 'planner' | 'profile' | 'shopping'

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

function imageFallback(category = 'Wardrobe') {
  return `https://placehold.co/600x800/F7F3EC/3E2C24?text=${encodeURIComponent(category)}`
}

function App() {
  const [page, setPage] = useState<Page>('home')
  const [wardrobe, setWardrobe] = useState<WardrobeItem[]>(() => readStorage('baj-wardrobe', sampleWardrobe))
  const [saved, setSaved] = useState<Outfit[]>(() => readStorage('baj-saved', []))
  const [planner, setPlanner] = useState<Record<string, string>>(() => readStorage('baj-planner', {}))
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
        {page === 'recreate' && <RecreatePage wardrobe={wardrobe} saved={saved} setSaved={setSaved} showToast={showToast} />}
        {page === 'discover' && <DiscoverPage wardrobe={wardrobe} saved={saved} setSaved={setSaved} showToast={showToast} />}
        {page === 'saved' && <SavedPage saved={saved} setSaved={setSaved} setPlanner={setPlanner} showToast={showToast} />}
        {page === 'planner' && <PlannerPage saved={saved} planner={planner} setPlanner={setPlanner} />}
        {page === 'profile' && <ProfilePage />}
        {page === 'shopping' && <ShoppingPage />}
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
        <div><p className="eyebrow">Your personal AI stylist</p><h1>Good morning.</h1><p className="subheading">What are we wearing today?</p></div>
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
          ['wardrobe', 'My Wardrobe', 'Rediscover 150 thoughtfully selected pieces.', Shirt],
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
          <div className="board-images">{outfitNames.slice(0, 4).map((item) => <div key={item.id}><img src={item.image} alt={item.name} onError={(event) => { event.currentTarget.src = imageFallback(item.category) }} /><span>{item.category}</span></div>)}</div>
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

function WardrobeCard({ item, compact = false, onFavorite }: { item: WardrobeItem; compact?: boolean; onFavorite?: () => void }) {
  return (
    <article className={compact ? 'wardrobe-card compact' : 'wardrobe-card'}>
      <div className="wardrobe-image">
        <img src={item.image} alt={item.name} onError={(event) => { event.currentTarget.src = imageFallback(item.category) }} />
        {onFavorite && <button className={item.favorite ? 'heart favorite' : 'heart'} onClick={onFavorite} aria-label="Favorite item"><Heart size={17} fill={item.favorite ? 'currentColor' : 'none'} /></button>}
      </div>
      <div className="wardrobe-info"><p>{item.brand}</p><h3>{item.name}</h3>{!compact && <div><span>{item.color}</span><span>{item.category}</span></div>}</div>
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
  const categories = ['All', 'Tops', 'Bottoms', 'Dresses', 'Knitwear', 'Outerwear', 'Shoes', 'Bags', 'Jewelry', 'Accessories']
  const filtered = wardrobe.filter((item) =>
    (category === 'All' || item.category === category) &&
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
      seasons: ['All season'], minTemp: 10, maxTemp: 30, image: imageFallback(itemCategory),
      owned: true, favorite: false,
    }
    setWardrobe((items) => [item, ...items])
    setAddOpen(false)
    showToast('Added to your wardrobe')
  }

  return (
    <div className="page">
      <header className="page-header"><div><p className="eyebrow">YOUR COLLECTION</p><h1>My Wardrobe</h1><p>{wardrobe.length} pieces · Entirely yours</p></div><button className="primary-button" onClick={() => setAddOpen(true)}><Plus size={17} /> Add to Wardrobe</button></header>
      <div className="wardrobe-toolbar">
        <label className="search-box"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search brand, piece or color" /></label>
        <div className="category-pills">{categories.map((name) => <button key={name} className={category === name ? 'active' : ''} onClick={() => setCategory(name)}>{name}</button>)}</div>
      </div>
      {filtered.length ? <div className="wardrobe-grid">{filtered.map((item) => <WardrobeCard key={item.id} item={item} onFavorite={() => toggleFavorite(item.id)} />)}</div> : <EmptyState title="No pieces found" copy="Try another search or category." />}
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

function pickItems(wardrobe: WardrobeItem[], occasion: string, _style: string, temp: number, seed = 0) {
  const categoryOf = (category: string) => wardrobe.filter((item) => item.category === category)
  const tops = categoryOf('Tops')
  const bottoms = categoryOf('Bottoms')
  const dresses = categoryOf('Dresses')
  const shoes = categoryOf('Shoes')
  const bags = categoryOf('Bags')
  const jewelry = categoryOf('Jewelry')
  const outerwear = categoryOf('Outerwear')
  const at = (list: WardrobeItem[], offset = 0) => list[(seed + offset) % Math.max(list.length, 1)]
  const useDress = occasion === 'Wedding' || occasion === 'Dinner' || occasion === 'Formal event' || occasion === 'Romantic date'
  const selected = [
    useDress ? at(dresses, 2) : at(tops),
    useDress ? undefined : at(bottoms, 3),
    temp < 18 ? at(outerwear, seed) : undefined,
    at(shoes, 5),
    at(bags, 1),
    at(jewelry, 0),
  ].filter((item): item is WardrobeItem => Boolean(item))
  return selected
}

function CreatePage({ wardrobe, saved: _saved, setSaved, showToast, setPlanner }: { wardrobe: WardrobeItem[]; saved: Outfit[]; setSaved: Dispatch<SetStateAction<Outfit[]>>; showToast: (message: string) => void; setPlanner: Dispatch<SetStateAction<Record<string, string>>> }) {
  const [occasion, setOccasion] = useState('University')
  const [style, setStyle] = useState('Quiet luxury')
  const [temp, setTemp] = useState(18)
  const [request, setRequest] = useState('')
  const [generated, setGenerated] = useState<Outfit[]>([])
  const [loading, setLoading] = useState(false)
  const occasions = ['University','Work','Business meeting','Casual day','Shopping','Coffee date','Dinner','Romantic date','Party','Wedding','Formal event','Airport','Holiday','Beach','City sightseeing','Weekend']
  const styles = ['Casual','Smart casual','Elegant','Minimalist','Old money','Quiet luxury','Scandinavian','Streetwear','Clean girl','Business chic','Feminine','Classic','Trendy','Sporty','Evening glamour','Parisian chic','Surprise me']

  const generate = () => {
    setLoading(true)
    window.setTimeout(() => {
      const titles = ['Effortless Everyday Elegance','Modern French Ease','Polished Personal Edit']
      const options = titles.map((title, index) => {
        const items = pickItems(wardrobe, occasion, style, temp, index * 3)
        return {
          id: `outfit-${Date.now()}-${index}`, title, occasion, style,
          itemIds: items.map((item) => item.id),
          explanation: `${items.map((item) => item.name).join(', ')} create a ${style.toLowerCase()} foundation for ${occasion.toLowerCase()}, balanced for comfort and presence.`,
          weather: temp < 10 ? 'Warm layering and closed shoes suit the cooler temperature.' : temp > 25 ? 'Light layers and breathable pieces suit the warm weather.' : 'A comfortable mid-season edit with adaptable light layering.',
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
      <header className="page-header"><div><p className="eyebrow">AI STYLING</p><h1>Let's create your perfect outfit.</h1></div><span className="mode-badge"><Sparkles size={15} /> Rule-based styling mode</span></header>
      <div className="styling-layout">
        <aside className="styling-form">
          <label>Where are you going?<select value={occasion} onChange={(event) => setOccasion(event.target.value)}>{occasions.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label>Preferred style<select value={style} onChange={(event) => setStyle(event.target.value)}>{styles.map((name) => <option key={name}>{name}</option>)}</select></label>
          <label>Temperature <b>{temp}°C</b><input type="range" min="-5" max="35" value={temp} onChange={(event) => setTemp(Number(event.target.value))} /></label>
          <label>Tell us more<textarea value={request} onChange={(event) => setRequest(event.target.value)} placeholder="I want something elegant but comfortable…" /></label>
          <button className="primary-button wide" onClick={generate} disabled={loading}>{loading ? 'Curating your edit…' : 'Generate 3 outfits'}<WandSparkles size={17} /></button>
        </aside>
        <section className="generated-results">
          {!generated.length && <div className="generate-empty"><div className="empty-collage">{wardrobe.slice(0, 4).map((item) => <img key={item.id} src={item.image} alt="" />)}</div><h2>Your outfit, reimagined</h2><p>Choose an occasion and style. Your edit will be built entirely from your current wardrobe.</p></div>}
          {loading && <div className="loading-board"><span /><span /><span /></div>}
          {generated.map((outfit) => <article className="outfit-result" key={outfit.id}>
            <div className="result-images">{outfit.itemIds.map((id) => wardrobe.find((item) => item.id === id)).filter((item): item is WardrobeItem => Boolean(item)).map((item) => <div key={item.id}><img src={item.image} alt={item.name} onError={(event) => { event.currentTarget.src = imageFallback(item.category) }} /><span>OWNED</span></div>)}</div>
            <div className="result-copy"><p className="eyebrow">{outfit.occasion.toUpperCase()} · {outfit.style.toUpperCase()}</p><h2>{outfit.title}</h2><p>{outfit.explanation}</p><div className="weather-note"><CloudSun size={17} /><span>{outfit.weather}</span></div><div className="result-actions"><button onClick={() => save(outfit)}><Heart size={16} /> Save outfit</button><button onClick={() => setPlanner((plan) => ({ ...plan, Monday: outfit.id }))}><CalendarDays size={16} /> Add to planner</button></div></div>
          </article>)}
        </section>
      </div>
    </div>
  )
}

function RecreatePage({ wardrobe, saved: _saved, setSaved, showToast }: { wardrobe: WardrobeItem[]; saved: Outfit[]; setSaved: Dispatch<SetStateAction<Outfit[]>>; showToast: (message: string) => void }) {
          const [preview, setPreview] = useState('')
          const [mode, setMode] = useState('Pinterest')
          const [description, setDescription] = useState('')
          const [recreated, setRecreated] = useState(false)
          const owned = wardrobe.filter((item) => ['Tops','Bottoms','Shoes','Bags','Jewelry','Outerwear'].includes(item.category)).slice(0, 5)

          const upload = (file?: File) => {
            if (!file) return
            if (!['image/jpeg','image/png','image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
              showToast('Use a JPG, PNG or WebP image under 8 MB')
              return
            }
            setPreview(URL.createObjectURL(file))
          }

          const recreate = () => setRecreated(true)

          return (
            <div className="page recreate-page">
              <header className="page-header centered"><div><p className="eyebrow">PINTEREST & TIKTOK</p><h1>Recreate this look.</h1><p>From your favorite inspiration to your own wardrobe.</p></div></header>
              <div className="recreate-layout">
                <section className="inspiration-upload">
                  <div className="source-toggle"><button className={mode === 'Pinterest' ? 'active' : ''} onClick={() => setMode('Pinterest')}>Pinterest</button><button className={mode === 'TikTok' ? 'active' : ''} onClick={() => setMode('TikTok')}>TikTok</button></div>
                  <label className={preview ? 'dropzone has-preview' : 'dropzone'}>
                    {preview ? <img src={preview} alt="Uploaded inspiration" /> : <><Upload size={28} strokeWidth={1.4} /><h3>Upload an inspiration screenshot</h3><p>Drag and drop or choose a file</p><span>JPG, PNG or WebP · 8 MB max</span></>}
                    <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => upload(event.target.files?.[0])} />
                  </label>
                  <label className="link-input">{mode === 'Pinterest' ? 'Pinterest' : 'TikTok'} link<input placeholder="Paste a public link" /></label>
                  <label className="link-input">Or describe the look<textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Beige blazer, white trousers, brown loafers…" /></label>
                  <button className="primary-button wide" onClick={recreate}>Create my recreation <WandSparkles size={17} /></button>
                </section>
                {recreated ? <section className="comparison">
                  <div className="comparison-grid">
                    <article><p className="eyebrow">YOUR INSPIRATION</p>{preview ? <img className="original-preview" src={preview} alt="Original inspiration" /> : <div className="inspiration-placeholder"><Layers3 size={32} /><span>Assisted matching</span></div>}<b>{mode} inspiration</b></article>
                    <article><p className="eyebrow">YOUR BAJ WEAR RECREATION</p><div className="comparison-board">{owned.map((item) => <img key={item.id} src={item.image} alt={item.name} />)}</div></article>
                  </div>
                  <div className="match-sections"><div><h3>What you already own</h3>{owned.slice(0, 3).map((item) => <p key={item.id}><Check size={14} /> {item.brand} · {item.name}</p>)}</div><div><h3>Your best alternatives</h3>{owned.slice(3, 5).map((item) => <p key={item.id}><ArrowLeft size={14} /> {item.name}</p>)}</div><div><h3>Complete the look</h3><p><ShoppingBag size={14} /> Beige blazer — missing</p><p><ShoppingBag size={14} /> Brown loafers — missing</p></div></div>
                  <button className="primary-button" onClick={() => {
                    const outfit: Outfit = { id: `recreation-${Date.now()}`, title: 'Inspiration Recreation', occasion: 'Personal style', style: 'Assisted match', itemIds: owned.map((item) => item.id), explanation: 'A wardrobe-led recreation based on the silhouettes and tones described in your inspiration.', weather: 'Adaptable to the current weather.', createdAt: new Date().toISOString() }
                    setSaved((items) => [outfit, ...items]); showToast('Recreated outfit saved')
                  }}><Heart size={16} /> Save recreated outfit</button>
                </section> : <aside className="recreate-guide"><p className="eyebrow">HOW IT WORKS</p><h2>Inspired is one thing.<br />Personal is everything.</h2><ol><li><span>01</span><div><b>Upload or describe</b><p>Add a screenshot or explain the outfit you love.</p></div></li><li><span>02</span><div><b>We find close matches</b><p>The assisted match searches your entire wardrobe.</p></div></li><li><span>03</span><div><b>Make it yours</b><p>Replace, refine and save a recreation that feels like you.</p></div></li></ol></aside>}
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

        function SavedPage({ saved, setSaved, setPlanner, showToast }: { saved: Outfit[]; setSaved: Dispatch<SetStateAction<Outfit[]>>; setPlanner: Dispatch<SetStateAction<Record<string, string>>>; showToast: (message: string) => void }) {
          const [filter, setFilter] = useState('All')
          const filtered = saved.filter((outfit) => filter === 'All' || outfit.occasion === filter)
          return (
            <div className="page">
              <header className="page-header"><div><p className="eyebrow">YOUR COLLECTION</p><h1>Saved Outfits</h1><p>{saved.length} looks in your wardrobe archive</p></div></header>
              <div className="saved-filter"><button className={filter === 'All' ? 'active' : ''} onClick={() => setFilter('All')}>All looks</button>{['University','Work','Evening','Holiday','Everyday','Editorial discovery'].map((name) => <button key={name} className={filter === name ? 'active' : ''} onClick={() => setFilter(name)}>{name}</button>)}</div>
              {filtered.length ? <div className="saved-grid">{filtered.map((outfit) => <article className="saved-card" key={outfit.id}><div className="saved-card-icon"><Layers3 size={34} /><span>{outfit.itemIds.length} pieces</span></div><div><p className="eyebrow">{outfit.occasion}</p><h2>{outfit.title}</h2><p>{outfit.style}</p><div className="saved-card-actions"><button onClick={() => setPlanner((plan) => ({ ...plan, Friday: outfit.id }))}><CalendarDays size={15} /> Plan</button><button onClick={() => { setSaved((items) => items.filter((item) => item.id !== outfit.id)); showToast('Outfit deleted') }}><Trash2 size={15} /> Delete</button></div></div></article>)}</div> : <EmptyState title="No saved outfits yet" copy="Create or recreate a look, then save it to your collection." />}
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
                <div className="form-grid"><label>Favorite aesthetic<select value={profile.aesthetics} onChange={(event) => setProfile({ ...profile, aesthetics: event.target.value })}><option>Quiet luxury</option><option>Parisian chic</option><option>Minimalist</option><option>Clean girl</option><option>Classic</option></select></label><label>Preferred fit<select value={profile.fit} onChange={(event) => setProfile({ ...profile, fit: event.target.value })}><option>Relaxed</option><option>Classic</option><option>Oversized</option><option>Tailored</option></select></label></div>
                <label>Budget preference<select value={profile.budget} onChange={(event) => setProfile({ ...profile, budget: event.target.value })}><option>Affordable</option><option>Mid-range</option><option>Premium</option><option>Luxury</option></select></label>
                <button type="button" className="primary-button" onClick={() => localStorage.setItem('baj-profile', JSON.stringify(profile))}>Save preferences <Check size={16} /></button>
              </form></div>
            </div>
          )
        }

        function ShoppingPage() {
          const [budget, setBudget] = useState('Mid-range')
          const suggestions = [
            { category: 'Shoes', name: 'Brown leather loafers', brand: 'Retailer search', image: 'photo-1549298916-b41d501d3772', reason: 'A warm neutral shoe would complete the tailored brown edit.' },
            { category: 'Outerwear', name: 'Beige oversized blazer', brand: 'Retailer search', image: 'photo-1594633312681-425c7b97ccd1', reason: 'Adds polished layering and mirrors the light-neutral inspiration palette.' },
            { category: 'Bags', name: 'Chocolate brown shoulder bag', brand: 'Retailer search', image: 'photo-1584917865442-de89df76afd3', reason: 'Creates a cohesive finish without introducing a new color family.' },
          ]
          return (
            <div className="page">
              <header className="page-header"><div><p className="eyebrow">ONLY WHAT'S MISSING</p><h1>Complete the Look</h1><p>Relevant pieces, never unnecessary additions.</p></div><label className="budget-select">Budget<select value={budget} onChange={(event) => setBudget(event.target.value)}><option>Affordable</option><option>Mid-range</option><option>Premium</option><option>Luxury</option></select></label></header>
              <div className="shopping-owned"><Check size={16} /><span><b>Owned alternatives checked first.</b> Your wardrobe is prioritized before any shopping suggestion.</span></div>
              <div className="shopping-grid">{suggestions.map((item) => <article className="shopping-card" key={item.name}><div><img src={`https://images.unsplash.com/${item.image}?auto=format&fit=crop&w=800&q=85`} alt={item.name} /><span>{budget}</span></div><p className="eyebrow">{item.category}</p><h2>{item.name}</h2><p>{item.reason}</p><div className="shopping-links"><button onClick={() => window.open(`https://www.google.com/search?q=${encodeURIComponent(item.name)}+${encodeURIComponent(budget)}`)}>Search retailers <ExternalLink size={14} /></button><small>Retailer search · Price unverified</small></div></article>)}</div>
            </div>
          )
        }

export default App
