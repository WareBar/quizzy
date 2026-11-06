

/**
 * A reusable wrapper to handle TanStack Query states.
 * Such as 
 * isLoading and error
 * this will simplify the pattern of
 * 
 * data && !isLoading && !error 
 * 
 * <>
 *  show data
 * </>

 */
import { type ReactNode } from "react";
import { InlineLoader } from "./loading";

interface ComponentWrapperProps<T> {
  isLoading: boolean;
  error: Error | null | string; //string option when the component to be wrapped has no error fetching in tan
  data: T | undefined;
  children: ReactNode;
  loader?: ReactNode;
  noResultComponent?: ReactNode;
}

const ComponentWrapper = <T,>({
  isLoading,
  error,
  data,
  children,
  noResultComponent
}: ComponentWrapperProps<T>) => {
  if (isLoading) return <InlineLoader/>;
  
  if (error) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 text-red-700 rounded-md">
        <p className="font-bold">Something went wrong</p>
        <p className="text-sm">{error.message || error.detail || "Unknown Error"}</p>
      </div>
    );
  }

  if (!data) return <p>No data found</p>;

  if (data?.data?.length === 0 || data?.length === 0 || data?.length === 0) {
    return <>{noResultComponent ?? "No Record yet"}</>
  }

  return <>{children}</>;
};

export default ComponentWrapper;