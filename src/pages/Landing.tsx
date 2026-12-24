import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, AtSign, Download, Heart, Images, MessageCircle, MessagesSquare, Moon, Sun, Share2, Sparkles, Video } from 'lucide-react';
import { useSiteTheme } from "@/hooks/useSiteTheme";
import { SupportModal } from '@/components/modals/SupportModal';
import '@fontsource-variable/sora/index.css';
import './landing.css';

const tools = [
  ['', MessagesSquare, 'Chats', 'Write both sides of a conversation or bring the whole group in.'],
  ['/ai-chat', Sparkles, 'AI chats', 'Name your model and script the most unlikely answer.'],
  ['/social', Share2, 'Social posts', 'Try a caption, add a photo and set the reactions.'],
  ['/comments', MessageCircle, 'Comments', 'Build a thread, one perfectly timed reply at a time.'],
  ['/stories', Images, 'Stories', 'Turn travel photos into a sequence of slides.'],
  ['/email', AtSign, 'Email', 'Mock up an inbox exchange, subject line to signature.'],
  ['/group-call', Video, 'Calls', 'Set the cast, camera states and meeting layout.'],
] as const;

const examples = [
  {name:'Messages', path:'', src:'/messages.webp', alt:'Maya names her new kitten Ravioli in a fictional iMessage chat'},
  {name:'Stories', path:'/stories', src:'/sample-stories.webp', alt:'A story overlooking the Seine at sunset'},
  {name:'Posts', path:'/social', src:'/sample-social.webp', alt:'A photo post about walking home through the city'},
  {name:'Comments', path:'/comments', src:'/sample-comments.webp', alt:'Bakers swapping tips in a comment thread'},
];

function Showcase() {
  const [index, setIndex] = useState(0);
  const [liked, setLiked] = useState(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const move = (step: number) => setIndex(i => (i + step + examples.length) % examples.length);
  const current = examples[index];
  const next = examples[(index + 1) % examples.length];
  return <section className="showcase" aria-label="Mockup gallery" aria-roledescription="carousel">
    <div className="home-art" onTouchStart={e => { touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={e => {
        if (touch.current === null) return;
        const distance = touch.current.x - e.changedTouches[0].clientX;
        const vertical = touch.current.y - e.changedTouches[0].clientY;
        if (Math.abs(distance) > Math.max(55, Math.abs(vertical))) move(Math.sign(distance));
        touch.current = null;
      }}>
      <div className="print-stack" key={current.name}>
        <button className="back-print" onClick={() => move(1)} aria-label={'Show ' + next.name}>
          <img src={next.src} alt=""/>
        </button>
        <Link className="main-print" to={'/app' + current.path} aria-label={'Create ' + current.name}>
          <img src={current.src} alt={current.alt}/>
        </Link>
      </div>
      {index === 0 && <div className="home-comment">
        <img width="38" height="38" src="/avatars/ravioli.webp" alt=""/>
        <Link to="/app/comments"><b>the.dog</b> <small>2m · Parody</small><br/>I would like to speak to the landlord.<small>Reply</small></Link>
        <button aria-label="Like comment" aria-pressed={liked} onClick={() => setLiked(!liked)}>
          <Heart size={19} fill={liked ? 'currentColor' : 'none'}/>{liked ? 843 : 842}
        </button>
      </div>}
    </div>
    <div className="gallery-nav">
      <button aria-label="Previous mockup" onClick={() => move(-1)}><ArrowLeft size={19}/></button>
      <span aria-live="polite">{current.name}</span>
      <button aria-label="Next mockup" onClick={() => move(1)}><ArrowRight size={19}/></button>
    </div>
  </section>;
}

const installer = 'https://github.com/YumiNoona/VeilY/releases/latest/download/Veily-Setup.exe';

export default function Landing() {
  const {night, toggleTheme} = useSiteTheme();
  const [support, setSupport] = useState(false);
  useEffect(() => { document.title = 'Veily · Chat and social mockup maker'; }, []);
  return <div className="home">
    <nav aria-label="Main">
      <div className="home-brand"><MessagesSquare size={31} strokeWidth={2.5}/>Veily</div>
      <button onClick={() => setSupport(true)} aria-label="Support Veily"><Heart size={17}/><span>Support</span></button>
      <button className="home-theme" onClick={toggleTheme} aria-label="Dark theme" aria-pressed={night}>
        <Sun size={19}/><Moon size={19}/>
      </button>
      <Link to="/app" className="home-primary">Open editor <ArrowUpRight size={17}/></Link>
    </nav>
    <main>
      <section className="home-hero">
        <div>
          <h1>Make chat<br/>screenshots.<br/><em>Write both sides.</em></h1>
          <p>Design fictional chats, posts and comment threads. Preview them on iOS, Android or desktop, then save an image or video.</p>
          <div className="home-actions">
            <Link to="/app" className="home-primary">Start creating <ArrowRight size={19}/></Link>
            <a className="studio-download" href={installer} onClick={() => setSupport(true)}><Download size={18}/>Download Studio</a>
          </div>
        </div>
        <Showcase/>
      </section>
      <div className="home-tour">
        <video aria-label="Veily editor walkthrough with music and on-screen instructions"
          src="/tour.mp4" poster="/tour-cover.webp" preload="none" controls playsInline/>
      </div>
      <section className="home-tools">
        <h2>What are you making?</h2>
        <div>{tools.map(([path, Icon, label, copy]) =>
          <Link key={label} to={'/app' + path}><Icon/><ArrowUpRight size={19}/><h3>{label}</h3><p>{copy}</p></Link>)}
          <a href={installer}
            onClick={() => setSupport(true)}><Download/><ArrowUpRight size={19}/><h3>Windows app</h3><p>Download Veily for Windows x64 and edit offline.</p></a>
        </div>
      </section>
    </main>
    <SupportModal isOpen={support} onOpenChange={setSupport}/>
  </div>;
}
