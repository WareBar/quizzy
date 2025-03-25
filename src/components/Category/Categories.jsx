import { useEffect, useState } from "react";
import CategoryItem from './CategoryItem';
import styles from '../../styles/Category.module.css'



const Categories = ({categories, setCategories, loading, isLoading}) => {
    // const [categories, setCategories] = useState([])
    // const [loading, isLoading] = useState(true)
    
    useEffect(()=>{

        async function fetchCategory() {
            const fetchedCategory = await fetch('https://opentdb.com/api_category.php')
            const fetchedInfo = await fetchedCategory.json()
            
            if (fetchedInfo.status === 'failure'){
                alert(fetchedInfo.message)
            }
            else{
                console.log(fetchedInfo)
                console.log("FETCHED")
                setCategories(fetchedInfo)
                isLoading(false)
            }
        }

        fetchCategory()

    },[])
    
    return (
        <div className={styles.Category}>
            <h3 style={{'fontSize': '2.5em','margin': '4em'}}>Category</h3>

            {loading? "Loading": 
            <div className={styles.CategoryList}>
                {
                categories.trivia_categories.map((item)=>{
                    return <CategoryItem id={item.id} name={item.name.toUpperCase()}/>
                })
                }

            </div>
            
            }


        </div>
    )
}

export default Categories;