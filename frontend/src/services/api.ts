// Base URL for API calls. Uses VITE_API_URL if set; otherwise points at the
// production backend. The /api suffix is normalised so requests always hit
// /api/appointments, /api/doctors, /api/patients.
const API_ROOT = import.meta.env.VITE_API_URL || 'https://hospitalappointmentsystem-1-kg8h.onrender.com/api';
export const API_BASE = API_ROOT.replace(/\/$/, '');

// Generic GET: fetches JSON from apiUrl and returns it typed as T
export const getData = async <T>(apiUrl: string): Promise<T> => {
  const response = await fetch(apiUrl, {
    method: "GET",
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  const parsedData: T = await response.json();
  return parsedData;
};

// POST: sends optional JSON body to apiUrl and returns the raw Response
export const postData = async (
  apiUrl: string,
  newData?: unknown,
): Promise<Response> => {
  const response = await fetch(apiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: newData !== undefined ? JSON.stringify(newData) : undefined,
  });

  return response;
};

// PUT: sends updatedData as JSON to `${apiUrl}/${id}`
export const putData = async (
  apiUrl: string,
  id: string,
  updatedData: unknown,
): Promise<Response> => {
  const response = await fetch(`${apiUrl}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(updatedData),
  });

  return response;
};

// DELETE: sends DELETE to `${apiUrl}/${id}` and throws if response is not ok
export const deleteData = async (
  apiUrl: string,
  id: string,
): Promise<Response> => {
  try {
    const url = `${apiUrl}/${id}`;
    console.log("DELETE:", url);

    const response = await fetch(url, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(
        `Failed to delete data: ${response.status} ${response.statusText}`,
      );
    }

    return response;
  } catch (error) {
    console.error("Error in deleteData function:", error);
    throw error;
  }
};
