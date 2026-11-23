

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
  isEmpty?: (data: T) => boolean;
}

const ComponentWrapper = <T,>({
  isLoading,
  error,
  data,
  children,
  noResultComponent,
  isEmpty
}: ComponentWrapperProps<T>) => {
  if (isLoading) return <InlineLoader/>;
  
  if (error) {
    return (
      <div className="p-4 border border-red-200 bg-red-50 text-red-700 rounded-md">
        <p className="font-bold">Something went wrong</p>
        <p className="text-sm">{typeof error === "string" ? error : error.message || "Unknown Error"}</p>
      </div>
    );
  }

  if (!data) return <p>No data found</p>;

  const isEmptyData =
    (Array.isArray(data) && data.length === 0) ||
    (typeof data === "object" && "data" in data &&
      Array.isArray(data.data) && data.data.length === 0) ||
    isEmpty?.(data);

  if (isEmptyData) {
    return <>{noResultComponent ?? "No Record yet"}</>
  }

  return <>{children}</>;
};

export default ComponentWrapper;