import style from '../../styles/CategoryItem.module.css'
import { Link } from 'react-router-dom';


const CategoryItem = ({id, name}) => {

    return (
        <div className={style.CategoryItem}>
            <hr className={style.upperConfe}/>
                <Link to={`/Category/${id}`} className={style.CategoryName}>{name.split(":").length > 1? name.split(":")[1]:name.split(":")[0]}</Link>
            <hr className={style.lowerConfe}/>
        </div>
    )
}


export default CategoryItem;