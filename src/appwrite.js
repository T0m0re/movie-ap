import { Client, Databases, ID, Query } from "appwrite"

const APPWRITE_PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID
const APPWRITE_ENDPOINT = import.meta.env.VITE_APPWRITE_ENDPOINT

const APPWRITE_DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID
const APPWRITE_TABLE_ID = import.meta.env.VITE_APPWRITE_TABLE_ID

const client = new Client()
    .setEndpoint(APPWRITE_ENDPOINT)
    .setProject(APPWRITE_PROJECT_ID);

const database = new Databases(client)

export const updateSearchCount = async (searchTerm, movie) => {

    // 1. Use Apwrite SDK to check if the search term exists in the database
    try {
        const result = await database.listDocuments(APPWRITE_DATABASE_ID, APPWRITE_TABLE_ID, [
            Query.equal('searchTerm', searchTerm)
        ])
        
        // If it does, update the count
        if (result.documents.length > 0){
            const doc = result.documents[0]

            await database.updateDocument(APPWRITE_DATABASE_ID, APPWRITE_TABLE_ID, doc.$id, {
                count: doc.count + 1,
            })
        } else{
        // If it doesn't, create new document, with ht esearch term and count as 1
            await database.createDocument(APPWRITE_DATABASE_ID, APPWRITE_TABLE_ID, ID.unique(), {
                searchTerm,
                count: 1,
                movie_id: movie.id,
                poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
            })        }
    } catch (error){
        console.error(error)
    }
}

export const getTrendingMovies = async () => {
    try {
        const result = await database.listDocuments(APPWRITE_DATABASE_ID, APPWRITE_TABLE_ID, [
            Query.limit(5),
            Query.orderDesc("count")
        ])
        return result.documents
    } catch (error) {
        console.log(error)
    }
}