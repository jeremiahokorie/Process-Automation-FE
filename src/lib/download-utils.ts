import axios from 'axios';

/**
 * Downloads a file from a given URL using a provided axios instance (for auth).
 *
 * @param axiosInstance - The axios instance to use for the request (e.g., AuthHTTP)
 * @param url - The endpoint to download the file from
 * @param fileName - The name to save the file as
 */
export async function downloadFile(axiosInstance: any, url: string, fileName: string) {
  try {
    const response = await axiosInstance.get(url, {
      responseType: 'blob',
    });

    const blob = new Blob([response.data], { type: response.headers['content-type'] });
    const downloadUrl = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = downloadUrl;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();

    // Cleanup
    link.parentNode?.removeChild(link);
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error) {
    console.error('File download failed:', error);
    throw error;
  }
}
