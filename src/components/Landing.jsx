import styles from '../styles/Landing.module.css'

const Landing = () => {
    return (
        <div className={styles.Landing}>

            <div className={styles.navCon}>
                <div className={styles.navigation}>
                    <div className={styles.brand}>
                        <img src="/images/quizLogo.png" alt="quizapp" />
                        <h1 className={styles.BrandName}>Quizzy</h1>
                    </div>
                    <h2>About</h2>
                </div>
                <h1 className={styles.phrase}>Test your knowledge? Try me (¬‿¬)</h1>
            </div>

            <div className={styles.bannerContainer}>
                <img src="/images/quizBig.png" alt="quizBigPhoto" className={styles.banner} />
            </div>


        </div>
    )
}


export default Landing;