import { useParams } from "react-router-dom";

const CategoryDetail = ({categories, loading}) => {
    const {id} = useParams();

    return (
        <div className="CategoryDetail">
            <h1>CATEGORY</h1>
            <p>ID: {id}</p>
            {loading? "Loading":
            
                <p>{categories.trivia_categories[id].id}</p>
            }
            {console.log(`this is detail components: ${categories.trivia_categories[0].name}`)}
        </div>
    )
}

export default CategoryDetail;