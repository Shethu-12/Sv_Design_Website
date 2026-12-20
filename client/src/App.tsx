import {BrowserRouter,Routes,Route,useLocation} from 'react-router-dom';
import {useEffect} from 'react';
import {AuthProvider} from './context/Auth';
import {PublicLayout} from './components/PublicLayout';
import {Home,Projects,Services,Contact} from './pages/Public';
import {Admin} from './pages/Admin';
function ScrollToTop(){const {pathname}=useLocation();useEffect(()=>{window.scrollTo({top:0,left:0,behavior:'auto'});},[pathname]);return null}
export default function App(){return <BrowserRouter><ScrollToTop/><AuthProvider><Routes><Route path="/admin/*" element={<Admin/>}/><Route path="*" element={<PublicLayout><Routes><Route path="/" element={<Home/>}/><Route path="/projects" element={<Projects/>}/><Route path="/services" element={<Services/>}/><Route path="/contact" element={<Contact/>}/><Route path="*" element={<Home/>}/></Routes></PublicLayout>}/></Routes></AuthProvider></BrowserRouter>}
