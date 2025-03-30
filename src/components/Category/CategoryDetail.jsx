import { useParams } from "react-router-dom";
import styles from "../../styles/CategoryDetail.module.css"
import { useState } from "react";
import { Link } from "react-router-dom";

const InputFields = ({standard, setStandard, id}) =>{


    const handleDifficulty = (value) => {
        setStandard({
            ...standard,
            difficulty: value
        })
    }

    const handleAmount = (e) => {
        setStandard({
            ...standard,
            amount: parseInt(e.target.value)
        })
    }

    const handleType = (value) => {
        setStandard({
            ...standard,
            type: value.target.value
        })
    }

    return (
        <div className={styles.InputFields}>
            <h3>DIFFICULTY</h3>
            <div className={styles.InputsContainer}>
                <button className={styles.Buttons} onClick={() => handleDifficulty('easy')}>EASY</button>
                <button className={styles.Buttons} onClick={() => handleDifficulty('medium')}>MEDIUM</button>
                <button className={styles.Buttons} onClick={() => handleDifficulty('hard')}>HARD</button>

                <input type="number" placeholder="Number of Items" className={styles.Buttons} onChange={(e) => handleAmount(e)}/>
                <label htmlFor="dropDown">
                    <p>Type</p>
                    <select name="" id="dropDown" value={standard.type} onChange={(e)=>handleType(e)}>
                        <option value="">Any</option>
                        <option value="multiple">Multiple Choice</option>
                        <option value="boolean">True or False</option>
                    </select>
                </label>

                <input type="submit" value="START" className={styles.Start} onClick={()=>{console.log(standard)}} />
                <Link to={{
                    pathname: `/Questions/${id}`
                }}>PROCEED</Link>


            </div>
        </div>
    )
}



const CategoryName = ({name}) => {
    return (
        <div className={styles.CategoryNameContainer}>
            {/* <p>{name}</p> */}
            <div className={styles.ExternalBox}>
                <div className={styles.InternalBox}>
                    <p className={styles.Name}>
                        {name}
                    </p>
                </div>
            </div>

            <p className={styles.CategoryDescription}>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex
            </p>
        </div>
    )
}



const CategoryDetail = ({categories, loading}) => {
    const {id} = useParams();
    const [standard, setStandard] = useState({
        difficulty: "easy",
        amount: 10,
        type: ""
    })
    
    return (
        <div className={styles.CategoryDetail}>
            {loading? "Loading":
                // There's a gap of 9 between the category id and category position in the array
                // for example, the value of id is 10 but the its position in the array is in 1, to match i subtract the gaps = 9 in the id which
                // will yield 10-9 = 1

                <>
                    <CategoryName name={categories.trivia_categories[id-9].name}/>
                    <InputFields standard={standard} setStandard={setStandard} id={id}/>
                </>
            }
        </div>
    )
}

export default CategoryDetail;