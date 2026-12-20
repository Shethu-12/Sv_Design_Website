import {BrowserRouter,Routes,Route,useLocation,useParams,Link} from 'react-router-dom';
import {useEffect} from 'react';
import {AuthProvider} from './context/Auth';
import {PublicLayout} from './components/PublicLayout';
import {Home,Projects,Services,Contact} from './pages/Public';
import {Admin} from './pages/Admin';
function ScrollToTop(){const {pathname,hash}=useLocation();useEffect(()=>{const frame=requestAnimationFrame(()=>{if(hash){document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({behavior:'smooth',block:'start'});}else window.scrollTo({top:0,left:0,behavior:'auto'});});return()=>cancelAnimationFrame(frame);},[pathname,hash]);return null}
function ProjectDetailPlaceholder(){const {idOrSlug}=useParams();return <main className="page project-detail-placeholder"><section className="page-hero"><p className="eyebrow">PROJECT DETAIL</p><h1>Project <em>showcase.</em></h1><p>We’re preparing the full project story for {idOrSlug}.</p><Link className="button button-gold" to="/projects">Back to Projects</Link></section></main>}
export default function App(){return <BrowserRouter><ScrollToTop/><AuthProvider><Routes><Route path="/admin/*" element={<Admin/>}/><Route path="*" element={<PublicLayout><Routes><Route path="/" element={<Home/>}/><Route path="/projects" element={<Projects/>}/><Route path="/projects/:idOrSlug" element={<ProjectDetailPlaceholder/>}/><Route path="/services" element={<Services/>}/><Route path="/contact" element={<Contact/>}/><Route path="*" element={<Home/>}/></Routes></PublicLayout>}/></Routes></AuthProvider></BrowserRouter>}
