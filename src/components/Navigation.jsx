import styles from '../styles/Navigation.module.css'

const Navigation = () => {
    return (
        <div className={styles.Navigation}>
            <div className={styles.brand}>
                <img src="/images/quizLogo.png" alt="quizapp" />
                <h1 className={styles.BrandName}>Quizzy</h1>
            </div>
            <h2>About</h2>
        </div>
    )
}


export default Navigation;