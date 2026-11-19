import {
  type AnswersGroupByCategoryList,
  type CategoriesAnsweredRange,
  type CategoriesAnsweredResponse,
  type CategoryInsightResponse,
} from "@quizzy/shared"
import { useState } from "react"
import { useQueries } from "@tanstack/react-query"
import api from "../../utils/api"
import { useAuth } from "../../context/auth-context"
import { PageHeading } from "../../components/ui/heading"
import ComponentWrapper from "../../components/component-wrapper"
import CategoriesAnswered from "../../components/categories-answered"
import CategoryInsight from "../../components/category-insight"
import AnswersGroupByCategorySection from "../../components/answers-groupby-categories"

const HistoryPage = () => {
  const { user } = useAuth()
  const [range, setRange] = useState<CategoriesAnsweredRange>("last7days")

  const fetchCategoriesAnswered = async (): Promise<CategoriesAnsweredResponse> => {
    const result = await api.get("/analytics/categoriesAnswered", {
      params: { range },
    })
    return result.data
  }

  const fetchCategoryInsight = async (): Promise<CategoryInsightResponse> => {
    const result = await api.get("/analytics/categoryInsight")
    return result.data
  }

  const fetchAnswersGroupByCategory = async (): Promise<AnswersGroupByCategoryList> => {
    const result = await api.get("/analytics/answersGroupByCategory")
    return result.data
  }


  const [categoriesAnswered, categoryInsight, answersGrouped] = useQueries({
    queries: [
      {
        queryKey: ["categories-answered", range],
        queryFn: fetchCategoriesAnswered,
        enabled: !!user,
      },
      {
        queryKey: ["category-insight", user?.id],
        queryFn: fetchCategoryInsight,
        enabled: !!user,
      },
      {
        queryKey:['answers-groupby-Category', user?.id],
        queryFn: fetchAnswersGroupByCategory,
        enabled: !!user
      }
    ],
  })

  return (
    <div className="page dashboard-page">
      <PageHeading
        upper="YOUR JOURNEY"
        text="A trail of bright ideas."
        subText="Every answer tells a little story about what you’re learning."
        orientation="center"
      />

      <div className="grid grid-cols-4 gap-5">

          <div className="col-span-3">

            <ComponentWrapper
              data={categoriesAnswered.data}
              isLoading={categoriesAnswered.isLoading}
              error={categoriesAnswered.error}
            >
              {categoriesAnswered.data && (
                <CategoriesAnswered
                  data={categoriesAnswered.data}
                  range={range}
                  onRangeChange={setRange}
                />
              )}
            </ComponentWrapper>

          </div>

          <div className="md:col-span-1">
            <ComponentWrapper
              data={categoryInsight.data}
              isLoading={categoryInsight.isLoading}
              error={categoryInsight.error}
            >
              {categoryInsight.data && (
                <CategoryInsight data={categoryInsight.data} />
              )}
            </ComponentWrapper>
          </div>

          <div className="col-span-4">

            <ComponentWrapper
            data={answersGrouped.data}
            isLoading={answersGrouped.isLoading}
            error={answersGrouped.error}
            >
              {answersGrouped.data && (
                <AnswersGroupByCategorySection data={answersGrouped.data}/>
              )}
            </ComponentWrapper>

          </div>


      </div>
    </div>
  )
}




export default HistoryPage
