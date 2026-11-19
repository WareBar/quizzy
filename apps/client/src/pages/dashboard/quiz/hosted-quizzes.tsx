import type { QuizListWithMetaData } from "@quizzy/shared"
import { useAuth } from "../../../context/auth-context"
import api from "../../../utils/api"
import { useQuery } from "@tanstack/react-query"
import { usePagination } from "../../../hooks/usePagination"
import ComponentWrapper from "../../../components/component-wrapper"
import Pagination from "../../../components/pagination"
import QuizCardBox from "../../../components/quiz-card-box"
import { PageHeading } from "../../../components/ui/heading"

const hostedTones = ['sage', 'lavender', 'peach'] as const

const HostedQuizzesPage = () => {
    const { user } = useAuth()
    const { page, pageSize, setPage, setPageSize } = usePagination({ defaultPageSize: 10 })

    const fetchHostedQuizzes = async () => {
        const result = await api.get(`/quiz`,{
            params: {
                hostId:user?.id,
                page:page,
                page_size:pageSize
            }
        })
        return result.data as QuizListWithMetaData
    }


    const {data, isLoading, error} = useQuery({
        queryKey: ['hosted-quizzes', user?.id, page, pageSize],
        queryFn: fetchHostedQuizzes,
        enabled: !!user
    })

    return (
        <div className="page dashboard-page">


        <PageHeading
        upper="YOUR QUIZZES"
        text="Hosted Quizzes"
        subText="Browse all the quizzes you've created and hosted."
        />


            <ComponentWrapper
            data={data}
            isLoading={isLoading}
            error={error}
            >

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">

                    {
                        data?.results.map((quiz, index) => (
                            <QuizCardBox
                            key={quiz.id}
                            quiz={quiz}
                            tone={hostedTones[index % hostedTones.length]}
                            />
                        ))
                    }

                </div>


                {data && <Pagination pagination={data} onPageChange={setPage} onPageSizeChange={setPageSize} />}
            </ComponentWrapper>


        </div>
    )
}

export default HostedQuizzesPage