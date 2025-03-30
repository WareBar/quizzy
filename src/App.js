import './App.css';
import Landing from './components/Landing';
import Footer from './components/Footer';
import { Route, Routes} from 'react-router-dom';
import Navigation from './components/Navigation';
import CategoryDetail from './components/Category/CategoryDetail'
import Questions from './components/Question/Questions'
import { useState } from 'react';


function App() {
  const [categories, setCategories] = useState([])
  const [loading, isLoading] = useState(true)


  return (
    <div className="App">
      <Navigation/>

      {/* changes the content between landing and categoryDetail */}
      <Routes>
        <Route index element={
          <Landing categories={categories} setCategories={setCategories} loading={loading} isLoading={isLoading}/>
        }/>

        <Route path='/Home/' element={
          <Landing categories={categories} setCategories={setCategories} loading={loading} isLoading={isLoading}/>
        }/> 
        <Route path='/Category/:id/' element={<CategoryDetail categories={categories} loading={loading}/>}/>

        
        <Route path='/Questions/:id' element={<Questions/>}/>

      </Routes>
      <Footer/>

    </div>
  );
}

export default App;
