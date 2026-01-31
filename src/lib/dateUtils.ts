/**
 * Get the current date in IST timezone formatted as YYYY-MM-DD
 * This ensures date inputs default to the correct date for Indian users
 */
export function getTodayInIST(): string {
  const now = new Date();
  
  // Convert to IST by adding 5 hours and 30 minutes
  const istOffset = 5.5 * 60 * 60 * 1000; // 5.5 hours in milliseconds
  const istDate = new Date(now.getTime() + istOffset);
  
  // Format as YYYY-MM-DD
  return istDate.toISOString().split('T')[0];
}
