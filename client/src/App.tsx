import {BrowserRouter,Routes,Route} from 'react-router-dom';
import {AuthProvider} from './context/Auth';
import {Shell} from './components/Layout';
import {Home,Projects,Services,Contact} from './pages/Public';
import {Admin} from './pages/Admin';
export default function App(){return <BrowserRouter><AuthProvider><Routes><Route path="/admin" element={<Admin/>}/><Route path="*" element={<Shell><Routes><Route path="/" element={<Home/>}/><Route path="/projects" element={<Projects/>}/><Route path="/services" element={<Services/>}/><Route path="/contact" element={<Contact/>}/><Route path="*" element={<Home/>}/></Routes></Shell>}/></Routes></AuthProvider></BrowserRouter>}
