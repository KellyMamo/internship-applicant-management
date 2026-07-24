import api from "@/lib/api";

export async function getTracks() {
  const response = await api.get("/tracks");
  return response.data;
}

export async function getStatuses() {
  const response = await api.get("/application-statuses");
  return response.data;
}

export async function getCountries() {
  const response = await api.get("/countries");
  return response.data;
}

export async function getExperienceLevels() {
  const response = await api.get("/experience-levels");
  return response.data;
}