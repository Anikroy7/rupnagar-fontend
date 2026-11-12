import { apiGet } from '@/config/api';
import useSWR from 'swr';

/**
 * Common function to transform SWR response
 */
function common({mutate, error, data: responseData, isValidating}: any) {
  // Handle different response structures
  // Next.js app expects: {data: {data: actualData, ...meta}}
  // React frontend might have: {data: actualData} or actualData directly
  const {data: {data = undefined, ...metaData} = {}} = responseData || {};

  // If data is directly in responseData (not nested)
  const actualData =
    data !== undefined ? data : responseData?.data || responseData;

  return {
    data: actualData,
    metaData,
    isLoading: isValidating && !actualData && !error,
    mutate,
    error,
    isValidating,
  };
}

/**
 * Hook for fetching data with SWR using axios
 * Similar to useAxiosSWR from Next.js app
 *
 * @param deps - Can be a string (URL), array [url, params], or null to disable fetching
 * @returns {data, isLoading, error, mutate, isValidating}
 */
export function useAxiosSWR(deps: any[] | string | null) {
  return common(
    useSWR(
      deps,
      (key: any[] | string) => {
        if (Array.isArray(key)) {
          const [url, params] = key;
          return apiGet(url, {
            params,
          });
        }
        return apiGet(key);
      },
      {
        revalidateOnFocus: false,
      },
    ),
  );
}
