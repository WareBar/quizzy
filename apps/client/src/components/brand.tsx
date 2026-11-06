import { useNavigate } from "react-router-dom"
import icon from "../assets/icons/icon2.png"


const BrandCom = () => {
    const navigate = useNavigate()
   
    return (
        <div className="flex items-center gap-2"
        onClick={()=>navigate("/")}
        >
            <div className="h-10 w-10 object-contain">
                <img src={icon} alt="icon"
                className="w-full h-full"
                />
            </div>

            <h3
            className="
            font-bold
            text-2xl
            hover:text-primary
            cursor-pointer
            "
            >quizzy</h3>
        </div>
    )
}


export default BrandCom