import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";



const FetchQuestion = ({standard, setQuestions,id}) => {

    useEffect(()=>{
        async function fetchTheQuestions(){
            const fetchedQuestions = await fetch(`https://opentdb.com/api.php?amount=${standard.amount}&category=${id}&difficulty=${standard.difficulty}&type=${standard.type}`);
            const fetchedInfo = await fetchedQuestions.json()

            console.log(fetchedInfo)

            if (fetchedInfo.status === 'failure'){
                alert(fetchedInfo.message)
            }
            else{
                setQuestions(fetchedInfo)
            }


            }
            fetchTheQuestions()
        },[])

        console.log(`THIS IS FETCH QUESTION COMPONENT ${standard}`)
}



const Questions = ({standard}) => {

    const [questions, setQuestions] = useState([])



    const { id } = useParams();
    return (
        <div>
            <FetchQuestion standard={standard} setQuestions={setQuestions} id={id}/>
            <p>QUESTION COMPONENT {id}</p>
        </div>
    )
}

 
export default Questions;