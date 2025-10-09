import { useEffect, useState } from "react"
import Search from "./components/Search"
import Spinner from "./components/Spinner"
import { useDebounce } from "react-use";
import MovieCard from "./components/MovieCard";
import { updateSearchCount } from "./appwrite";

const API_BASE_URL = "https://api.themoviedb.org/3"
// const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const API_KEY = "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4OWYxMWNlNjI0ZDFkMzQ4NjQ2NWNmYTI2M2UxYmQ2MSIsIm5iZiI6MTc1OTk1NDAzNy4xNCwic3ViIjoiNjhlNmM0NzU1MjllZjYwOTQ0ZDg0YWQ1Iiwic2NvcGVzIjpbImFwaV9yZWFkIl0sInZlcnNpb24iOjF9.5gtc4i0YrPHBzE8ALYQNjrnoHuMkqg1zC-CtrCDpdEY";

const API_OPTIONS = {
  method: 'GET',
  headers: {
    accept: 'application/json',
    Authorization: `Bearer ${API_KEY}`
  }
}
const App = () => {
  const [searchTerm, setSearchTerm] = useState("")
  const [errorMessage, setErrorMessage] = useState("")
  const [movieList, setMovieList] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("")

  useDebounce(()=>setDebouncedSearchTerm(searchTerm), 500, [searchTerm])

  const fetchMovie = async (query = "") =>{
    setIsLoading(true)
    setErrorMessage("")
    try{
      const endpoint = query
        ? `${API_BASE_URL}/search/movie?query=${encodeURIComponent(query)}`
        : `${API_BASE_URL}/discover/movie?sort_by=popularity.desc`;

      const response = await fetch(endpoint, API_OPTIONS)

      if(!response.ok){
        throw new Error('Failed to fetch movies...')
      }

      const data = await response.json()
      
      if(data.Response == 'False'){
        setErrorMessage(data.Error || "Failed to fetch movies")
        setMovieList([])
        return
      }

      setMovieList(data.results || [])
      if(query && data.results.length > 0){
        await updateSearchCount(query, data.results[0])
      }
    }catch(error){
      console.error(`Error fetching movies ${error}`)
      setErrorMessage('Error fetching movies. Please try again later')
    } finally{
      setIsLoading(false)
    }
  }

  useEffect(()=>{
    fetchMovie(debouncedSearchTerm)
  },[debouncedSearchTerm])

  return (
    <main>
      <div className="pattern"/>
      <div className="wrapper">
        <header>
          <img src="./hero.png" alt="Hero banner"/>
          <h1>Find <span className="text-gradient">Movies</span> You'll Enjoy</h1>
        <Search searchTerm={searchTerm} setSearchTerm={setSearchTerm}/>
        </header>

        <section className="all-movies">
          <h2 className="mt-[40px]">All movies</h2>
          {isLoading ? (
            <Spinner/>
          ): errorMessage ? (
              <p className="text-red-500">{errorMessage}</p>
          ): (
            <ul>
              {movieList.map((movie) => (
                <MovieCard key={movie.id} movie={movie}/>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
export default App