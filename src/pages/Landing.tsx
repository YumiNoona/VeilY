import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, AtSign, Download, Heart, Images, MessageCircle, MessagesSquare, Play, Share2, Sparkles, Video } from 'lucide-react';
import { SupportModal } from '@/components/modals/SupportModal';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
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

export default function Landing() {
  const [support, setSupport] = useState(false);
  const [demo, setDemo] = useState(false);
  useEffect(() => { document.title = 'Veily · Chat and social mockup maker'; }, []);
  return <div className="home">
    <nav aria-label="Main">
      <div className="home-brand"><MessagesSquare size={31} strokeWidth={2.5}/>Veily</div>
      <button onClick={() => setSupport(true)} aria-label="Support Veily"><Heart size={17}/><span>Support</span></button>
      <Link to="/app" className="home-primary">Open editor <ArrowUpRight size={17}/></Link>
    </nav>
    <main>
      <section className="home-hero">
        <div>
          <div className="home-tag"><span/> Free mockup studio</div>
          <h1>Make chat<br/>screenshots.<br/><em>Write both sides.</em></h1>
          <p>Design fictional chats, posts and comment threads. Preview them on iOS, Android or desktop, then save an image or video.</p>
          <div className="home-actions">
            <Link to="/app" className="home-primary">Start creating <ArrowRight size={19}/></Link>
            <button onClick={() => setDemo(true)}><Play size={16} fill="currentColor"/> Watch 45s demo</button>
          </div>
          <small>No account needed · Edits stay in this tab</small>
        </div>
        <div className="home-art">
          <img width="750" height="1512" className="home-phone" src="/messages.webp" alt="Fictional iMessage conversation with Maya about keeping a stray kitten named Ravioli"/>
          <Link className="home-comment" to="/app/comments">
            <img width="38" height="38" src="/avatars/ravioli.webp" className="object-cover h-[38px]" alt=""/>
            <div><b>the.dog</b> <small>2m · Parody</small><br/>I would like to speak to the landlord.<small>Reply</small></div>
            <span><Heart size={18} fill="#fb4c73" color="#fb4c73"/>842</span>
          </Link>
        </div>
      </section>
      <section className="home-tools">
        <h2>What are you making?</h2>
        <div>{tools.map(([path, Icon, label, copy]) =>
          <Link key={label} to={'/app' + path}><Icon/><ArrowUpRight size={19}/><h3>{label}</h3><p>{copy}</p></Link>)}
          <a href="https://github.com/YumiNoona/VeilY/releases/download/v5.0.0/Veily_5.0.0_x64-setup.exe"
            onClick={() => setSupport(true)}><Download/><ArrowUpRight size={19}/><h3>Windows app</h3><p>Download Veily 5.0 for Windows x64 and edit offline.</p></a>
        </div>
      </section>
    </main>
    <footer><b>Veily</b> Label fictional content when sharing. <a href="https://github.com/YumiNoona/VeilY">GitHub ↗</a></footer>
    <SupportModal isOpen={support} onOpenChange={setSupport}/>
    <Dialog open={demo} onOpenChange={setDemo}>
      <DialogContent className="max-w-5xl w-[94vw] p-2 pt-10 bg-black text-white">
        <DialogTitle className="sr-only">Veily in 45 seconds</DialogTitle>
        <DialogDescription className="sr-only">Silent walkthrough of the editors, device previews and export options.</DialogDescription>
        {demo && <video className="w-full max-h-[78dvh]" src="/tour.mp4" autoPlay muted playsInline controls/>}
      </DialogContent>
    </Dialog>
  </div>;
}
