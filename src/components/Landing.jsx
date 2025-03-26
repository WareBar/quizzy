import styles from '../styles/Landing.module.css'
import Categories from './Category/Categories';

const Landing = ({categories, setCategories, loading, isLoading}) => {
    return (
        <>
        
            <div className={styles.Landing}>

                <div className={styles.navCon}>
                    <h1 className={styles.phrase}>Test your knowledge? Try me (¬‿¬)</h1>
                </div>

                <div className={styles.bannerContainer}>
                    <img src="/images/quizBig.png" alt="quizBigPhoto" className={styles.banner} />
                </div>

            </div>
            <Categories categories={categories} setCategories={setCategories} loading={loading} isLoading={isLoading}/>

        </>
    )
}


export default Landing;