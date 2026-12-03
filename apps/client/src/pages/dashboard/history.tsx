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
import NoResult from "../../components/no-result"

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

          <div className="col-span-4 md:col-span-3">

            <ComponentWrapper
              data={categoriesAnswered.data}
              isLoading={categoriesAnswered.isLoading}
              error={categoriesAnswered.error}
              isEmpty={(data) => data.categories.length === 0}
              noResultComponent={
                <NoResult
                  icon="chart"
                  title={categoriesAnswered.data?.totalQuizzes ? "No answers recorded" : "No quizzes yet"}
                  description={categoriesAnswered.data?.totalQuizzes
                    ? "Your quizzes in this range have no answers yet — play one to see your category mix."
                    : "Play a quiz to see the categories you explore."}
                />
              }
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

          <div className="col-span-4 md:col-span-1">
            <ComponentWrapper
              data={categoryInsight.data}
              isLoading={categoryInsight.isLoading}
              error={categoryInsight.error}
              isEmpty={(data) => data.categoryId === null}
              noResultComponent={
                <NoResult
                  icon="spark"
                  title="Keep exploring"
                  description={categoryInsight.data?.message}
                />
              }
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
            noResultComponent={
                <NoResult
                icon="chart"
                title="No quiz history yet"
                description="Finish a quiz and your category breakdown will show up here."
                />
            }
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
