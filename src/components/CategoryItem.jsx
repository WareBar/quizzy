import style from '../styles/CategoryItem.module.css'

const CategoryItem = ({id, name}) => {
    return (
        <div className={style.CategoryItem}>

            <h2 className={style.CategoryName}>{name.split(":").length > 1? name.split(":")[1]:name.split(":")[0]}</h2>
            {/* <p>{id}</p> */}

        </div>
    )
}


export default CategoryItem;