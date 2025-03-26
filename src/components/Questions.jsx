import { useEffect, useState } from "react"

const Questions = ({id, standard}) => {
    
    const [questions, setQuestions] = useState([])
    
    const URL = `https://opentdb.com/api.php?amount=${standard.amount}&category=${id}&difficulty=${standard.difficulty}&type=${standard.type}`

    console.log(URL)
    
    
    return (
        <div>
            <h1>THIS IS QUESTION COMPONENTS</h1>
            {console.log(questions)}
        </div>
    )
}


export default Questions